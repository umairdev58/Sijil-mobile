import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  Button,
  TextInput,
  useTheme,
  ActivityIndicator,
  IconButton,
  Chip,
} from 'react-native-paper';
import { useRoute, useNavigation } from '@react-navigation/native';
import { showMessage } from 'react-native-flash-message';
import apiService, { Sales } from '../services/api';
import Header from '../components/Header';
import { useTheme as useAppTheme } from '../contexts/ThemeContext';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface SaleDetails extends Sales {
  _id: string;
  customer: string;
  containerNo: string;
  supplier: string;
  invoiceDate: string;
  invoiceNumber: string;
  product: string;
  marka: string;
  description: string;
  return: number;
  quantity: number;
  rate: number;
  vatPercentage: number;
  vatAmount: number;
  discount: number;
  amount: number;
  dueDate: string;
  receivedAmount: number;
  outstandingAmount: number;
  status: 'unpaid' | 'partially_paid' | 'paid' | 'overdue';
  lastPaymentDate?: string;
  createdBy: string;
  updatedBy?: string;
  createdAt: string;
  updatedAt: string;
}

const SaleDetailsScreen = () => {
  const [sale, setSale] = useState<SaleDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    customer: '',
    containerNo: '',
    supplier: '',
    invoiceDate: '',
    product: '',
    marka: '',
    description: '',
    quantity: '',
    rate: '',
    vatPercentage: '',
    discount: '',
    dueDate: '',
  });
  const theme = useTheme();
  const { colors } = useAppTheme();
  const route = useRoute();
  const navigation = useNavigation();

  const saleId = (route.params as any)?.saleId;

  useEffect(() => {
    if (saleId) {
      fetchSaleDetails();
    }
  }, [saleId]);

  const fetchSaleDetails = async () => {
    try {
      setLoading(true);
      const response = await apiService.getSales(1, 100);
      if (response.success) {
        const foundSale = response.data.find((s: SaleDetails) => s._id === saleId);
        if (foundSale) {
          setSale(foundSale);
          setFormData({
            customer: foundSale.customer,
            containerNo: foundSale.containerNo,
            supplier: foundSale.supplier,
            invoiceDate: foundSale.invoiceDate.split('T')[0],
            product: foundSale.product,
            marka: foundSale.marka,
            description: foundSale.description,
            quantity: foundSale.quantity.toString(),
            rate: foundSale.rate.toString(),
            vatPercentage: foundSale.vatPercentage.toString(),
            discount: foundSale.discount.toString(),
            dueDate: foundSale.dueDate.split('T')[0],
          });
        }
      }
    } catch (error) {
      showMessage({
        message: 'Error',
        description: 'Failed to fetch sale details',
        type: 'danger',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      if (!saleId) return;
      const updateData = {
        customer: formData.customer,
        containerNo: formData.containerNo,
        supplier: formData.supplier,
        invoiceDate: formData.invoiceDate,
        product: formData.product,
        marka: formData.marka,
        description: formData.description,
        quantity: parseInt(formData.quantity),
        rate: parseFloat(formData.rate),
        vatPercentage: parseFloat(formData.vatPercentage),
        discount: parseFloat(formData.discount),
        dueDate: formData.dueDate,
      };
      const response = await apiService.updateSale(saleId, updateData);
      if (response.success) {
        setSale(response.data);
        setEditing(false);
        showMessage({
          message: 'Success',
          description: 'Sale updated successfully',
          type: 'success',
        });
      }
    } catch (error) {
      showMessage({
        message: 'Error',
        description: 'Failed to update sale',
        type: 'danger',
      });
    }
  };

  const getStatusVisual = (status: string) => {
    const normalized = (status || '').toLowerCase();
    switch (normalized) {
      case 'paid':
        return { bg: colors.success + '20', text: colors.success, border: colors.success };
      case 'unpaid':
        return { bg: colors.error + '20', text: colors.error, border: colors.error };
      case 'partially_paid':
        return { bg: colors.warning + '20', text: colors.warning, border: colors.warning };
      case 'overdue':
        return { bg: colors.error + '20', text: colors.error, border: colors.error };
      default:
        return { bg: colors.card, text: colors.textSecondary, border: colors.border };
    }
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!sale) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Card style={[styles.card, { backgroundColor: colors.card }]}>
          <Card.Content>
            <Title style={{ color: colors.text }}>Sale Not Found</Title>
            <Paragraph style={{ color: colors.textSecondary }}>The sale you're looking for doesn't exist.</Paragraph>
            <Button mode="contained" onPress={() => navigation.goBack()} style={styles.button}>
              Go Back
            </Button>
          </Card.Content>
        </Card>
      </View>
    );
  }

  const statusVisual = getStatusVisual(sale.status);

  const FieldRow = ({ icon, label, value }: { icon: any; label: string; value: React.ReactNode }) => (
    <View style={[styles.fieldRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={[styles.fieldIcon, { backgroundColor: colors.card }]}>
        <MaterialCommunityIcons name={icon} size={18} color={colors.textSecondary} />
      </View>
      <View style={styles.fieldTexts}>
        <Paragraph style={[styles.fieldLabel, { color: colors.textSecondary }]}>{label}</Paragraph>
        <Paragraph style={[styles.fieldValue, { color: colors.text }]} numberOfLines={2}>
          {value as any}
        </Paragraph>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header
        title="Sale Details"
        showBack
        rightAction={!editing ? { icon: 'pencil', onPress: () => setEditing(true) } : { icon: 'check', onPress: handleSave }}
      />
      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
          {/* Colored Header with Invoice and Status */}
          <View style={[styles.hero, { backgroundColor: colors.primary }]}>
            <View style={styles.heroLeft}>
              <Paragraph style={styles.heroLabel}>Invoice</Paragraph>
              <Title style={styles.heroTitle}>#{sale.invoiceNumber}</Title>
            </View>
            <Chip
              mode="flat"
              style={{ backgroundColor: statusVisual.bg }}
              textStyle={{ color: statusVisual.text, fontWeight: 'bold' }}
            >
              {sale.status.toUpperCase().replace('_', ' ')}
            </Chip>
          </View>

          {/* Summary Highlights */}
          <View style={styles.summaryRow}>
            <View style={[styles.summaryCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Paragraph style={[styles.summaryLabel, { color: colors.textSecondary }]}>Customer</Paragraph>
              <Title style={[styles.summaryValue, { color: colors.text }]}>{sale.customer}</Title>
            </View>
            <View style={[styles.summaryCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Paragraph style={[styles.summaryLabel, { color: colors.textSecondary }]}>Total Amount</Paragraph>
              <Title style={[styles.summaryValue, { color: colors.text }]}>AED {sale.amount?.toLocaleString()}</Title>
            </View>
            <View style={[styles.summaryCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Paragraph style={[styles.summaryLabel, { color: colors.textSecondary }]}>Due Date</Paragraph>
              <Title style={[styles.summaryValue, { color: colors.text }]}>{new Date(sale.dueDate).toLocaleDateString()}</Title>
            </View>
          </View>

          {/* Details Grid with Icons */}
          <Card style={[styles.card, { backgroundColor: colors.card }]}> 
            <Card.Content>
              <View style={styles.grid}>
                <FieldRow icon="account" label="Customer" value={editing ? (
                  <TextInput
                    value={formData.customer}
                    onChangeText={(text) => setFormData({ ...formData, customer: text })}
                    mode="outlined"
                    style={[styles.input, { backgroundColor: colors.surface }]}
                  />
                ) : sale.customer} />

                <FieldRow icon="truck" label="Container Number" value={editing ? (
                  <TextInput
                    value={formData.containerNo}
                    onChangeText={(text) => setFormData({ ...formData, containerNo: text })}
                    mode="outlined"
                    style={[styles.input, { backgroundColor: colors.surface }]}
                  />
                ) : sale.containerNo} />

                <FieldRow icon="factory" label="Supplier" value={editing ? (
                  <TextInput
                    value={formData.supplier}
                    onChangeText={(text) => setFormData({ ...formData, supplier: text })}
                    mode="outlined"
                    style={[styles.input, { backgroundColor: colors.surface }]}
                  />
                ) : sale.supplier} />

                <FieldRow icon="package-variant" label="Product" value={editing ? (
                  <TextInput
                    value={formData.product}
                    onChangeText={(text) => setFormData({ ...formData, product: text })}
                    mode="outlined"
                    style={[styles.input, { backgroundColor: colors.surface }]}
                  />
                ) : sale.product} />

                <FieldRow icon="cube" label="Marka" value={editing ? (
                  <TextInput
                    value={formData.marka}
                    onChangeText={(text) => setFormData({ ...formData, marka: text })}
                    mode="outlined"
                    style={[styles.input, { backgroundColor: colors.surface }]}
                  />
                ) : sale.marka} />

                <FieldRow icon="file-document" label="Description" value={editing ? (
                  <TextInput
                    value={formData.description}
                    onChangeText={(text) => setFormData({ ...formData, description: text })}
                    mode="outlined"
                    multiline
                    numberOfLines={3}
                    style={[styles.input, { backgroundColor: colors.surface }]}
                  />
                ) : sale.description || '-'} />

                <FieldRow icon="counter" label="Quantity" value={editing ? (
                  <TextInput
                    value={formData.quantity}
                    onChangeText={(text) => setFormData({ ...formData, quantity: text })}
                    mode="outlined"
                    keyboardType="numeric"
                    style={[styles.input, { backgroundColor: colors.surface }]}
                  />
                ) : sale.quantity} />

                <FieldRow icon="currency-usd" label="Rate (AED)" value={editing ? (
                  <TextInput
                    value={formData.rate}
                    onChangeText={(text) => setFormData({ ...formData, rate: text })}
                    mode="outlined"
                    keyboardType="numeric"
                    style={[styles.input, { backgroundColor: colors.surface }]}
                  />
                ) : `AED ${sale.rate?.toLocaleString()}`} />

                <FieldRow icon="percent" label="VAT %" value={editing ? (
                  <TextInput
                    value={formData.vatPercentage}
                    onChangeText={(text) => setFormData({ ...formData, vatPercentage: text })}
                    mode="outlined"
                    keyboardType="numeric"
                    style={[styles.input, { backgroundColor: colors.surface }]}
                  />
                ) : `${sale.vatPercentage}%`} />

                <FieldRow icon="cash" label="VAT Amount" value={`AED ${sale.vatAmount?.toLocaleString()}`} />

                <FieldRow icon="ticket-percent" label="Discount" value={`AED ${sale.discount?.toLocaleString()}`} />

                <FieldRow icon="calendar" label="Invoice Date" value={editing ? (
                  <TextInput
                    value={formData.invoiceDate}
                    onChangeText={(text) => setFormData({ ...formData, invoiceDate: text })}
                    mode="outlined"
                    style={[styles.input, { backgroundColor: colors.surface }]}
                  />
                ) : new Date(sale.invoiceDate).toLocaleDateString()} />

                <FieldRow icon="calendar-alert" label="Due Date" value={editing ? (
                  <TextInput
                    value={formData.dueDate}
                    onChangeText={(text) => setFormData({ ...formData, dueDate: text })}
                    mode="outlined"
                    style={[styles.input, { backgroundColor: colors.surface }]}
                  />
                ) : new Date(sale.dueDate).toLocaleDateString()} />
              </View>
            </Card.Content>
          </Card>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  hero: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroLeft: {
    flexDirection: 'column',
  },
  heroLabel: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 12,
  },
  heroTitle: {
    color: 'white',
    fontSize: 22,
    fontWeight: 'bold',
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  summaryCard: {
    flex: 1,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
  },
  summaryLabel: {
    fontSize: 12,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 4,
  },
  card: {
    marginBottom: 16,
    elevation: 2,
    borderRadius: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    width: '100%',
  },
  fieldIcon: {
    width: 28,
    height: 28,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    marginTop: 2,
  },
  fieldTexts: {
    flex: 1,
  },
  fieldLabel: {
    fontSize: 12,
    marginBottom: 2,
  },
  fieldValue: {
    fontSize: 15,
    fontWeight: '500',
  },
  input: {
    backgroundColor: 'transparent',
  },
  button: {
    marginTop: 16,
  },
});

export default SaleDetailsScreen;
