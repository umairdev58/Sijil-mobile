import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
  TouchableOpacity,
  Text,
  Dimensions,
} from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  Button,
  TextInput,
  
  ActivityIndicator,
  IconButton,
  Surface,
  Chip,
} from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRoute, useNavigation } from '@react-navigation/native';
import { showMessage } from 'react-native-flash-message';
import apiService, { Customer } from '../services/api';
import Header from '../components/Header';
import { useTheme } from '../contexts/ThemeContext';
const CustomerDetailsScreen = () => {
  const [customerData, setCustomerData] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    ename: '',
    uname: '',
    email: '',
    number: '',
    trn: '',
  });
  const { colors } = useTheme();
  
  const route = useRoute();
  const navigation = useNavigation();

  const customerId = (route.params as any)?.customerId;

  useEffect(() => {
    if (customerId) {
      fetchCustomerDetails();
    }
  }, [customerId]);

  const fetchCustomerDetails = async () => {
    try {
      setLoading(true);
      // For now, we'll use the getCustomers endpoint and filter
      const response = await apiService.getCustomers(1, 100);
      if (response.success) {
        const foundCustomer = response.data.find((c: Customer) => c._id === customerId);
                 if (foundCustomer) {
           setCustomerData(foundCustomer);
           setFormData({
             ename: foundCustomer.ename,
             uname: foundCustomer.uname || '',
             email: foundCustomer.email || '',
             number: foundCustomer.number || '',
             trn: foundCustomer.trn || '',
           });
         }
      }
    } catch (error) {
      showMessage({
        message: 'Error',
        description: 'Failed to fetch customer details',
        type: 'danger',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      if (!customerId) return;
      
      const response = await apiService.updateCustomer(customerId, formData);
      if (response.success) {
        setCustomerData(response.data);
        setEditing(false);
        showMessage({
          message: 'Success',
          description: 'Customer updated successfully',
          type: 'success',
        });
      }
    } catch (error) {
      showMessage({
        message: 'Error',
        description: 'Failed to update customer',
        type: 'danger',
      });
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Customer',
      'Are you sure you want to delete this customer?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              if (!customerId) return;
              
              const response = await apiService.deleteCustomer(customerId);
              if (response.success) {
                showMessage({
                  message: 'Success',
                  description: 'Customer deleted successfully',
                  type: 'success',
                });
                navigation.goBack();
              }
            } catch (error) {
              showMessage({
                message: 'Error',
                description: 'Failed to delete customer',
                type: 'danger',
              });
            }
          },
        },
      ]
    );
  };

  const styles = createStyles(colors);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!customerData) {
    return (
      <View style={styles.container}>
        <Header title="Customer Details" showBack />
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.title}>Customer Not Found</Title>
            <Paragraph style={styles.paragraph}>The customer you're looking for doesn't exist.</Paragraph>
            <Button mode="contained" onPress={() => navigation.goBack()} style={styles.button}>
              Go Back
            </Button>
          </Card.Content>
        </Card>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header 
        title="Customer Details" 
        showBack
        rightAction={!editing ? {
          icon: 'pencil',
          onPress: () => setEditing(true)
        } : {
          icon: 'check',
          onPress: handleSave
        }}
      />
      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
          {/* Modern Header Section */}
          <View style={styles.headerSection}>
            <View style={styles.customerHeader}>
              <View style={styles.avatarContainer}>
                <Text style={styles.avatarText}>
                  {(customerData.ename || 'U').split(' ').map(n => n.charAt(0)).join('')}
                </Text>
              </View>
              <View style={styles.customerInfo}>
                <Text style={styles.customerName}>{customerData.ename}</Text>
                {customerData.uname && (
                  <Text style={styles.customerUname}>{customerData.uname}</Text>
                )}
                <View style={styles.statusContainer}>
                  <Chip 
                    mode="flat" 
                    style={styles.statusChip}
                    textStyle={styles.statusText}
                  >
                    Active Customer
                  </Chip>
                </View>
              </View>
            </View>
            
            {!editing && (
              <View style={styles.actionButtons}>
                <TouchableOpacity 
                  style={styles.actionButton}
                  onPress={() => navigation.navigate('CustomerTransactions', { 
                    customerId: customerData._id, 
                    customerName: customerData.ename 
                  })}
                >
                  <MaterialCommunityIcons name="chart-line" size={16} color={colors.primary} />
                  <Text style={styles.actionText}>Transactions</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.actionButton, styles.deleteButton]}
                  onPress={handleDelete}
                >
                  <MaterialCommunityIcons name="delete" size={16} color={colors.error} />
                  <Text style={[styles.actionText, { color: colors.error }]}>Delete</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* Contact Information Card */}
          <Card style={styles.infoCard}>
            <Card.Content>
              <View style={styles.cardHeader}>
                <MaterialCommunityIcons name="contact-mail" size={20} color={colors.primary} />
                <Text style={styles.cardTitle}>Contact Information</Text>
              </View>
              
              <View style={styles.infoGrid}>
                {customerData.email && (
                  <View style={styles.infoRow}>
                    <View style={styles.infoLabel}>
                      <MaterialCommunityIcons name="email-outline" size={16} color={colors.onSurfaceVariant} />
                      <Text style={styles.labelText}>Email</Text>
                    </View>
                    {editing ? (
                      <TextInput
                        value={formData.email}
                        onChangeText={(text) => setFormData({ ...formData, email: text })}
                        mode="outlined"
                        keyboardType="email-address"
                        style={styles.input}
                        dense
                      />
                    ) : (
                      <Text style={styles.infoValue}>{customerData.email}</Text>
                    )}
                  </View>
                )}
                
                {customerData.number && (
                  <View style={styles.infoRow}>
                    <View style={styles.infoLabel}>
                      <MaterialCommunityIcons name="phone-outline" size={16} color={colors.onSurfaceVariant} />
                      <Text style={styles.labelText}>Phone</Text>
                    </View>
                    {editing ? (
                      <TextInput
                        value={formData.number}
                        onChangeText={(text) => setFormData({ ...formData, number: text })}
                        mode="outlined"
                        keyboardType="phone-pad"
                        style={styles.input}
                        dense
                      />
                    ) : (
                      <Text style={styles.infoValue}>{customerData.number}</Text>
                    )}
                  </View>
                )}
                
                {customerData.trn && (
                  <View style={styles.infoRow}>
                    <View style={styles.infoLabel}>
                      <MaterialCommunityIcons name="card-account-details-outline" size={16} color={colors.onSurfaceVariant} />
                      <Text style={styles.labelText}>TRN</Text>
                    </View>
                    {editing ? (
                      <TextInput
                        value={formData.trn}
                        onChangeText={(text) => setFormData({ ...formData, trn: text })}
                        mode="outlined"
                        style={styles.input}
                        dense
                      />
                    ) : (
                      <Text style={styles.infoValue}>{customerData.trn}</Text>
                    )}
                  </View>
                )}
              </View>
            </Card.Content>
          </Card>

          {/* Names Card */}
          <Card style={styles.infoCard}>
            <Card.Content>
              <View style={styles.cardHeader}>
                <MaterialCommunityIcons name="account" size={20} color={colors.primary} />
                <Text style={styles.cardTitle}>Customer Names</Text>
              </View>
              
              <View style={styles.infoGrid}>
                <View style={styles.infoRow}>
                  <View style={styles.infoLabel}>
                    <MaterialCommunityIcons name="translate" size={16} color={colors.onSurfaceVariant} />
                    <Text style={styles.labelText}>English Name</Text>
                  </View>
                  {editing ? (
                    <TextInput
                      value={formData.ename}
                      onChangeText={(text) => setFormData({ ...formData, ename: text })}
                      mode="outlined"
                      style={styles.input}
                      dense
                    />
                  ) : (
                    <Text style={styles.infoValue}>{customerData.ename}</Text>
                  )}
                </View>

                {customerData.uname && (
                  <View style={styles.infoRow}>
                    <View style={styles.infoLabel}>
                      <MaterialCommunityIcons name="translate" size={16} color={colors.onSurfaceVariant} />
                      <Text style={styles.labelText}>Urdu Name</Text>
                    </View>
                    {editing ? (
                      <TextInput
                        value={formData.uname}
                        onChangeText={(text) => setFormData({ ...formData, uname: text })}
                        mode="outlined"
                        style={styles.input}
                        dense
                      />
                    ) : (
                      <Text style={styles.infoValue}>{customerData.uname}</Text>
                    )}
                  </View>
                )}
              </View>
            </Card.Content>
          </Card>
        </View>
      </ScrollView>
    </View>
  );
};

const { width } = Dimensions.get('window');

const createStyles = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  
  // Modern Header Section
  headerSection: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.outline,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  customerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarContainer: {
    width: 60,
    height: 60,
    borderRadius: 12,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  avatarText: {
    fontSize: 24,
    fontWeight: '700',
    color: 'white',
  },
  customerInfo: {
    flex: 1,
  },
  customerName: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.onSurface,
    marginBottom: 4,
  },
  customerUname: {
    fontSize: 14,
    color: colors.onSurfaceVariant,
    marginBottom: 8,
  },
  statusContainer: {
    alignSelf: 'flex-start',
  },
  statusChip: {
    backgroundColor: colors.success + '20',
  },
  statusText: {
    color: colors.success,
    fontSize: 12,
    fontWeight: '600',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: colors.primary + '10',
    borderWidth: 1,
    borderColor: colors.primary + '20',
    gap: 6,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  deleteButton: {
    backgroundColor: colors.error + '10',
    borderColor: colors.error + '20',
  },
  
  // Information Cards
  infoCard: {
    marginBottom: 16,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.outline,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 8,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.onSurface,
  },
  infoGrid: {
    gap: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  infoLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  labelText: {
    fontSize: 14,
    color: colors.onSurfaceVariant,
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 14,
    color: colors.onSurface,
    fontWeight: '500',
    flex: 2,
    textAlign: 'right',
  },
  input: {
    backgroundColor: colors.surface,
    flex: 2,
  },
  
  // Legacy styles for compatibility
  header: {
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.onSurface,
  },
  headerActions: {
    marginBottom: 16,
    alignItems: 'flex-end',
  },
  card: {
    marginBottom: 16,
    elevation: 2,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.outline,
  },
  field: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.onSurfaceVariant,
    marginBottom: 4,
  },
  value: {
    fontSize: 16,
    color: colors.onSurface,
  },
  button: {
    marginTop: 16,
  },
  title: {
    color: colors.onSurface,
  },
  paragraph: {
    color: colors.onSurfaceVariant,
  },
});

export default CustomerDetailsScreen;
