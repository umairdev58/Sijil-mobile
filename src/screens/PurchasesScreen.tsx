import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  Button,
  Searchbar,
  FAB,
  Chip,
  useTheme,
  ActivityIndicator,
  IconButton,
} from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { showMessage } from 'react-native-flash-message';
import apiService from '../services/api';
import Header from '../components/Header';
import { useTheme as useAppTheme } from '../contexts/ThemeContext';

const PAGE_SIZE = 20;

interface Purchase {
  _id: string;
  supplier: {
    name: string;
    email: string;
    phone: string;
  };
  amount: number;
  status: string;
  purchaseDate: string;
  dueDate: string;
  description?: string;
}

const PurchasesScreen = () => {
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const theme = useTheme();
  const navigation = useNavigation();
  const { colors } = useAppTheme();

  useEffect(() => {
    fetchPurchases(1, true);
  }, []);

  const fetchPurchases = async (pageToLoad = 1, replace = false) => {
    try {
      if (pageToLoad === 1) setLoading(true);
      const response = await apiService.getPurchases(pageToLoad, PAGE_SIZE);
      if (response.success) {
        const list = response.data || [];
        const next = replace ? list : [...purchases, ...list];
        setPurchases(next);
        const totalPages = response.pagination?.totalPages || (list.length < PAGE_SIZE ? pageToLoad : pageToLoad + 1);
        setHasMore(pageToLoad < totalPages && list.length === PAGE_SIZE);
        setPage(pageToLoad);
      }
    } catch (error) {
      showMessage({ message: 'Error', description: 'Failed to fetch purchases', type: 'danger' });
    } finally {
      setLoading(false);
      setLoadingMore(false);
      if (refreshing) setRefreshing(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    setHasMore(true);
    await fetchPurchases(1, true);
  };

  const loadMore = useCallback(() => {
    if (loading || loadingMore || !hasMore) return;
    setLoadingMore(true);
    fetchPurchases(page + 1);
  }, [loading, loadingMore, hasMore, page]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PAID':
        return '#10b981';
      case 'UNPAID':
        return '#8b5cf6';
      case 'PARTIALLY_PAID':
        return '#f59e0b';
      case 'OVERDUE':
        return '#ef4444';
      default:
        return '#6b7280';
    }
  };

  const filteredPurchases = purchases.filter((purchase) => {
    const matchesSearch = (purchase.supplier.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (purchase.description || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || purchase.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getPurchaseStats = () => {
    const total = purchases.length;
    const paid = purchases.filter(p => p.status === 'PAID').length;
    const unpaid = purchases.filter(p => p.status === 'UNPAID').length;
    const overdue = purchases.filter(p => p.status === 'OVERDUE').length;
    return { total, paid, unpaid, overdue };
  };

  const styles = createStyles(colors);

  const renderFooter = () => (
    loadingMore ? (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color={colors.primary} />
      </View>
    ) : null
  );

  const renderPurchaseItem = ({ item }: { item: Purchase }) => (
    <TouchableOpacity
      onPress={() => {
        showMessage({
          message: 'Info',
          description: 'Purchase details coming soon',
          type: 'info',
        });
      }}
    >
      <Card style={styles.purchaseCard}>
        <Card.Content>
          <View style={styles.purchaseHeader}>
            <Title style={styles.supplierName}>{item.supplier.name}</Title>
            <View style={styles.headerActions}>
              <Chip
                mode="outlined"
                style={[
                  styles.statusChip,
                  { borderColor: getStatusColor(item.status) },
                ]}
                textStyle={{ color: getStatusColor(item.status) }}
              >
                {item.status}
              </Chip>
              <IconButton
                icon="chevron-right"
                size={20}
                onPress={() => {
                  showMessage({
                    message: 'Info',
                    description: 'Purchase details coming soon',
                    type: 'info',
                  });
                }}
              />
            </View>
          </View>

          <View style={styles.purchaseDetails}>
            <Paragraph style={styles.amount}>
              AED {item.amount?.toLocaleString()}
            </Paragraph>
            {item.description && (
              <Paragraph style={styles.description}>{item.description}</Paragraph>
            )}
          </View>

          <View style={styles.purchaseDates}>
            <Paragraph style={styles.date}>
              Purchase: {new Date(item.purchaseDate).toLocaleDateString()}
            </Paragraph>
            <Paragraph style={styles.date}>
              Due: {new Date(item.dueDate).toLocaleDateString()}
            </Paragraph>
          </View>
        </Card.Content>
      </Card>
    </TouchableOpacity>
  );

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
        title="Purchases"
        rightAction={{
          icon: 'filter-variant',
          onPress: () => {
            showMessage({ message: 'Info', description: 'Filter options coming soon', type: 'info' });
          }
        }}
      />
      <View style={styles.content}>
        <View style={styles.header}>
          <Title style={styles.headerTitle}>Purchase Management</Title>
          <Paragraph style={styles.headerSubtitle}>
            Manage your purchase orders and bills
          </Paragraph>
        </View>

        <Searchbar
          placeholder="Search purchases..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchbar}
        />

        <View style={styles.filtersContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <Chip
              mode={statusFilter === 'ALL' ? 'flat' : 'outlined'}
              onPress={() => setStatusFilter('ALL')}
              style={[styles.filterChip, statusFilter === 'ALL' && { backgroundColor: theme.colors.primary }]}
              textStyle={statusFilter === 'ALL' ? { color: 'white' } : undefined}
            >
              All
            </Chip>
            <Chip
              mode={statusFilter === 'PAID' ? 'flat' : 'outlined'}
              onPress={() => setStatusFilter('PAID')}
              style={[styles.filterChip, statusFilter === 'PAID' && { backgroundColor: theme.colors.primary }]}
              textStyle={statusFilter === 'PAID' ? { color: 'white' } : undefined}
            >
              Paid
            </Chip>
            <Chip
              mode={statusFilter === 'UNPAID' ? 'flat' : 'outlined'}
              onPress={() => setStatusFilter('UNPAID')}
              style={[styles.filterChip, statusFilter === 'UNPAID' && { backgroundColor: theme.colors.primary }]}
              textStyle={statusFilter === 'UNPAID' ? { color: 'white' } : undefined}
            >
              Unpaid
            </Chip>
            <Chip
              mode={statusFilter === 'OVERDUE' ? 'flat' : 'outlined'}
              onPress={() => setStatusFilter('OVERDUE')}
              style={[styles.filterChip, statusFilter === 'OVERDUE' && { backgroundColor: theme.colors.primary }]}
              textStyle={statusFilter === 'OVERDUE' ? { color: 'white' } : undefined}
            >
              Overdue
            </Chip>
          </ScrollView>
        </View>

        <View style={styles.statsContainer}>
          <Chip style={styles.statChip}>{getPurchaseStats().total} Total</Chip>
          <Chip style={[styles.statChip, { backgroundColor: '#10b981' }]} textStyle={{ color: 'white' }}>
            {getPurchaseStats().paid} Paid
          </Chip>
          <Chip style={[styles.statChip, { backgroundColor: '#8b5cf6' }]} textStyle={{ color: 'white' }}>
            {getPurchaseStats().unpaid} Unpaid
          </Chip>
          <Chip style={[styles.statChip, { backgroundColor: '#ef4444' }]} textStyle={{ color: 'white' }}>
            {getPurchaseStats().overdue} Overdue
          </Chip>
        </View>

        <FlatList
          data={filteredPurchases}
          renderItem={renderPurchaseItem}
          keyExtractor={(item) => item._id}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          contentContainerStyle={styles.listContainer}
          onEndReachedThreshold={0.3}
          onEndReached={loadMore}
          ListFooterComponent={renderFooter}
        />

        <FAB
          style={styles.fab}
          icon="plus"
          label="Add Purchase"
          color="#FFFFFF"
          labelStyle={{ color: '#FFFFFF' }}
          onPress={() => {
            showMessage({ message: 'Info', description: 'Add purchase functionality coming soon', type: 'info' });
          }}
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
  searchbar: {
    marginBottom: 16,
    elevation: 2,
    backgroundColor: colors.card,
  },
  filtersContainer: {
    marginBottom: 16,
  },
  filterChip: {
    marginRight: 8,
    marginBottom: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  statChip: {
    marginRight: 8,
    marginBottom: 8,
    backgroundColor: colors.card,
  },
  listContainer: {
    paddingBottom: 80,
  },
  purchaseCard: {
    marginBottom: 16,
    elevation: 2,
    backgroundColor: colors.card,
  },
  purchaseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  supplierName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
  },
  statusChip: {
    borderRadius: 12,
  },
  purchaseDetails: {
    marginBottom: 8,
  },
  amount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.info,
  },
  description: {
    color: colors.textSecondary,
    marginTop: 4,
  },
  purchaseDates: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  date: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: colors.primary,
  },
  footerLoader: {
    paddingVertical: 12,
  },
});

export default PurchasesScreen;
