import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  Text,
} from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  Button,
  Searchbar,
  Chip,
  
  ActivityIndicator,
  IconButton,
  Surface,
} from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { showMessage } from 'react-native-flash-message';
import apiService from '../services/api';
import Header from '../components/Header';
import { useTheme } from '../contexts/ThemeContext';
const CustomerOutstandingScreen = () => {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [summary, setSummary] = useState<any>(null);
  const navigation = useNavigation();
  const { colors } = useTheme();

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

  const renderCustomerItem = ({ item }: { item: any }) => {
    console.log('Customer Outstanding Item:', item);
    return (
      <TouchableOpacity 
        onPress={() => navigation.navigate('CustomerTransactions', { 
          customerName: item.customerName,
          customerId: item._id || item.customerId 
        })}
        activeOpacity={0.7}
      >
      <Card style={[styles.customerCard, { borderLeftColor: getStatusColor(item.status).border, borderLeftWidth: 4 }]}>
        <Card.Content>
          {/* Header with customer name and status */}
          <View style={styles.customerHeader}>
            <View style={styles.customerInfo}>
              <View style={styles.customerNameRow}>
                <MaterialCommunityIcons 
                  name="account-circle" 
                  size={20} 
                  color={colors.primary} 
                  style={styles.customerIcon}
                />
                <Title style={styles.customerName}>{item.customerName}</Title>
              </View>
              <View style={styles.statusRow}>
                <MaterialCommunityIcons 
                  name={getStatusIcon(item.status)} 
                  size={14} 
                  color={getStatusColor(item.status).text} 
                />
                <Text style={[styles.statusText, { color: getStatusColor(item.status).text }]}>
                  {item.status.replace('_', ' ')}
                </Text>
              </View>
            </View>
            <MaterialCommunityIcons 
              name="chevron-right" 
              size={20} 
              color={colors.onSurfaceVariant} 
            />
          </View>

          {/* Outstanding amount - prominently displayed */}
          <View style={styles.amountSection}>
            <View style={styles.amountContainer}>
              <Text style={styles.amountLabel}>Outstanding Amount</Text>
              <Text style={[styles.amount, { color: colors.error }]}>
                AED {item.totalOutstanding?.toLocaleString()}
              </Text>
            </View>
            <View style={styles.invoiceInfo}>
              <MaterialCommunityIcons name="file-document-multiple" size={16} color={colors.onSurfaceVariant} />
              <Text style={styles.invoiceCount}>{item.invoiceCount} invoices</Text>
            </View>
          </View>

          {/* Breakdown chips with better styling */}
          <View style={styles.breakdown}>
            <Surface style={[styles.breakdownItem, { backgroundColor: colors.error + '10' }]}>
              <MaterialCommunityIcons name="alert-circle" size={14} color={colors.error} />
              <Text style={[styles.breakdownText, { color: colors.error }]}>
                {item.unpaidCount} Unpaid
              </Text>
            </Surface>
            <Surface style={[styles.breakdownItem, { backgroundColor: colors.warning + '10' }]}>
              <MaterialCommunityIcons name="clock-outline" size={14} color={colors.warning} />
              <Text style={[styles.breakdownText, { color: colors.warning }]}>
                {item.partiallyPaidCount} Partial
              </Text>
            </Surface>
            <Surface style={[styles.breakdownItem, { backgroundColor: colors.error + '15' }]}>
              <MaterialCommunityIcons name="alert" size={14} color={colors.error} />
              <Text style={[styles.breakdownText, { color: colors.error }]}>
                {item.overdueCount} Overdue
              </Text>
            </Surface>
          </View>
        </Card.Content>
      </Card>
    </TouchableOpacity>
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'UNPAID':
        return { bg: colors.surfaceVariant, border: colors.primary, text: colors.primary };
      case 'PARTIALLY_PAID':
        return { bg: colors.surfaceVariant, border: colors.warning, text: colors.warning };
      case 'OVERDUE':
        return { bg: colors.surfaceVariant, border: colors.error, text: colors.error };
      default:
        return { bg: colors.surfaceVariant, border: colors.outline, text: colors.outline };
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'UNPAID':
        return 'alert-circle';
      case 'PARTIALLY_PAID':
        return 'clock-outline';
      case 'OVERDUE':
        return 'alert';
      default:
        return 'help-circle';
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
            placeholderTextColor={colors.onSurfaceVariant}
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
    color: colors.onSurface,
  },
  headerSubtitle: {
    fontSize: 16,
    color: colors.onSurfaceVariant,
  },
  summaryContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 10,
  },
  summaryCard: {
    flex: 1,
    elevation: 2,
    backgroundColor: colors.surface,
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    color: colors.onSurface,
  },
  summaryLabel: {
    textAlign: 'center',
    marginTop: 4,
    color: colors.onSurfaceVariant,
  },
  searchContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 10,
    alignItems: 'center',
  },
  searchbar: {
    flex: 1,
    backgroundColor: colors.surface,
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
    elevation: 3,
    backgroundColor: colors.surface,
    borderRadius: 12,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  customerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  customerInfo: {
    flex: 1,
  },
  customerNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  customerIcon: {
    marginRight: 8,
  },
  customerName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.onSurface,
    flex: 1,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
    textTransform: 'uppercase',
  },
  amountSection: {
    marginBottom: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: colors.background,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.outline,
  },
  amountContainer: {
    marginBottom: 8,
  },
  amountLabel: {
    fontSize: 12,
    color: colors.onSurfaceVariant,
    marginBottom: 4,
    fontWeight: '500',
  },
  amount: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  invoiceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  invoiceCount: {
    fontSize: 14,
    color: colors.onSurfaceVariant,
    marginLeft: 6,
    fontWeight: '500',
  },
  breakdown: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  breakdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
  },
  breakdownText: {
    fontSize: 12,
    fontWeight: '600',
  },
});

export default CustomerOutstandingScreen;
