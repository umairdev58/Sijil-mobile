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
} from 'react-native-paper';
import { useRoute, useNavigation } from '@react-navigation/native';
import { showMessage } from 'react-native-flash-message';
import apiService, { Customer } from '../services/api';
import Header from '../components/Header';

const CustomerDetailsScreen = () => {
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    ename: '',
    uname: '',
    email: '',
    number: '',
    trn: '',
  });
  const theme = useTheme();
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
           setCustomer(foundCustomer);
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
        setCustomer(response.data);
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

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!customer) {
    return (
      <View style={styles.container}>
        <Card style={styles.card}>
          <Card.Content>
            <Title>Customer Not Found</Title>
            <Paragraph>The customer you're looking for doesn't exist.</Paragraph>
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
          <View style={styles.header}>
            <Title style={styles.headerTitle}>Customer Details</Title>
          </View>
          {!editing && (
            <View style={styles.headerActions}>
              <Button
                mode="outlined"
                onPress={handleDelete}
                style={styles.deleteButton}
                textColor={theme.colors.error}
              >
                Delete Customer
              </Button>
            </View>
          )}

      <Card style={styles.card}>
        <Card.Content>
                     <View style={styles.field}>
             <Paragraph style={styles.label}>English Name</Paragraph>
             {editing ? (
               <TextInput
                 value={formData.ename}
                 onChangeText={(text) => setFormData({ ...formData, ename: text })}
                 mode="outlined"
                 style={styles.input}
               />
             ) : (
               <Paragraph style={styles.value}>{customer.ename}</Paragraph>
             )}
           </View>

           {customer.uname && (
             <View style={styles.field}>
               <Paragraph style={styles.label}>Urdu Name</Paragraph>
               {editing ? (
                 <TextInput
                   value={formData.uname}
                   onChangeText={(text) => setFormData({ ...formData, uname: text })}
                   mode="outlined"
                   style={styles.input}
                 />
               ) : (
                 <Paragraph style={styles.value}>{customer.uname}</Paragraph>
               )}
             </View>
           )}

           {customer.email && (
             <View style={styles.field}>
               <Paragraph style={styles.label}>Email</Paragraph>
               {editing ? (
                 <TextInput
                   value={formData.email}
                   onChangeText={(text) => setFormData({ ...formData, email: text })}
                   mode="outlined"
                   keyboardType="email-address"
                   style={styles.input}
                 />
               ) : (
                 <Paragraph style={styles.value}>{customer.email}</Paragraph>
               )}
             </View>
           )}

           {customer.number && (
             <View style={styles.field}>
               <Paragraph style={styles.label}>Phone Number</Paragraph>
               {editing ? (
                 <TextInput
                   value={formData.number}
                   onChangeText={(text) => setFormData({ ...formData, number: text })}
                   mode="outlined"
                   keyboardType="phone-pad"
                   style={styles.input}
                 />
               ) : (
                 <Paragraph style={styles.value}>{customer.number}</Paragraph>
               )}
             </View>
           )}

           {customer.trn && (
             <View style={styles.field}>
               <Paragraph style={styles.label}>TRN</Paragraph>
               {editing ? (
                 <TextInput
                   value={formData.trn}
                   onChangeText={(text) => setFormData({ ...formData, trn: text })}
                   mode="outlined"
                   style={styles.input}
                 />
               ) : (
                 <Paragraph style={styles.value}>{customer.trn}</Paragraph>
               )}
             </View>
           )}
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerActions: {
    marginBottom: 16,
    alignItems: 'flex-end',
  },
  deleteButton: {
    borderColor: '#ef4444',
  },
  card: {
    marginBottom: 16,
    elevation: 2,
  },
  field: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#6b7280',
    marginBottom: 4,
  },
  value: {
    fontSize: 16,
    color: '#1f2937',
  },
  input: {
    backgroundColor: 'white',
  },
  button: {
    marginTop: 16,
  },
});

export default CustomerDetailsScreen;
