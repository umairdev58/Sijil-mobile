import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  Dimensions,
  Text,
} from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  Button,
  Searchbar,
  FAB,
  
  ActivityIndicator,
  IconButton,
  Chip,
  Avatar,
  Surface,
} from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { showMessage } from 'react-native-flash-message';
import apiService, { Customer } from '../services/api';
import Header from '../components/Header';
import { useTheme } from '../contexts/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PAGE_SIZE = 20;

const CustomersScreen = () => {
  const [customersData, setCustomersData] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // all, active, inactive
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const navigation = useNavigation<StackNavigationProp<any>>();
  const { colors } = useTheme();
  
  const insets = useSafeAreaInsets();

  useEffect(() => {
    fetchCustomers(1, true);
  }, []);

  // Handle filter changes (but not search)
  useEffect(() => {
    setHasMore(true);
    fetchCustomers(1, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const fetchCustomers = async (pageToLoad = 1, replace = false) => {
    try {
      if (pageToLoad === 1) setLoading(true);
      
      // Determine isActive filter value
      const isActiveFilter = statusFilter === 'all' ? '' : statusFilter === 'active' ? 'true' : 'false';
      
      const response = await apiService.getCustomers(pageToLoad, PAGE_SIZE, searchQuery, isActiveFilter);
      if (response.success) {
        const nextData = replace ? response.data : [...customersData, ...response.data];
        setCustomersData(nextData);
        const totalPages = response.pagination?.totalPages || (response.data.length < PAGE_SIZE ? pageToLoad : pageToLoad + 1);
        setHasMore(pageToLoad < totalPages && response.data.length === PAGE_SIZE);
        setPage(pageToLoad);
      }
    } catch (error) {
      showMessage({
        message: 'Error',
        description: 'Failed to fetch customers',
        type: 'danger',
      });
    } finally {
      setLoading(false);
      setLoadingMore(false);
      if (refreshing) setRefreshing(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    setHasMore(true);
    await fetchCustomers(1, true);
  };

  const handleSearch = () => {
    setHasMore(true);
    fetchCustomers(1, true);
  };

  const clearSearch = () => {
    setSearchQuery('');
    setHasMore(true);
    fetchCustomers(1, true);
  };

  const loadMore = useCallback(() => {
    if (loading || loadingMore || !hasMore) return;
    setLoadingMore(true);
    fetchCustomers(page + 1);
  }, [loading, loadingMore, hasMore, page]);

  const styles = createStyles(colors);

  const renderFooter = () => {
    if (!loadingMore) return null;
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color={colors.primary} />
      </View>
    );
  };

  const renderCustomerItem = ({ item }: { item: Customer }) => {
    const initials = (item.ename || item.uname || 'U')
      .split(' ')
      .map((p) => p.charAt(0).toUpperCase())
      .slice(0, 2)
      .join('');

    return (
      <TouchableOpacity
        onPress={() => navigation.navigate('CustomerDetails', { customerId: item._id })}
        activeOpacity={0.7}
        style={styles.customerItemContainer}
      >
        <View style={styles.customerCard}>
          {/* Professional Header */}
          <View style={styles.customerHeader}>
            <View style={styles.customerMain}>
              <View style={styles.avatarContainer}>
                <Text style={styles.avatarText}>{initials}</Text>
              </View>
              
              <View style={styles.customerInfo}>
                <Text style={styles.customerName}>{item.ename}</Text>
                {item.uname && <Text style={styles.customerUname}>{item.uname}</Text>}
                <View style={styles.customerMeta}>
                  <View style={styles.metaItem}>
                    <MaterialCommunityIcons name="account" size={12} color={colors.onSurfaceVariant} />
                    <Text style={styles.metaText}>Customer</Text>
                  </View>
                  <View style={styles.metaItem}>
                    <MaterialCommunityIcons 
                      name={item.isActive ? "check-circle" : "close-circle"} 
                      size={12} 
                      color={item.isActive ? colors.success : colors.error} 
                    />
                    <Text style={[styles.metaText, { color: item.isActive ? colors.success : colors.error }]}>
                      {item.isActive ? 'Active' : 'Inactive'}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
            
            <TouchableOpacity style={styles.viewButton}>
              <MaterialCommunityIcons name="chevron-right" size={20} color={colors.primary} />
            </TouchableOpacity>
          </View>

          {/* Business Information Grid */}
          <View style={styles.businessInfo}>
            {item.email && (
              <View style={styles.infoRow}>
                <View style={styles.infoLabel}>
                  <MaterialCommunityIcons name="email-outline" size={14} color={colors.onSurfaceVariant} />
                  <Text style={styles.labelText}>Email</Text>
                </View>
                <Text style={styles.infoValue}>{item.email}</Text>
              </View>
            )}
            
            {item.number && (
              <View style={styles.infoRow}>
                <View style={styles.infoLabel}>
                  <MaterialCommunityIcons name="phone-outline" size={14} color={colors.onSurfaceVariant} />
                  <Text style={styles.labelText}>Phone</Text>
                </View>
                <Text style={styles.infoValue}>{item.number}</Text>
              </View>
            )}
            
            {item.trn && (
              <View style={styles.infoRow}>
                <View style={styles.infoLabel}>
                  <MaterialCommunityIcons name="card-account-details-outline" size={14} color={colors.onSurfaceVariant} />
                  <Text style={styles.labelText}>TRN</Text>
                </View>
                <Text style={styles.infoValue}>{item.trn}</Text>
              </View>
            )}
          </View>

          {/* Business Actions */}
          <View style={styles.businessActions}>
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => navigation.navigate('CustomerDetails', { customerId: item._id })}
            >
              <MaterialCommunityIcons name="file-document-outline" size={16} color={colors.primary} />
              <Text style={styles.actionText}>View Details</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => navigation.navigate('CustomerTransactions', { customerId: item._id, customerName: item.ename })}
            >
              <MaterialCommunityIcons name="chart-line" size={16} color={colors.primary} />
              <Text style={styles.actionText}>Transactions</Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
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
      <Header title="Customers" />
      
      {/* Simple Header Section */}
      <View style={styles.headerSection}>
        <View style={styles.headerContent}>
          <View style={styles.titleSection}>
            <Text style={styles.pageTitle}>Customers</Text>
            <Text style={styles.pageSubtitle}>Manage your business relationships</Text>
          </View>
        </View>
        
        {/* Quick Stats */}
        <View style={styles.quickStats}>
          <View style={styles.statItem}>
            <MaterialCommunityIcons name="account-group" size={16} color={colors.primary} />
            <Text style={styles.statText}>{customersData.length} Total</Text>
          </View>
          <View style={styles.statItem}>
            <MaterialCommunityIcons name="trending-up" size={16} color={colors.success} />
            <Text style={styles.statText}>+12 This Month</Text>
          </View>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Searchbar
          placeholder="Search customers..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchbar}
          icon="magnify"
          placeholderTextColor={colors.onSurfaceVariant}
          inputStyle={{ color: colors.onSurface }}
          onSubmitEditing={handleSearch}
          returnKeyType="search"
          blurOnSubmit={true}
          right={searchQuery ? () => (
            <IconButton 
              icon="close" 
              onPress={clearSearch}
              iconColor={colors.onSurfaceVariant}
            />
          ) : undefined}
        />
      </View>

      {/* Filter Chips */}
      <View style={styles.filtersContainer}>
        <Chip
          selected={statusFilter === 'all'}
          onPress={() => setStatusFilter('all')}
          style={[styles.filterChip, statusFilter === 'all' && styles.filterChipSelected]}
          textStyle={[styles.filterChipTextUnselected, statusFilter === 'all' && styles.filterChipTextSelected]}
        >
          All
        </Chip>
        <Chip
          selected={statusFilter === 'active'}
          onPress={() => setStatusFilter('active')}
          style={[styles.filterChip, statusFilter === 'active' && styles.filterChipSelected]}
          textStyle={[styles.filterChipTextUnselected, statusFilter === 'active' && styles.filterChipTextSelected]}
        >
          Active
        </Chip>
        <Chip
          selected={statusFilter === 'inactive'}
          onPress={() => setStatusFilter('inactive')}
          style={[styles.filterChip, statusFilter === 'inactive' && styles.filterChipSelected]}
          textStyle={[styles.filterChipTextUnselected, statusFilter === 'inactive' && styles.filterChipTextSelected]}
        >
          Inactive
        </Chip>
      </View>

      {/* Customer List */}
      <FlatList
        data={customersData}
        renderItem={renderCustomerItem}
        keyExtractor={(item) => item._id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        onEndReachedThreshold={0.3}
        onEndReached={loadMore}
        ListFooterComponent={renderFooter}
      />

      {/* Simple FAB */}
      <TouchableOpacity
        style={[styles.simpleFab, { bottom: Math.max(insets.bottom + 16, 16) }]}
        onPress={() => navigation.navigate('AddCustomer')}
        activeOpacity={0.8}
      >
        <MaterialCommunityIcons name="plus" size={24} color="white" />
      </TouchableOpacity>
    </View>
  );
};

const { width } = Dimensions.get('window');

const createStyles = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  
  // Simple Header Section
  headerSection: {
    backgroundColor: colors.surface,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.outline,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  titleSection: {
    flex: 1,
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.onSurface,
    marginBottom: 2,
  },
  pageSubtitle: {
    fontSize: 14,
    color: colors.onSurfaceVariant,
  },
  quickStats: {
    flexDirection: 'row',
    gap: 20,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statText: {
    fontSize: 13,
    color: colors.onSurfaceVariant,
    fontWeight: '500',
  },
  
  // Search Container
  searchContainer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: colors.background,
  },
  searchbar: {
    elevation: 2,
    borderRadius: 25,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.outline,
  },
  
  // List Container
  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 80,
  },
  
  // Customer Item Styles - Professional Business Cards
  customerItemContainer: {
    marginBottom: 12,
  },
  customerCard: {
    borderRadius: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.outline,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  
  // Professional Header
  customerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.outline,
  },
  customerMain: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatarContainer: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  customerInfo: {
    flex: 1,
  },
  customerName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.onSurface,
    marginBottom: 2,
  },
  customerUname: {
    fontSize: 13,
    color: colors.onSurfaceVariant,
    marginBottom: 6,
  },
  customerMeta: {
    flexDirection: 'row',
    gap: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 11,
    color: colors.onSurfaceVariant,
    fontWeight: '500',
  },
  viewButton: {
    width: 32,
    height: 32,
    borderRadius: 6,
    backgroundColor: colors.primary + '10',
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  // Business Information Grid
  businessInfo: {
    padding: 16,
    gap: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  labelText: {
    fontSize: 12,
    color: colors.onSurfaceVariant,
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 13,
    color: colors.onSurface,
    fontWeight: '500',
    flex: 2,
    textAlign: 'right',
  },
  
  // Business Actions
  businessActions: {
    flexDirection: 'row',
    padding: 16,
    paddingTop: 0,
    gap: 8,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 6,
    backgroundColor: colors.primary + '10',
    borderWidth: 1,
    borderColor: colors.primary + '20',
  },
  actionText: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '600',
  },
  
  // Simple FAB
  simpleFab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: colors.shadow,
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
  },
  
  footerLoader: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  
  // Filter styles
  filtersContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 8,
  },
  filterChip: {
    backgroundColor: colors.surface,
    borderColor: colors.outline,
  },
  filterChipSelected: {
    backgroundColor: colors.primary,
  },
  filterChipTextUnselected: {
    color: colors.primary,
    fontWeight: '600',
  },
  filterChipTextSelected: {
    color: 'white',
  },
});

export default CustomersScreen;
