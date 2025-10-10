import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, TouchableOpacity } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Card, Title, Paragraph, ActivityIndicator } from 'react-native-paper';
import { useTheme } from '../contexts/ThemeContext';
import { showMessage } from 'react-native-flash-message';
import apiService from '../services/api';
import Header from '../components/Header';

const CustomerTransactionsPage = () => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [pagination, setPagination] = useState<any>(null);
  
  const navigation = useNavigation();
  const route = useRoute();
  const { colors } = useTheme();
  const { customerId, customerName } = route.params as { customerId: string; customerName: string };
  
  const styles = createStyles(colors);

  useEffect(() => {
    fetchCustomerTransactions();
  }, []);

  const fetchCustomerTransactions = async () => {
    try {
      setLoading(true);
      console.log('Fetching transactions for customer:', customerName);
      const response = await apiService.getCustomerTransactions(customerName, 1, 20);
      console.log('API Response:', response);
      if (response.success) {
        setData(response.data);
        setPagination(response.pagination);
        console.log('Transactions loaded:', response.data.length);
      } else {
        console.error('API returned error:', response);
        showMessage({
          message: 'Error',
          description: 'Failed to fetch customer transactions',
          type: 'danger',
        });
      }
    } catch (error) {
      console.error('Error fetching customer transactions:', error);
      showMessage({
        message: 'Error',
        description: `Failed to fetch customer transactions: ${error.message}`,
        type: 'danger',
      });
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchCustomerTransactions();
    setRefreshing(false);
  };

  const renderTransactionItem = ({ item }: { item: any }) => (
    <TouchableOpacity onPress={() => navigation.navigate('SaleDetails', { saleId: item._id })}>
      <Card style={[styles.transactionCard, { backgroundColor: colors.surface }]} mode="outlined">
        <Card.Content>
        <View style={styles.transactionHeader}>
          <Title style={[styles.invoiceNumber, { color: colors.onSurface }]}>{item.invoiceNumber}</Title>
          <Text style={[styles.status, { color: getStatusColor(item.status), backgroundColor: colors.outline }]}>
            {item.status.replace('_', ' ').toUpperCase()}
          </Text>
        </View>
        <Paragraph style={[styles.product, { color: colors.onSurfaceVariant }]}>{item.product}</Paragraph>
        <View style={styles.transactionDetails}>
          <Text style={[styles.detailText, { color: colors.onSurfaceVariant }]}>Container: {item.containerNo}</Text>
          <Text style={[styles.detailText, { color: colors.onSurfaceVariant }]}>Supplier: {item.supplier}</Text>
          <Text style={[styles.detailText, { color: colors.onSurfaceVariant }]}>Qty: {item.quantity}</Text>
          <Text style={[styles.detailText, { color: colors.onSurfaceVariant }]}>Rate: AED {item.rate}</Text>
        </View>
        <View style={styles.amountSection}>
          <Text style={[styles.amount, { color: colors.onSurface }]}>Amount: AED {item.amount.toLocaleString()}</Text>
          <Text style={[styles.outstanding, { color: item.outstandingAmount > 0 ? colors.error : colors.success }]}>
            Outstanding: AED {item.outstandingAmount.toLocaleString()}
          </Text>
        </View>
        <Text style={[styles.dateText, { color: colors.onSurfaceVariant }]}>
          Invoice Date: {new Date(item.invoiceDate).toLocaleDateString()}
        </Text>
        <Text style={[styles.dateText, { color: colors.onSurfaceVariant }]}>
          Due Date: {new Date(item.dueDate).toLocaleDateString()}
        </Text>
        </Card.Content>
      </Card>
    </TouchableOpacity>
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return colors.success;
      case 'partially_paid':
        return colors.warning;
      case 'unpaid':
        return colors.error;
      case 'overdue':
        return colors.error;
      default:
        return colors.onSurface;
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Header title={`${customerName} - Transactions`} showBack />
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.onSurfaceVariant }]}>Loading transactions...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header title={`${customerName} - Transactions`} showBack />
      <View style={[styles.summarySection, { backgroundColor: colors.surface, borderBottomColor: colors.outline }]}>
        <Text style={[styles.summaryText, { color: colors.onSurface }]}>
          Total Transactions: {pagination?.totalCustomers || data.length}
        </Text>
      </View>
      {data.length === 0 ? (
        <View style={styles.center}>
          <Text style={[styles.emptyText, { color: colors.onSurfaceVariant }]}>No transactions found for this customer</Text>
        </View>
      ) : (
        <FlatList
          data={data}
          keyExtractor={(item) => item._id}
          renderItem={renderTransactionItem}
          refreshControl={
            <RefreshControl 
              refreshing={refreshing} 
              onRefresh={onRefresh}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          }
          contentContainerStyle={styles.listContainer}
        />
      )}
    </View>
  );
};

const createStyles = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  summarySection: {
    padding: 16,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.outline,
  },
  summaryText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.onSurface,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: colors.onSurfaceVariant,
  },
  emptyText: {
    fontSize: 16,
    color: colors.onSurfaceVariant,
    textAlign: 'center',
  },
  listContainer: {
    padding: 16,
  },
  transactionCard: {
    marginBottom: 12,
    elevation: 2,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    backgroundColor: colors.surface,
  },
  transactionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  invoiceNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.onSurface,
  },
  status: {
    fontSize: 12,
    fontWeight: 'bold',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    backgroundColor: colors.outline,
  },
  product: {
    fontSize: 14,
    color: colors.onSurfaceVariant,
    marginBottom: 8,
  },
  transactionDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  detailText: {
    fontSize: 12,
    color: colors.onSurfaceVariant,
    marginRight: 16,
    marginBottom: 4,
  },
  amountSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  amount: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.onSurface,
  },
  outstanding: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  dateText: {
    fontSize: 12,
    color: colors.onSurfaceVariant,
    marginBottom: 2,
  },
});

export default CustomerTransactionsPage;