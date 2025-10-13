import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
} from 'react-native';
import {
  Card,
  Title,
  TextInput,
  Button,
  
  ActivityIndicator,
  Chip,
} from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { showMessage } from 'react-native-flash-message';
import apiService, { Customer, Supplier } from '../services/api';
import Header from '../components/Header';
import { useTheme } from '../contexts/ThemeContext';

const AddSaleScreen = () => {
  const [loading, setLoading] = useState(false);
  const { colors } = useTheme();
  const [customersData, setCustomersData] = useState<Customer[]>([]);
  const [suppliersData, setSuppliersData] = useState<Supplier[]>([]);
  const [selectedCustomerData, setSelectedCustomerData] = useState<Customer | null>(null);
  const [selectedSupplierData, setSelectedSupplierData] = useState<Supplier | null>(null);
  const addDays = (dateString: string, days: number) => {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return '';
    d.setDate(d.getDate() + days);
    const year = d.getFullYear();
    const month = `${d.getMonth() + 1}`.padStart(2, '0');
    const day = `${d.getDate()}`.padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const initialInvoiceDate = new Date().toISOString().split('T')[0];
  const [formData, setFormData] = useState({
    customer: '',
    containerNo: '',
    supplier: '',
    invoiceDate: initialInvoiceDate,
    product: '',
    marka: '',
    description: '',
    quantity: '',
    rate: '',
    vatPercentage: '0',
    dueDate: addDays(initialInvoiceDate, 10),
  });
  const [userEditedDueDate, setUserEditedDueDate] = useState(false);
  const navigation = useNavigation();

  useEffect(() => {
    fetchCustomers();
    fetchSuppliers();
  }, []);

  // Keep due date 10 days after invoice date unless user edited due date manually
  useEffect(() => {
    if (!userEditedDueDate && formData.invoiceDate) {
      setFormData(prev => ({ ...prev, dueDate: addDays(formData.invoiceDate, 10) }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.invoiceDate]);

  const fetchCustomers = async () => {
    try {
      const response = await apiService.getCustomers(1, 100);
      if (response.success) {
        setCustomersData(response.data);
      }
    } catch (error) {
      showMessage({
        message: 'Error',
        description: 'Failed to fetch customers',
        type: 'danger',
      });
    }
  };

  const fetchSuppliers = async () => {
    try {
      const response = await apiService.getSuppliers(1, 100);
      if (response.success) {
        setSuppliersData(response.data);
      }
    } catch (error) {
      showMessage({
        message: 'Error',
        description: 'Failed to fetch suppliers',
        type: 'danger',
      });
    }
  };

  const handleSubmit = async () => {
    if (!formData.customer || !formData.containerNo || !formData.supplier || !formData.product || !formData.marka || !formData.description || !formData.quantity || !formData.rate || !formData.dueDate) {
      showMessage({
        message: 'Error',
        description: 'Please fill in all required fields',
        type: 'danger',
      });
      return;
    }

    try {
      setLoading(true);
      const saleData = {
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
        dueDate: formData.dueDate,
      };
      
      const response = await apiService.createSale(saleData);
      if (response.success) {
        showMessage({
          message: 'Success',
          description: 'Sale created successfully',
          type: 'success',
        });
        navigation.goBack();
      }
    } catch (error) {
      showMessage({
        message: 'Error',
        description: 'Failed to create sale',
        type: 'danger',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Add Sale" showBack />
      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
          <View style={styles.header}>
            <Title style={[styles.headerTitle, { color: colors.onSurface } ]}>Add New Sale</Title>
          </View>

          <Card style={[styles.card, { backgroundColor: colors.surface }]}>
        <Card.Content>
          <View style={styles.field}>
            <Title style={[styles.label, { color: colors.onSurface } ]}>Select Customer *</Title>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.customerList}>
              {customersData.map((customer) => (
                <Chip
                  key={customer._id}
                  mode={formData.customer === customer.ename ? 'flat' : 'outlined'}
                  onPress={() => {
                    setSelectedCustomerData(customer);
                    setFormData({ ...formData, customer: customer.ename });
                  }}
                  style={[
                    styles.customerChip,
                    formData.customer === customer.ename
                      ? { backgroundColor: colors.primary }
                      : { backgroundColor: colors.primary + '20', borderColor: colors.primary }
                  ]}
                  textStyle={formData.customer === customer.ename ? { color: colors.onPrimary } : { color: colors.primary }}
                >
                  {customer.ename}
                </Chip>
              ))}
            </ScrollView>
          </View>

          <TextInput
            label="Container Number *"
            value={formData.containerNo}
            onChangeText={(text) => setFormData({ ...formData, containerNo: text })}
            mode="outlined"
            style={[styles.input, { backgroundColor: colors.surface }]}
            textColor={colors.onSurface}
            outlineColor={colors.outline}
            activeOutlineColor={colors.primary}
            placeholderTextColor={colors.onSurfaceVariant}
          />

          <View style={styles.field}>
            <Title style={[styles.label, { color: colors.onSurface } ]}>Select Supplier *</Title>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.customerList}>
              {suppliersData.map((s) => {
                const name = s.name || (s as any).ename || (s as any).uname || (s as any).companyName || 'Supplier';
                return (
                  <Chip
                    key={s._id}
                    mode={formData.supplier === name ? 'flat' : 'outlined'}
                    onPress={() => {
                      setSelectedSupplierData(s);
                      setFormData({ ...formData, supplier: name });
                    }}
                    style={[
                      styles.customerChip,
                      formData.supplier === name
                        ? { backgroundColor: colors.primary }
                        : { backgroundColor: colors.primary + '20', borderColor: colors.primary }
                    ]}
                    textStyle={formData.supplier === name ? { color: colors.onPrimary } : { color: colors.primary }}
                  >
                    {name}
                  </Chip>
                );
              })}
            </ScrollView>
          </View>

          <TextInput
            label="Invoice Date *"
            value={formData.invoiceDate}
            onChangeText={(text) => {
              setFormData({ ...formData, invoiceDate: text });
              // If user had cleared custom edit, keep respecting auto update
            }}
            mode="outlined"
            placeholder="YYYY-MM-DD"
            style={[styles.input, { backgroundColor: colors.surface }]}
            textColor={colors.onSurface}
            outlineColor={colors.outline}
            activeOutlineColor={colors.primary}
            placeholderTextColor={colors.onSurfaceVariant}
          />

          <TextInput
            label="Product *"
            value={formData.product}
            onChangeText={(text) => setFormData({ ...formData, product: text })}
            mode="outlined"
            style={[styles.input, { backgroundColor: colors.surface }]}
            textColor={colors.onSurface}
            outlineColor={colors.outline}
            activeOutlineColor={colors.primary}
            placeholderTextColor={colors.onSurfaceVariant}
          />

          <TextInput
            label="Marka *"
            value={formData.marka}
            onChangeText={(text) => setFormData({ ...formData, marka: text })}
            mode="outlined"
            style={[styles.input, { backgroundColor: colors.surface }]}
            textColor={colors.onSurface}
            outlineColor={colors.outline}
            activeOutlineColor={colors.primary}
            placeholderTextColor={colors.onSurfaceVariant}
          />

          <TextInput
            label="Description *"
            value={formData.description}
            onChangeText={(text) => setFormData({ ...formData, description: text })}
            mode="outlined"
            multiline
            numberOfLines={3}
            style={[styles.input, { backgroundColor: colors.surface }]}
            textColor={colors.onSurface}
            outlineColor={colors.outline}
            activeOutlineColor={colors.primary}
            placeholderTextColor={colors.onSurfaceVariant}
          />

          <TextInput
            label="Quantity *"
            value={formData.quantity}
            onChangeText={(text) => setFormData({ ...formData, quantity: text })}
            mode="outlined"
            keyboardType="numeric"
            style={[styles.input, { backgroundColor: colors.surface }]}
            textColor={colors.onSurface}
            outlineColor={colors.outline}
            activeOutlineColor={colors.primary}
            placeholderTextColor={colors.onSurfaceVariant}
          />

          <TextInput
            label="Rate (AED) *"
            value={formData.rate}
            onChangeText={(text) => setFormData({ ...formData, rate: text })}
            mode="outlined"
            keyboardType="numeric"
            style={[styles.input, { backgroundColor: colors.surface }]}
            textColor={colors.onSurface}
            outlineColor={colors.outline}
            activeOutlineColor={colors.primary}
            placeholderTextColor={colors.onSurfaceVariant}
          />

          <TextInput
            label="VAT Percentage (%)"
            value={formData.vatPercentage}
            onChangeText={(text) => setFormData({ ...formData, vatPercentage: text })}
            mode="outlined"
            keyboardType="numeric"
            style={[styles.input, { backgroundColor: colors.surface }]}
            textColor={colors.onSurface}
            outlineColor={colors.outline}
            activeOutlineColor={colors.primary}
            placeholderTextColor={colors.onSurfaceVariant}
          />


          <TextInput
            label="Due Date *"
            value={formData.dueDate}
            onChangeText={(text) => {
              setUserEditedDueDate(true);
              setFormData({ ...formData, dueDate: text });
            }}
            mode="outlined"
            placeholder="YYYY-MM-DD"
            style={[styles.input, { backgroundColor: colors.surface }]}
            textColor={colors.onSurface}
            outlineColor={colors.outline}
            activeOutlineColor={colors.primary}
            placeholderTextColor={colors.onSurfaceVariant}
          />

          <Button
            mode="contained"
            onPress={handleSubmit}
            loading={loading}
            disabled={loading || !formData.customer || !formData.containerNo || !formData.supplier || !formData.product || !formData.marka || !formData.description || !formData.quantity || !formData.rate || !formData.dueDate}
            style={styles.button}
          >
            Create Sale
          </Button>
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
    backgroundColor: '#f8fafc',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  header: {
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  card: {
    marginBottom: 16,
    elevation: 2,
  },
  field: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  customerList: {
    flexDirection: 'row',
  },
  customerChip: {
    marginRight: 8,
    marginBottom: 8,
  },
  input: {
    marginBottom: 16,
    backgroundColor: 'white',
  },
  button: {
    marginTop: 8,
    borderRadius: 8,
  },
});

export default AddSaleScreen;
