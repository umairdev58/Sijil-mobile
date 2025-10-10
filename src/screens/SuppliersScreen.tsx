import React, { useEffect, useState, useCallback } from 'react';
import { View, StyleSheet, FlatList, RefreshControl, TouchableOpacity, Dimensions, Text } from 'react-native';
import { Card, Title, Paragraph, Searchbar, FAB, ActivityIndicator, IconButton, Avatar } from 'react-native-paper';
import { useTheme } from '../contexts/ThemeContext';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { showMessage } from 'react-native-flash-message';
import Header from '../components/Header';
import apiService, { Supplier } from '../services/api';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PAGE_SIZE = 20;

const SuppliersScreen = () => {
  const [suppliersData, setSuppliersData] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const navigation = useNavigation<StackNavigationProp<any>>();
  const { colors } = useTheme();
  
  const insets = useSafeAreaInsets();

  useEffect(() => {
    fetchSuppliers(1, true);
  }, []);

  const fetchSuppliers = async (pageToLoad = 1, replace = false) => {
    try {
      if (pageToLoad === 1) setLoading(true);
      const response = await apiService.getSuppliers(pageToLoad, PAGE_SIZE);
      if (response.success) {
        const nextData = replace ? response.data : [...suppliersData, ...response.data];
        setSuppliersData(nextData);
        const totalPages = response.pagination?.totalPages || (response.data.length < PAGE_SIZE ? pageToLoad : pageToLoad + 1);
        setHasMore(pageToLoad < totalPages && response.data.length === PAGE_SIZE);
        setPage(pageToLoad);
      }
    } catch (error) {
      showMessage({
        message: 'Error',
        description: 'Failed to fetch suppliers',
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
    await fetchSuppliers(1, true);
  };

  const loadMore = useCallback(() => {
    if (loading || loadingMore || !hasMore) return;
    setLoadingMore(true);
    fetchSuppliers(page + 1);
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

  const renderSupplierItem = ({ item }: { item: Supplier }) => {
    const displayName = item.name || item.ename || item.uname || item.companyName || 'Unknown Supplier';
    const initials = displayName
      .split(' ')
      .map((p) => p.charAt(0).toUpperCase())
      .slice(0, 2)
      .join('');

    return (
      <TouchableOpacity
        onPress={() => navigation.navigate('SupplierDetails', { supplierId: item._id })}
        activeOpacity={0.7}
        style={styles.supplierItemContainer}
      >
        <View style={styles.supplierCard}>
          {/* Professional Header */}
          <View style={styles.supplierHeader}>
            <View style={styles.supplierMain}>
              <View style={styles.avatarContainer}>
                <Text style={styles.avatarText}>{initials}</Text>
              </View>
              
              <View style={styles.supplierInfo}>
                <Text style={styles.supplierName}>{displayName}</Text>
                {item.companyName && item.companyName !== displayName && (
                  <Text style={styles.supplierCompany}>{item.companyName}</Text>
                )}
                <View style={styles.supplierMeta}>
                  <View style={styles.metaItem}>
                    <MaterialCommunityIcons name="truck" size={12} color={colors.onSurfaceVariant} />
                    <Text style={styles.metaText}>Supplier</Text>
                  </View>
                  <View style={styles.metaItem}>
                    <MaterialCommunityIcons name="calendar" size={12} color={colors.onSurfaceVariant} />
                    <Text style={styles.metaText}>Active</Text>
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
              onPress={() => navigation.navigate('SupplierDetails', { supplierId: item._id })}
            >
              <MaterialCommunityIcons name="file-document-outline" size={16} color={colors.primary} />
              <Text style={styles.actionText}>View Details</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton}>
              <MaterialCommunityIcons name="package-variant" size={16} color={colors.primary} />
              <Text style={styles.actionText}>Products</Text>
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
      <Header title="Suppliers" />
      
      {/* Simple Header Section */}
      <View style={styles.headerSection}>
        <View style={styles.headerContent}>
          <View style={styles.titleSection}>
            <Text style={styles.pageTitle}>Suppliers</Text>
            <Text style={styles.pageSubtitle}>Manage your supplier relationships</Text>
          </View>
          <TouchableOpacity style={styles.filterBtn}>
            <MaterialCommunityIcons name="tune" size={20} color={colors.primary} />
          </TouchableOpacity>
        </View>
        
        {/* Quick Stats */}
        <View style={styles.quickStats}>
          <View style={styles.statItem}>
            <MaterialCommunityIcons name="truck" size={16} color={colors.primary} />
            <Text style={styles.statText}>{suppliersData.length} Total</Text>
          </View>
          <View style={styles.statItem}>
            <MaterialCommunityIcons name="trending-up" size={16} color={colors.success} />
            <Text style={styles.statText}>+5 This Month</Text>
          </View>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Searchbar
          placeholder="Search suppliers..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchbar}
          icon="magnify"
          placeholderTextColor={colors.onSurfaceVariant}
          inputStyle={{ color: colors.onSurface }}
        />
      </View>

      {/* Supplier List */}
      <FlatList
        data={suppliersData}
        renderItem={renderSupplierItem}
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
        onPress={() => navigation.navigate('AddSupplier')}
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
  filterBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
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
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.outline,
  },
  
  // List Container
  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 80,
  },
  
  // Supplier Item Styles - Professional Business Cards
  supplierItemContainer: {
    marginBottom: 12,
  },
  supplierCard: {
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
  supplierHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.outline,
  },
  supplierMain: {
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
  supplierInfo: {
    flex: 1,
  },
  supplierName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.onSurface,
    marginBottom: 2,
  },
  supplierCompany: {
    fontSize: 13,
    color: colors.onSurfaceVariant,
    marginBottom: 6,
  },
  supplierMeta: {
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
});

export default SuppliersScreen;
