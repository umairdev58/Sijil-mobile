import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  RefreshControl,
} from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  Button,
  Searchbar,
  Chip,
  useTheme,
  ActivityIndicator,
  IconButton,
} from 'react-native-paper';
import { showMessage } from 'react-native-flash-message';
import apiService from '../services/api';
import Header from '../components/Header';
import { useTheme as useAppTheme } from '../contexts/ThemeContext';

const CustomerOutstandingScreen = () => {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [summary, setSummary] = useState<any>(null);
  const theme = useTheme();
  const { colors } = useAppTheme();

  useEffect(() => {
    fetchCustomerOutstanding();
  }, []);

  const fetchCustomerOutstanding = async (filters = {}) => {
    try {
      setLoading(true);
      const response = await apiService.getCustomerOutstanding({
        ...filters,
        search: searchQuery,
        page: 1,
        limit: 50,
      });
      if (response.success) {
        setCustomers(response.data);
        setSummary(response.summary);
      }
    } catch (error) {
      showMessage({
        message: 'Error',
        description: 'Failed to fetch customer data',
        type: 'danger',
      });
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchCustomerOutstanding();
    setRefreshing(false);
  };

  const handleSearch = () => {
    fetchCustomerOutstanding({ search: searchQuery });
  };

  const handleDownloadPDF = async () => {
    try {
      await apiService.downloadCustomerOutstandingPDF({ search: searchQuery });
      showMessage({
        message: 'Success',
        description: 'PDF downloaded successfully',
        type: 'success',
      });
    } catch (error) {
      showMessage({
        message: 'Error',
        description: 'Failed to download PDF',
        type: 'danger',
      });
    }
  };

  const styles = createStyles(colors);

  const renderCustomerItem = ({ item }: { item: any }) => (
    <Card style={styles.customerCard}>
      <Card.Content>
        <View style={styles.customerHeader}>
          <Title style={styles.customerName}>{item.customerName}</Title>
          <Chip
            mode="outlined"
            style={[
              styles.statusChip,
              {
                backgroundColor: getStatusColor(item.status).bg,
                borderColor: getStatusColor(item.status).border,
              },
            ]}
            textStyle={{ color: getStatusColor(item.status).text }}
          >
            {item.status}
          </Chip>
        </View>

        <View style={styles.customerDetails}>
          <Paragraph style={styles.amount}>
            AED {item.totalOutstanding?.toLocaleString()}
          </Paragraph>
          <Paragraph style={styles.invoiceCount}>
            {item.invoiceCount} invoices
          </Paragraph>
        </View>

        <View style={styles.breakdown}>
          <Chip style={styles.breakdownChip}>
            Unpaid: {item.unpaidCount}
          </Chip>
          <Chip style={styles.breakdownChip}>
            Partial: {item.partiallyPaidCount}
          </Chip>
          <Chip style={styles.breakdownChip}>
            Overdue: {item.overdueCount}
          </Chip>
        </View>
      </Card.Content>
    </Card>
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'UNPAID':
        return { bg: '#e0e7ff', border: '#8b5cf6', text: '#8b5cf6' };
      case 'PARTIALLY_PAID':
        return { bg: '#fef3c7', border: '#f59e0b', text: '#f59e0b' };
      case 'OVERDUE':
        return { bg: '#fee2e2', border: '#ef4444', text: '#ef4444' };
      default:
        return { bg: '#f3f4f6', border: '#6b7280', text: '#6b7280' };
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header 
        title="Customer Outstanding" 
        rightAction={{
          icon: 'download',
          onPress: handleDownloadPDF
        }}
      />
              <View style={styles.content}>
          <View style={styles.header}>
            <Title style={styles.headerTitle}>Outstanding Payments</Title>
            <Paragraph style={styles.headerSubtitle}>
              Track and manage outstanding payments from customers
            </Paragraph>
          </View>

        <View style={styles.summaryContainer}>
          <Card style={styles.summaryCard}>
            <Card.Content>
              <Title style={styles.summaryValue}>
                AED {summary?.totalOutstanding?.toLocaleString() || 0}
              </Title>
              <Paragraph style={styles.summaryLabel}>Total Outstanding</Paragraph>
            </Card.Content>
          </Card>

          <Card style={styles.summaryCard}>
            <Card.Content>
              <Title style={styles.summaryValue}>
                {summary?.totalCustomers || 0}
              </Title>
              <Paragraph style={styles.summaryLabel}>Total Customers</Paragraph>
            </Card.Content>
          </Card>
        </View>

        <View style={styles.searchContainer}>
          <Searchbar
            placeholder="Search customers by name or email..."
            onChangeText={setSearchQuery}
            value={searchQuery}
            style={styles.searchbar}
            icon="account-search"
          />
          <Button mode="contained" onPress={handleSearch} style={styles.searchButton}>
            Search
          </Button>
        </View>

        <FlatList
          data={customers}
          renderItem={renderCustomerItem}
          keyExtractor={(item) => item._id}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </View>
  );
};

const createStyles = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  header: {
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
    color: colors.text,
  },
  headerSubtitle: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  summaryContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 10,
  },
  summaryCard: {
    flex: 1,
    elevation: 2,
    backgroundColor: colors.card,
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    color: colors.text,
  },
  summaryLabel: {
    textAlign: 'center',
    marginTop: 4,
    color: colors.textSecondary,
  },
  searchContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 10,
    alignItems: 'center',
  },
  searchbar: {
    flex: 1,
    backgroundColor: colors.card,
  },
  searchButton: {
    borderRadius: 8,
  },
  actionsContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 10,
  },
  actionButton: {
    flex: 1,
    borderRadius: 8,
  },
  listContainer: {
    paddingBottom: 16,
  },
  customerCard: {
    marginBottom: 16,
    elevation: 2,
    backgroundColor: colors.card,
  },
  customerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  customerName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
  },
  statusChip: {
    borderRadius: 12,
  },
  customerDetails: {
    marginBottom: 12,
  },
  amount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.error,
  },
  invoiceCount: {
    color: colors.textSecondary,
  },
  breakdown: {
    flexDirection: 'row',
    gap: 8,
  },
  breakdownChip: {
    borderRadius: 8,
  },
});

export default CustomerOutstandingScreen;
