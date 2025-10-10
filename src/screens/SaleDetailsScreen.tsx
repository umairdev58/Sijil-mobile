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
  
  ActivityIndicator,
  IconButton,
  Chip,
} from 'react-native-paper';
import { useRoute, useNavigation } from '@react-navigation/native';
import { showMessage } from 'react-native-flash-message';
import apiService, { Sales } from '../services/api';
import Header from '../components/Header';
import { useTheme } from '../contexts/ThemeContext';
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
  const [saleData, setSaleData] = useState<SaleDetails | null>(null);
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
  const route = useRoute();
  const navigation = useNavigation();
  const { colors } = useTheme();

  const saleId = (route.params as any)?.saleId || (route.params as any)?.id;

  useEffect(() => {
    if (saleId) {
      fetchSaleDetails();
    }
  }, [saleId]);

  const fetchSaleDetails = async () => {
    try {
      setLoading(true);
      console.log('SaleDetails fetch for id:', saleId);
      // Prefer direct endpoint for a single sale
      const resp = await apiService.getSaleById(saleId as string);
      console.log('SaleDetails getSaleById resp:', resp?.success);
      if (resp?.success) {
        const s: any = resp.data?.sale || resp.data;
        if (s && s._id) {
          setSaleData(s);
          setFormData({
            customer: s.customer,
            containerNo: s.containerNo,
            supplier: s.supplier,
            invoiceDate: (s.invoiceDate || '').split('T')[0],
            product: s.product,
            marka: s.marka,
            description: s.description || '',
            quantity: String(s.quantity ?? ''),
            rate: String(s.rate ?? ''),
            vatPercentage: String(s.vatPercentage ?? ''),
            discount: String(s.discount ?? ''),
            dueDate: (s.dueDate || '').split('T')[0],
          });
          return;
        }
      }
      // Fallback: fetch a wider page and find the sale locally
      console.log('SaleDetails falling back to list search');
      const listResp = await apiService.getSales(1, 1000);
      if (listResp?.success && Array.isArray(listResp.data)) {
        const found = (listResp.data as any[]).find((x) => (x?._id || x?.id) === saleId);
        if (found) {
          const s: any = found;
          setSaleData(s);
          setFormData({
            customer: s.customer,
            containerNo: s.containerNo,
            supplier: s.supplier,
            invoiceDate: (s.invoiceDate || '').split('T')[0],
            product: s.product,
            marka: s.marka,
            description: s.description || '',
            quantity: String(s.quantity ?? ''),
            rate: String(s.rate ?? ''),
            vatPercentage: String(s.vatPercentage ?? ''),
            discount: String(s.discount ?? ''),
            dueDate: (s.dueDate || '').split('T')[0],
          });
          return;
        }
      }
      // If we reach here, no sale found
      showMessage({
        message: 'Error',
        description: 'Sale not found',
        type: 'danger',
      });
    } catch (error) {
      console.log('SaleDetails error:', error);
      showMessage({ message: 'Error', description: 'Failed to fetch sale details', type: 'danger' });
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
        setSaleData(response.data);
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
        return { bg: colors.surface, text: colors.onSurfaceVariant, border: colors.outline };
    }
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!saleData) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Card style={[styles.card, { backgroundColor: colors.surface }]}>
          <Card.Content>
            <Title style={{ color: colors.onSurface }}>Sale Not Found</Title>
            <Paragraph style={{ color: colors.onSurfaceVariant }}>The sale you're looking for doesn't exist.</Paragraph>
            <Button mode="contained" onPress={() => navigation.goBack()} style={styles.button}>
              Go Back
            </Button>
          </Card.Content>
        </Card>
      </View>
    );
  }

  const statusVisual = getStatusVisual(saleData.status);

  const FieldRow = ({ icon, label, value }: { icon: any; label: string; value: React.ReactNode }) => (
    <View style={[styles.fieldRow, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
      <View style={[styles.fieldIcon, { backgroundColor: colors.surface }]}>
        <MaterialCommunityIcons name={icon} size={18} color={colors.onSurfaceVariant} />
      </View>
      <View style={styles.fieldTexts}>
        <Paragraph style={[styles.fieldLabel, { color: colors.onSurfaceVariant }]}>{label}</Paragraph>
        <Paragraph style={[styles.fieldValue, { color: colors.onSurface }]} numberOfLines={2}>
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
              <Title style={styles.heroTitle}>#{saleData.invoiceNumber}</Title>
            </View>
            <Chip
              mode="flat"
              style={{ backgroundColor: statusVisual.bg }}
              textStyle={{ color: statusVisual.text, fontWeight: 'bold' }}
            >
              {saleData.status.toUpperCase().replace('_', ' ')}
            </Chip>
          </View>

          {/* Summary Highlights */}
          <View style={styles.summaryRow}>
            <View style={[styles.summaryCard, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
              <Paragraph style={[styles.summaryLabel, { color: colors.onSurfaceVariant }]}>Customer</Paragraph>
              <Title style={[styles.summaryValue, { color: colors.onSurface }]}>{saleData.customer}</Title>
            </View>
            <View style={[styles.summaryCard, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
              <Paragraph style={[styles.summaryLabel, { color: colors.onSurfaceVariant }]}>Total Amount</Paragraph>
              <Title style={[styles.summaryValue, { color: colors.onSurface }]}>AED {saleData.amount?.toLocaleString()}</Title>
            </View>
            <View style={[styles.summaryCard, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
              <Paragraph style={[styles.summaryLabel, { color: colors.onSurfaceVariant }]}>Due Date</Paragraph>
              <Title style={[styles.summaryValue, { color: colors.onSurface }]}>{new Date(saleData.dueDate).toLocaleDateString()}</Title>
            </View>
          </View>

          {/* Details Grid with Icons */}
          <Card style={[styles.card, { backgroundColor: colors.surface }]}> 
            <Card.Content>
              <View style={styles.grid}>
                <FieldRow icon="account" label="Customer" value={editing ? (
                  <TextInput
                    value={formData.customer}
                    onChangeText={(text) => setFormData({ ...formData, customer: text })}
                    mode="outlined"
                    style={[styles.input, { backgroundColor: colors.surface }]}
                  />
                ) : saleData.customer} />

                <FieldRow icon="truck" label="Container Number" value={editing ? (
                  <TextInput
                    value={formData.containerNo}
                    onChangeText={(text) => setFormData({ ...formData, containerNo: text })}
                    mode="outlined"
                    style={[styles.input, { backgroundColor: colors.surface }]}
                  />
                ) : saleData.containerNo} />

                <FieldRow icon="factory" label="Supplier" value={editing ? (
                  <TextInput
                    value={formData.supplier}
                    onChangeText={(text) => setFormData({ ...formData, supplier: text })}
                    mode="outlined"
                    style={[styles.input, { backgroundColor: colors.surface }]}
                  />
                ) : saleData.supplier} />

                <FieldRow icon="package-variant" label="Product" value={editing ? (
                  <TextInput
                    value={formData.product}
                    onChangeText={(text) => setFormData({ ...formData, product: text })}
                    mode="outlined"
                    style={[styles.input, { backgroundColor: colors.surface }]}
                  />
                ) : saleData.product} />

                <FieldRow icon="cube" label="Marka" value={editing ? (
                  <TextInput
                    value={formData.marka}
                    onChangeText={(text) => setFormData({ ...formData, marka: text })}
                    mode="outlined"
                    style={[styles.input, { backgroundColor: colors.surface }]}
                  />
                ) : saleData.marka} />

                <FieldRow icon="file-document" label="Description" value={editing ? (
                  <TextInput
                    value={formData.description}
                    onChangeText={(text) => setFormData({ ...formData, description: text })}
                    mode="outlined"
                    multiline
                    numberOfLines={3}
                    style={[styles.input, { backgroundColor: colors.surface }]}
                  />
                ) : saleData.description || '-'} />

                <FieldRow icon="counter" label="Quantity" value={editing ? (
                  <TextInput
                    value={formData.quantity}
                    onChangeText={(text) => setFormData({ ...formData, quantity: text })}
                    mode="outlined"
                    keyboardType="numeric"
                    style={[styles.input, { backgroundColor: colors.surface }]}
                  />
                ) : saleData.quantity} />

                <FieldRow icon="currency-usd" label="Rate (AED)" value={editing ? (
                  <TextInput
                    value={formData.rate}
                    onChangeText={(text) => setFormData({ ...formData, rate: text })}
                    mode="outlined"
                    keyboardType="numeric"
                    style={[styles.input, { backgroundColor: colors.surface }]}
                  />
                ) : `AED ${saleData.rate?.toLocaleString()}`} />

                <FieldRow icon="percent" label="VAT %" value={editing ? (
                  <TextInput
                    value={formData.vatPercentage}
                    onChangeText={(text) => setFormData({ ...formData, vatPercentage: text })}
                    mode="outlined"
                    keyboardType="numeric"
                    style={[styles.input, { backgroundColor: colors.surface }]}
                  />
                ) : `${saleData.vatPercentage}%`} />

                <FieldRow icon="cash" label="VAT Amount" value={`AED ${saleData.vatAmount?.toLocaleString()}`} />

                <FieldRow icon="ticket-percent" label="Discount" value={`AED ${saleData.discount?.toLocaleString()}`} />

                <FieldRow icon="calendar" label="Invoice Date" value={editing ? (
                  <TextInput
                    value={formData.invoiceDate}
                    onChangeText={(text) => setFormData({ ...formData, invoiceDate: text })}
                    mode="outlined"
                    style={[styles.input, { backgroundColor: colors.surface }]}
                  />
                ) : new Date(saleData.invoiceDate).toLocaleDateString()} />

                <FieldRow icon="calendar-alert" label="Due Date" value={editing ? (
                  <TextInput
                    value={formData.dueDate}
                    onChangeText={(text) => setFormData({ ...formData, dueDate: text })}
                    mode="outlined"
                    style={[styles.input, { backgroundColor: colors.surface }]}
                  />
                ) : new Date(saleData.dueDate).toLocaleDateString()} />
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
