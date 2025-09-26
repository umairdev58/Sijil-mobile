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
  Menu,
  Modal,
  Portal,
  TextInput,
  Divider,
} from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { showMessage } from 'react-native-flash-message';
import apiService, { Sales } from '../services/api';
import Header from '../components/Header';
import { useTheme as useAppTheme } from '../contexts/ThemeContext';

const PAGE_SIZE = 20;

const SalesScreen = () => {
  const [sales, setSales] = useState<Sales[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [menuVisible, setMenuVisible] = useState(false);
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [filters, setFilters] = useState({
    customer: '',
    supplier: '',
    containerNo: '',
    product: '',
    status: '',
    startDate: '',
    endDate: '',
    dueStartDate: '',
    dueEndDate: '',
    minAmount: '',
    maxAmount: '',
    minOutstanding: '',
    maxOutstanding: '',
  });
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const theme = useTheme();
  const navigation = useNavigation();
  const { colors } = useAppTheme();

  useEffect(() => {
    fetchSales(1, true);
  }, []);

  const fetchSales = async (pageToLoad = 1, replace = false) => {
    try {
      if (pageToLoad === 1) setLoading(true);
      const response = await apiService.getSales(pageToLoad, PAGE_SIZE);
      if (response.success) {
        const next = replace ? response.data : [...sales, ...response.data];
        setSales(next);
        // setFilteredSales(filterAndSearch(next)); // This line was not in the new_code, so it's removed.
        const totalPages = response.pagination?.totalPages || (response.data.length < PAGE_SIZE ? pageToLoad : pageToLoad + 1);
        setHasMore(pageToLoad < totalPages && response.data.length === PAGE_SIZE);
        setPage(pageToLoad);
      }
    } catch (e) {
      // show error if needed
    } finally {
      setLoading(false);
      setLoadingMore(false);
      if (refreshing) setRefreshing(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    setHasMore(true);
    await fetchSales(1, true);
  };

  const loadMore = useCallback(() => {
    if (loading || loadingMore || !hasMore) return;
    setLoadingMore(true);
    fetchSales(page + 1);
  }, [loading, loadingMore, hasMore, page]);

  const renderFooter = () => (
    loadingMore ? (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color={colors.primary} />
      </View>
    ) : null
  );

  const clearFilters = () => {
    setFilters({
      customer: '',
      supplier: '',
      containerNo: '',
      product: '',
      status: '',
      startDate: '',
      endDate: '',
      dueStartDate: '',
      dueEndDate: '',
      minAmount: '',
      maxAmount: '',
      minOutstanding: '',
      maxOutstanding: '',
    });
    setFilterModalVisible(false);
  };

  const applyFilters = () => {
    setFilterModalVisible(false);
  };

  const hasActiveFilters = () => {
    return Object.values(filters).some(value => value !== '');
  };

  const getStatusColor = (status: string) => {
    const normalized = (status || '').toLowerCase();
    switch (normalized) {
      case 'paid':
        return colors.success;
      case 'unpaid':
        return colors.info;
      case 'partially_paid':
        return colors.warning;
      case 'overdue':
        return colors.error;
      default:
        return colors.textSecondary;
    }
  };

       const styles = createStyles(colors);

     const renderSaleItem = ({ item }: { item: Sales }) => (
     <TouchableOpacity
       onPress={() => navigation.navigate('SaleDetails', { saleId: item._id })}
     >
       <Card style={[styles.saleCard, { borderLeftColor: getStatusColor(item.status) }]}>
         <Card.Content>
           <View style={styles.saleHeader}>
             <Title style={styles.customerName}>{item.customer}</Title>
             <View style={styles.headerActions}>
               <Chip
                 mode="outlined"
                 style={[
                   styles.statusChip,
                   { borderColor: getStatusColor(item.status) },
                 ]}
                 textStyle={{ color: getStatusColor(item.status) }}
               >
                 {item.status.toUpperCase()}
               </Chip>
               <IconButton
                 icon="chevron-right"
                 size={20}
                 onPress={() => navigation.navigate('SaleDetails', { saleId: item._id })}
               />
             </View>
           </View>

           <View style={styles.saleDetails}>
             <Paragraph style={styles.invoiceNumber}>
               Invoice: {item.invoiceNumber}
             </Paragraph>
             <Paragraph style={styles.containerNo}>
               Container: {item.containerNo}
             </Paragraph>
             <Paragraph style={styles.product}>
               {item.product} - {item.marka}
             </Paragraph>
             <Paragraph style={styles.description}>
               {item.description}
             </Paragraph>
           </View>

           <View style={styles.amountDetails}>
             <Paragraph style={styles.quantity}>
               Qty: {item.quantity} × AED {item.rate?.toLocaleString()}
             </Paragraph>
             <Paragraph style={styles.amount}>
               Total: AED {item.amount?.toLocaleString()}
             </Paragraph>
             <Paragraph style={styles.outstanding}>
               Outstanding: AED {item.outstandingAmount?.toLocaleString()}
             </Paragraph>
           </View>

           <View style={styles.saleDates}>
             <Paragraph style={styles.date}>
               Invoice: {new Date(item.invoiceDate).toLocaleDateString()}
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

    // const filteredSales = sales.filter(sale => { // This line was not in the new_code, so it's removed.
    //   // Search filter
    //   const customerName = sale.customer || '';
    //   const invoiceNumber = sale.invoiceNumber || '';
    //   const containerNo = sale.containerNo || '';
    //   const product = sale.product || '';
    //   const matchesSearch = customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    //                        invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
    //                        containerNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
    //                        product.toLowerCase().includes(searchQuery.toLowerCase());

    //   // Status filter
    //   const matchesStatus = statusFilter === 'all' || sale.status === statusFilter;

    //   // Advanced filters
    //   const matchesCustomer = !filters.customer || customerName.toLowerCase().includes(filters.customer.toLowerCase());
    //   const matchesSupplier = !filters.supplier || sale.supplier.toLowerCase().includes(filters.supplier.toLowerCase());
    //   const matchesContainer = !filters.containerNo || containerNo.toLowerCase().includes(filters.containerNo.toLowerCase());
    //   const matchesProduct = !filters.product || product.toLowerCase().includes(filters.product.toLowerCase());
    //   const matchesStatusFilter = !filters.status || sale.status === filters.status;

    //   // Date filters
    //   const invoiceDate = new Date(sale.invoiceDate);
    //   const dueDate = new Date(sale.dueDate);
    //   const matchesStartDate = !filters.startDate || invoiceDate >= new Date(filters.startDate);
    //   const matchesEndDate = !filters.endDate || invoiceDate <= new Date(filters.endDate);
    //   const matchesDueStartDate = !filters.dueStartDate || dueDate >= new Date(filters.dueStartDate);
    //   const matchesDueEndDate = !filters.dueEndDate || dueDate <= new Date(filters.dueEndDate);

    //   // Amount filters
    //   const matchesMinAmount = !filters.minAmount || sale.amount >= parseFloat(filters.minAmount);
    //   const matchesMaxAmount = !filters.maxAmount || sale.amount <= parseFloat(filters.maxAmount);
    //   const matchesMinOutstanding = !filters.minOutstanding || sale.outstandingAmount >= parseFloat(filters.minOutstanding);
    //   const matchesMaxOutstanding = !filters.maxOutstanding || sale.outstandingAmount <= parseFloat(filters.maxOutstanding);

    //   return matchesSearch && matchesStatus && matchesCustomer && matchesSupplier && 
    //          matchesContainer && matchesProduct && matchesStatusFilter && matchesStartDate && 
    //          matchesEndDate && matchesDueStartDate && matchesDueEndDate && matchesMinAmount && 
    //          matchesMaxAmount && matchesMinOutstanding && matchesMaxOutstanding;
    // }); // This line was not in the new_code, so it's removed.

  return (
    <View style={styles.container}>
             <Header 
         title="Sales" 
         rightAction={{
           icon: hasActiveFilters() ? 'filter-check' : 'filter-variant',
           onPress: () => setFilterModalVisible(true)
         }}
       />
              <View style={styles.content}>
          <View style={styles.header}>
            <Title style={styles.headerTitle}>Sales Management</Title>
            <Paragraph style={styles.headerSubtitle}>
              Manage your sales, invoices, and payment tracking
            </Paragraph>
          </View>

                 <Searchbar
           placeholder="Search by customer, invoice, container, or product..."
           onChangeText={setSearchQuery}
           value={searchQuery}
           style={styles.searchbar}
           icon="magnify"
         />

        <View style={styles.filtersContainer}>
          <Chip
            mode={statusFilter === 'all' ? 'flat' : 'outlined'}
            onPress={() => setStatusFilter('all')}
            style={[styles.filterChip, statusFilter === 'all' && styles.filterChipSelected]}
            textStyle={statusFilter === 'all' ? { color: '#FFFFFF' } : undefined}
          >
            All
          </Chip>
          <Chip
            mode={statusFilter === 'paid' ? 'flat' : 'outlined'}
            onPress={() => setStatusFilter('paid')}
            style={[styles.filterChip, statusFilter === 'paid' && styles.filterChipSelected]}
            textStyle={statusFilter === 'paid' ? { color: '#FFFFFF' } : undefined}
          >
            Paid
          </Chip>
          <Chip
            mode={statusFilter === 'unpaid' ? 'flat' : 'outlined'}
            onPress={() => setStatusFilter('unpaid')}
            style={[styles.filterChip, statusFilter === 'unpaid' && styles.filterChipSelected]}
            textStyle={statusFilter === 'unpaid' ? { color: '#FFFFFF' } : undefined}
          >
            Unpaid
          </Chip>
          <Chip
            mode={statusFilter === 'overdue' ? 'flat' : 'outlined'}
            onPress={() => setStatusFilter('overdue')}
            style={[styles.filterChip, statusFilter === 'overdue' && styles.filterChipSelected]}
            textStyle={statusFilter === 'overdue' ? { color: '#FFFFFF' } : undefined}
          >
            Overdue
          </Chip>
        </View>

                 <View style={styles.statsContainer}>
           <Chip icon="currency-usd" style={styles.statChip}>
             {sales.length} {hasActiveFilters() ? 'Filtered' : 'Total'} Sales
           </Chip>
           <Chip icon="receipt" style={styles.statChip}>
             AED {sales.reduce((sum, sale) => sum + sale.amount, 0).toLocaleString()}
           </Chip>
           {hasActiveFilters() && (
             <Chip icon="filter-check" style={[styles.statChip, { backgroundColor: '#10b981' }]}>
               Filters Active
             </Chip>
           )}
         </View>

        <FlatList
          data={sales}
          renderItem={renderSaleItem}
          keyExtractor={(item) => item._id}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          onEndReachedThreshold={0.3}
          onEndReached={loadMore}
          ListFooterComponent={renderFooter}
          ListEmptyComponent={
            <Card style={styles.emptyCard}>
              <Card.Content>
                <Title style={styles.emptyTitle}>No sales found</Title>
                <Paragraph style={styles.emptySubtitle}>Try adjusting filters or create a new sale.</Paragraph>
                <Button mode="contained" onPress={() => navigation.navigate('AddSale')}>
                  Create Sale
                </Button>
              </Card.Content>
            </Card>
          }
        />

                 <FAB
           style={styles.fab}
           icon="plus"
           color="#FFFFFF"
           labelStyle={{ color: '#FFFFFF' }}
           onPress={() => navigation.navigate('AddSale')}
           label="Add Sale"
         />

         {/* Filter Modal */}
         <Portal>
           <Modal
             visible={filterModalVisible}
             onDismiss={() => setFilterModalVisible(false)}
             contentContainerStyle={styles.modalContainer}
           >
             <View style={styles.modalHeader}>
               <Title style={styles.modalTitle}>Filter Sales</Title>
               <IconButton
                 icon="close"
                 size={24}
                 onPress={() => setFilterModalVisible(false)}
               />
             </View>

             <ScrollView style={styles.modalContent}>
               {/* Basic Filters */}
               <Title style={styles.sectionTitle}>Basic Filters</Title>
               
               <TextInput
                 label="Customer"
                 value={filters.customer}
                 onChangeText={(text) => setFilters({ ...filters, customer: text })}
                 mode="outlined"
                 style={styles.filterInput}
               />

               <TextInput
                 label="Supplier"
                 value={filters.supplier}
                 onChangeText={(text) => setFilters({ ...filters, supplier: text })}
                 mode="outlined"
                 style={styles.filterInput}
               />

               <TextInput
                 label="Container Number"
                 value={filters.containerNo}
                 onChangeText={(text) => setFilters({ ...filters, containerNo: text })}
                 mode="outlined"
                 style={styles.filterInput}
               />

               <TextInput
                 label="Product"
                 value={filters.product}
                 onChangeText={(text) => setFilters({ ...filters, product: text })}
                 mode="outlined"
                 style={styles.filterInput}
               />

               <View style={styles.statusFilterContainer}>
                 <Title style={styles.filterLabel}>Status</Title>
                 <View style={styles.statusChipsContainer}>
                   {['', 'unpaid', 'partially_paid', 'paid', 'overdue'].map((status) => (
                     <Chip
                       key={status}
                       mode={filters.status === status ? 'flat' : 'outlined'}
                       onPress={() => setFilters({ ...filters, status })}
                       style={styles.statusFilterChip}
                     >
                       {status === '' ? 'All' : status.replace('_', ' ').toUpperCase()}
                     </Chip>
                   ))}
                 </View>
               </View>

               <Divider style={styles.divider} />

               {/* Date Filters */}
               <Title style={styles.sectionTitle}>Date Filters</Title>
               
               <TextInput
                 label="Invoice Date From (YYYY-MM-DD)"
                 value={filters.startDate}
                 onChangeText={(text) => setFilters({ ...filters, startDate: text })}
                 mode="outlined"
                 style={styles.filterInput}
                 placeholder="2024-01-01"
               />

               <TextInput
                 label="Invoice Date To (YYYY-MM-DD)"
                 value={filters.endDate}
                 onChangeText={(text) => setFilters({ ...filters, endDate: text })}
                 mode="outlined"
                 style={styles.filterInput}
                 placeholder="2024-12-31"
               />

               <TextInput
                 label="Due Date From (YYYY-MM-DD)"
                 value={filters.dueStartDate}
                 onChangeText={(text) => setFilters({ ...filters, dueStartDate: text })}
                 mode="outlined"
                 style={styles.filterInput}
                 placeholder="2024-01-01"
               />

               <TextInput
                 label="Due Date To (YYYY-MM-DD)"
                 value={filters.dueEndDate}
                 onChangeText={(text) => setFilters({ ...filters, dueEndDate: text })}
                 mode="outlined"
                 style={styles.filterInput}
                 placeholder="2024-12-31"
               />

               <Divider style={styles.divider} />

               {/* Amount Filters */}
               <Title style={styles.sectionTitle}>Amount Filters</Title>
               
               <TextInput
                 label="Min Amount (AED)"
                 value={filters.minAmount}
                 onChangeText={(text) => setFilters({ ...filters, minAmount: text })}
                 mode="outlined"
                 keyboardType="numeric"
                 style={styles.filterInput}
               />

               <TextInput
                 label="Max Amount (AED)"
                 value={filters.maxAmount}
                 onChangeText={(text) => setFilters({ ...filters, maxAmount: text })}
                 mode="outlined"
                 keyboardType="numeric"
                 style={styles.filterInput}
               />

               <TextInput
                 label="Min Outstanding (AED)"
                 value={filters.minOutstanding}
                 onChangeText={(text) => setFilters({ ...filters, minOutstanding: text })}
                 mode="outlined"
                 keyboardType="numeric"
                 style={styles.filterInput}
               />

               <TextInput
                 label="Max Outstanding (AED)"
                 value={filters.maxOutstanding}
                 onChangeText={(text) => setFilters({ ...filters, maxOutstanding: text })}
                 mode="outlined"
                 keyboardType="numeric"
                 style={styles.filterInput}
               />
             </ScrollView>

             <View style={styles.modalActions}>
               <Button
                 mode="outlined"
                 onPress={clearFilters}
                 style={styles.modalButton}
               >
                 Clear All
               </Button>
               <Button
                 mode="contained"
                 onPress={applyFilters}
                 style={styles.modalButton}
               >
                 Apply Filters
               </Button>
             </View>
           </Modal>
         </Portal>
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
    borderRadius: 12,
    backgroundColor: colors.card,
  },
  filtersContainer: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  filterChip: {
    marginRight: 8,
  },
  filterChipSelected: {
    backgroundColor: colors.primary,
  },
  filterChipTextSelected: {
    color: '#FFFFFF',
  },
     statsContainer: {
     flexDirection: 'row',
     marginBottom: 16,
     gap: 8,
     flexWrap: 'wrap',
   },
   statChip: {
     flex: 1,
     minWidth: '45%',
     backgroundColor: colors.card,
   },
  listContainer: {
    paddingBottom: 80, // Space for FAB
  },
  saleCard: {
    marginBottom: 16,
    elevation: 2,
    borderRadius: 12,
    backgroundColor: colors.card,
    borderLeftWidth: 4,
    borderColor: colors.border,
  },
  saleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
     customerName: {
     fontSize: 16,
     fontWeight: 'bold',
     color: colors.text,
   },
   statusChip: {
     borderRadius: 12,
   },
   saleDetails: {
     marginBottom: 8,
   },
   invoiceNumber: {
     fontSize: 14,
     fontWeight: '600',
     color: colors.primary,
     marginBottom: 4,
   },
   containerNo: {
     fontSize: 14,
     color: colors.textSecondary,
     marginBottom: 4,
   },
   product: {
     fontSize: 14,
     fontWeight: '500',
     color: colors.text,
     marginBottom: 4,
   },
   description: {
     fontSize: 12,
     color: colors.textSecondary,
     marginBottom: 8,
   },
   amountDetails: {
     marginBottom: 8,
   },
   quantity: {
     fontSize: 12,
     color: colors.textSecondary,
     marginBottom: 2,
   },
   amount: {
     fontSize: 16,
     fontWeight: 'bold',
     color: colors.info,
     marginBottom: 2,
   },
   outstanding: {
     color: colors.error,
     fontWeight: '500',
   },
   saleDates: {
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
     borderRadius: 28,
     backgroundColor: colors.primary,
   },
   // Modal styles
   modalContainer: {
     backgroundColor: colors.card,
     margin: 20,
     borderRadius: 12,
     maxHeight: '90%',
   },
   modalHeader: {
     flexDirection: 'row',
     justifyContent: 'space-between',
     alignItems: 'center',
     padding: 16,
     borderBottomWidth: 1,
     borderBottomColor: colors.border,
   },
   modalTitle: {
     fontSize: 20,
     fontWeight: 'bold',
     color: colors.text,
   },
   modalContent: {
     padding: 16,
     maxHeight: 400,
   },
   sectionTitle: {
     fontSize: 16,
     fontWeight: 'bold',
     marginBottom: 12,
     color: colors.text,
   },
   filterInput: {
     marginBottom: 12,
     backgroundColor: colors.surface,
   },
   statusFilterContainer: {
     marginBottom: 16,
   },
   filterLabel: {
     fontSize: 14,
     fontWeight: 'bold',
     marginBottom: 8,
     color: colors.textSecondary,
   },
   statusChipsContainer: {
     flexDirection: 'row',
     flexWrap: 'wrap',
     gap: 8,
   },
   statusFilterChip: {
     marginBottom: 4,
   },
   divider: {
     marginVertical: 16,
     backgroundColor: colors.border,
   },
   modalActions: {
     flexDirection: 'row',
     justifyContent: 'space-between',
     padding: 16,
     borderTopWidth: 1,
     borderTopColor: colors.border,
     gap: 12,
   },
   modalButton: {
     flex: 1,
   },
   emptyCard: {
     marginTop: 24,
     backgroundColor: colors.card,
   },
   emptyTitle: {
     color: colors.text,
     marginBottom: 4,
   },
   emptySubtitle: {
     color: colors.textSecondary,
     marginBottom: 12,
   },
   footerLoader: {
     paddingVertical: 20,
     alignItems: 'center',
   },
 });

export default SalesScreen;
