import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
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
  
  ActivityIndicator,
  IconButton,
  Menu,
  Modal,
  Portal,
  Dialog,
  TextInput,
  SegmentedButtons,
  Divider,
} from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { showMessage } from 'react-native-flash-message';
import apiService, { Sales } from '../services/api';
import Header from '../components/Header';
import ThemedText from '../components/ThemedText';
import { useTheme } from '../contexts/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PAGE_SIZE = 20;

const SalesScreen = () => {
  const [salesData, setSalesData] = useState<Sales[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [menuVisible, setMenuVisible] = useState(false);
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const emptyFilters = {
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
  };
  const [filtersActive, setFiltersActive] = useState(emptyFilters);
  const [filtersDraft, setFiltersDraft] = useState(emptyFilters);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const navigation = useNavigation<StackNavigationProp<any>>();
  const { colors } = useTheme();
  
  const insets = useSafeAreaInsets();

  useEffect(() => {
    fetchSales(1, true);
  }, []);

  // Debounce search to avoid excessive refetch
  const searchDebounceRef = useRef<any>(null);
  useEffect(() => {
    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    searchDebounceRef.current = setTimeout(() => {
      setHasMore(true);
      fetchSales(1, true);
    }, 300);
    return () => {
      if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery]);

  // Refetch when high-level status or active filters change
  useEffect(() => {
    setHasMore(true);
    fetchSales(1, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, filtersActive]);

  const fetchSales = async (pageToLoad = 1, replace = false) => {
    try {
      if (pageToLoad === 1) setLoading(true);
      const response = await apiService.getSales(pageToLoad, PAGE_SIZE);
      if (response.success) {
        const next = replace ? response.data : [...salesData, ...response.data];
        setSalesData(next);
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
    setFiltersDraft(emptyFilters);
    setFiltersActive(emptyFilters);
    setFilterModalVisible(false);
  };

  const applyFilters = () => {
    setFiltersActive(filtersDraft);
    setFilterModalVisible(false);
  };

  const hasActiveFilters = () => {
    return Object.values(filtersActive).some(value => value !== '');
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
        return colors.onSurfaceVariant;
    }
  };

  const getStatusBackgroundColor = (status: string) => {
    const normalized = (status || '').toLowerCase();
    switch (normalized) {
      case 'paid':
        return colors.surfaceVariant; // Light background for success
      case 'unpaid':
        return colors.surfaceVariant; // Light background for info
      case 'partially_paid':
        return colors.surfaceVariant; // Light background for warning
      case 'overdue':
        return colors.surfaceVariant; // Light background for error
      default:
        return colors.surfaceVariant;
    }
  };

       const styles = createStyles(colors);

  // Client-side visible list based on search and filters
  const visibleSales = useMemo(() => {
    const q = (searchQuery || '').trim().toLowerCase();
    return salesData.filter((sale) => {
      // Search match
      const customerName = String(sale.customer || '').toLowerCase();
      const invoiceNumber = String(sale.invoiceNumber || '').toLowerCase();
      const containerNo = String(sale.containerNo || '').toLowerCase();
      const product = String(sale.product || '').toLowerCase();
      const matchesSearch = !q || customerName.includes(q) || invoiceNumber.includes(q) || containerNo.includes(q) || product.includes(q);

      // Status chip filter
      const matchesStatusChip = statusFilter === 'all' || String(sale.status || '').toLowerCase() === statusFilter;

      // Advanced filters (active only)
      const f = filtersActive;
      const matchesCustomer = !f.customer || customerName.includes(f.customer.toLowerCase());
      const sup = String(sale.supplier || '').toLowerCase();
      const matchesSupplier = !f.supplier || sup.includes(f.supplier.toLowerCase());
      const matchesContainer = !f.containerNo || containerNo.includes(f.containerNo.toLowerCase());
      const matchesProduct = !f.product || product.includes(f.product.toLowerCase());
      const matchesStatus = !f.status || String(sale.status || '').toLowerCase() === f.status.toLowerCase();

      const invDate = sale.invoiceDate ? new Date(sale.invoiceDate) : null;
      const dueDate = sale.dueDate ? new Date(sale.dueDate) : null;
      const startOk = !f.startDate || (invDate && invDate >= new Date(f.startDate));
      const endOk = !f.endDate || (invDate && invDate <= new Date(f.endDate));
      const dueStartOk = !f.dueStartDate || (dueDate && dueDate >= new Date(f.dueStartDate));
      const dueEndOk = !f.dueEndDate || (dueDate && dueDate <= new Date(f.dueEndDate));

      const amt = Number(sale.amount || 0);
      const out = Number(sale.outstandingAmount || 0);
      const minAmtOk = !f.minAmount || amt >= Number(f.minAmount);
      const maxAmtOk = !f.maxAmount || amt <= Number(f.maxAmount);
      const minOutOk = !f.minOutstanding || out >= Number(f.minOutstanding);
      const maxOutOk = !f.maxOutstanding || out <= Number(f.maxOutstanding);

      return (
        matchesSearch &&
        matchesStatusChip &&
        matchesCustomer &&
        matchesSupplier &&
        matchesContainer &&
        matchesProduct &&
        matchesStatus &&
        startOk && endOk && dueStartOk && dueEndOk &&
        minAmtOk && maxAmtOk && minOutOk && maxOutOk
      );
    });
  }, [salesData, searchQuery, statusFilter, filtersActive]);

  const [paymentDialogVisible, setPaymentDialogVisible] = useState(false);
  const [historyDialogVisible, setHistoryDialogVisible] = useState(false);
  const [selectedSale, setSelectedSale] = useState<Sales | null>(null);
  const [salePaymentAmount, setSalePaymentAmount] = useState('');
  const [salePaymentType, setSalePaymentType] = useState<'partial' | 'full'>('partial');
  const [salePaymentNote, setSalePaymentNote] = useState('');
  const [salePaymentHistory, setSalePaymentHistory] = useState<any[]>([]);

  const openAddPayment = (sale: Sales) => {
    setSelectedSale(sale);
    setSalePaymentAmount('');
    setSalePaymentType('partial');
    setSalePaymentNote('');
    setPaymentDialogVisible(true);
  };

  const submitSalePayment = async () => {
    if (!selectedSale || !salePaymentAmount) return;
    const payment = {
      amount: parseFloat(salePaymentAmount),
      payment_date: new Date().toISOString().split('T')[0],
      payment_type: salePaymentType,
      note: salePaymentNote || undefined,
    };
    const resp = await apiService.addSalePayment(selectedSale._id, payment);
    if (resp.success) {
      setPaymentDialogVisible(false);
      fetchSales(1, true);
    }
  };

  const openHistory = async (sale: Sales) => {
    try {
      setSelectedSale(sale);
      const resp = await apiService.getSalePaymentHistory(sale._id);
      console.log('Sale payments resp', resp);
      if (!resp.success) {
        showMessage({ message: 'Error', description: 'Failed to fetch payment history', type: 'danger' });
        return;
      }
      const rawContainer: any = resp;
      const raw = rawContainer?.data ?? rawContainer?.payments ?? rawContainer;
      let items = Array.isArray(raw) ? raw : (raw?.payments || raw?.paymentHistory || []);
      if (!items || items.length === 0) {
        const saleResp = await apiService.getSaleById(sale._id);
        console.log('Sale by id resp', saleResp);
        if (saleResp.success) {
          const sdata: any = saleResp.data;
          const saleObj = sdata?.sale || sdata;
          items = saleObj?.payments || saleObj?.paymentHistory || saleObj?.payment_history || [];
        }
      }
      if (!items || items.length === 0) {
        console.log('No payment items parsed for sale', sale._id);
        showMessage({ message: 'Info', description: 'No payment history available for this sale', type: 'info' });
      }
      setSalePaymentHistory(items || []);
      setHistoryDialogVisible(true);
    } catch (e: any) {
      console.log('History fetch error', e);
      showMessage({ message: 'Error', description: 'Unable to load payment history', type: 'danger' });
    }
  };

  const renderSaleItem = ({ item }: { item: Sales }) => (
     <TouchableOpacity
       onPress={() => navigation.navigate('SaleDetails', { saleId: item._id })}
     >
       <Card style={[styles.saleCard, { backgroundColor: colors.surface, borderColor: colors.outline, borderLeftColor: getStatusColor(item.status) }]}>
         <Card.Content>
          <View style={styles.saleHeader}>
            <Title style={styles.customerName} numberOfLines={1}>{item.customer}</Title>
            <View style={styles.headerActions}>
              <IconButton
                icon="chevron-right"
                size={20}
                onPress={() => navigation.navigate('SaleDetails', { saleId: item._id })}
              />
            </View>
          </View>


          <View style={styles.metaGrid}>
            <View style={styles.metaCol}>
              {/* <ThemedText style={styles.metaLabel}>Inv</ThemedText> */}
              <ThemedText style={styles.metaValue} numberOfLines={1}>{item.invoiceNumber}</ThemedText>
            </View>
            <View style={styles.metaCol}>
              {/* <ThemedText style={styles.metaLabel}>Cont</ThemedText> */}
              <ThemedText style={styles.metaValue} numberOfLines={1}>{item.containerNo}</ThemedText>
            </View>
          </View>

          <View style={styles.saleDetails}>
            <ThemedText style={styles.product} numberOfLines={1}>
              {item.product} · {item.marka}
            </ThemedText>
            <ThemedText style={styles.description} numberOfLines={2}>
              {item.description}
            </ThemedText>
          </View>

          <View style={styles.amountDetails}>
            <ThemedText style={styles.quantity}>
              Qty {item.quantity} × AED {item.rate?.toLocaleString()}
            </ThemedText>
            {/* Amount + Status between qty and outstanding */}
            <View style={styles.amountStatusRow}>
              <Title style={styles.amount}>AED {item.amount?.toLocaleString()}</Title>
              <Chip
                mode="outlined"
                style={[
                  styles.statusPill, 
                  { 
                    borderColor: getStatusColor(item.status),
                    backgroundColor: getStatusBackgroundColor(item.status)
                  }
                ]}
                textStyle={[
                  styles.statusPillText, 
                  { color: getStatusColor(item.status) }
                ]}
              >
                {item.status.toUpperCase()}
              </Chip>
            </View>
            <ThemedText style={styles.outstanding}>
              Outstanding: AED {item.outstandingAmount?.toLocaleString()}
            </ThemedText>
          </View>

          <View style={styles.saleDates}>
             <ThemedText style={styles.date}>
               Invoice: {new Date(item.invoiceDate).toLocaleDateString()}
             </ThemedText>
             <ThemedText style={styles.date}>
               Due: {new Date(item.dueDate).toLocaleDateString()}
             </ThemedText>
           </View>

          <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 8, marginTop: 8 }}>
            {item.status !== 'paid' && (
              <Button mode="contained" onPress={() => openAddPayment(item)} icon="cash-plus">
                Add Payment
              </Button>
            )}
            <Button mode="outlined" onPress={() => openHistory(item)} icon="history">
              History
            </Button>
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
    <View style={[styles.container, { backgroundColor: colors.background }]}>
             <Header 
         title="Sales" 
         rightAction={{
           icon: hasActiveFilters() ? 'filter-check' : 'filter-variant',
           onPress: () => setFilterModalVisible(true)
         }}
       />
              <View style={styles.content}>
          <View style={styles.header}>
            <Title style={[styles.headerTitle, { color: colors.onSurface }]}>Sales Management</Title>
            <ThemedText style={[styles.headerSubtitle, { color: colors.onSurfaceVariant }]}>
              Manage your sales, invoices, and payment tracking
            </ThemedText>
          </View>

          <Searchbar
           placeholder="Search by customer, invoice, container, or product..."
           onChangeText={setSearchQuery}
           value={searchQuery}
           style={[styles.searchbar, { backgroundColor: colors.surface }]}
           icon="magnify"
           placeholderTextColor={colors.onSurfaceVariant}
           inputStyle={{ color: colors.onSurface }}
           iconColor={colors.primary}
         />

        <View style={styles.filtersContainer}>
          <Chip
            mode={statusFilter === 'all' ? 'flat' : 'outlined'}
            onPress={() => setStatusFilter('all')}
            style={[
              styles.filterChip,
              statusFilter === 'all'
                ? { backgroundColor: colors.primary }
                : { backgroundColor: colors.surface, borderColor: colors.primary, borderWidth: 1 }
            ]}
            textStyle={[
              statusFilter === 'all'
                ? { color: colors.onPrimary }
                : { color: colors.primary }
            ]}
            selected={statusFilter === 'all'}
          >
            All
          </Chip>
          <Chip
            mode={statusFilter === 'paid' ? 'flat' : 'outlined'}
            onPress={() => setStatusFilter('paid')}
            style={[
              styles.filterChip,
              statusFilter === 'paid'
                ? { backgroundColor: colors.primary }
                : { backgroundColor: colors.surface, borderColor: colors.primary, borderWidth: 1 }
            ]}
            textStyle={[
              statusFilter === 'paid'
                ? { color: colors.onPrimary }
                : { color: colors.primary }
            ]}
            selected={statusFilter === 'paid'}
          >
            Paid
          </Chip>
          <Chip
            mode={statusFilter === 'unpaid' ? 'flat' : 'outlined'}
            onPress={() => setStatusFilter('unpaid')}
            style={[
              styles.filterChip,
              statusFilter === 'unpaid'
                ? { backgroundColor: colors.primary }
                : { backgroundColor: colors.surface, borderColor: colors.primary, borderWidth: 1 }
            ]}
            textStyle={[
              statusFilter === 'unpaid'
                ? { color: colors.onPrimary }
                : { color: colors.primary }
            ]}
            selected={statusFilter === 'unpaid'}
          >
            Unpaid
          </Chip>
          <Chip
            mode={statusFilter === 'overdue' ? 'flat' : 'outlined'}
            onPress={() => setStatusFilter('overdue')}
            style={[
              styles.filterChip,
              statusFilter === 'overdue'
                ? { backgroundColor: colors.primary }
                : { backgroundColor: colors.surface, borderColor: colors.primary, borderWidth: 1 }
            ]}
            textStyle={[
              statusFilter === 'overdue'
                ? { color: colors.onPrimary }
                : { color: colors.primary }
            ]}
            selected={statusFilter === 'overdue'}
          >
            Overdue
          </Chip>
        </View>

                 <View style={styles.statsContainer}>
           <Chip icon="currency-usd" style={[styles.statChip, { backgroundColor: colors.surface }]} textStyle={[styles.statChipText, { color: colors.onSurface }]}>
             {salesData.length} {hasActiveFilters() ? 'Filtered' : 'Total'} Sales
           </Chip>
           <Chip icon="receipt" style={[styles.statChip, { backgroundColor: colors.surface }]} textStyle={[styles.statChipText, { color: colors.onSurface }]}>
             AED {salesData.reduce((sum, sale) => sum + sale.amount, 0).toLocaleString()}
           </Chip>
           {hasActiveFilters() && (
             <Chip icon="filter-check" style={[styles.statChip, { backgroundColor: colors.success }]} textStyle={{ color: colors.onPrimary }}>
               Filters Active
             </Chip>
           )}
         </View>

        <FlatList
          data={visibleSales}
          renderItem={renderSaleItem}
          keyExtractor={(item, index) => (item?._id ? `${item._id}-${index}` : String(index))}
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

        {/* Add Sale Payment Dialog (modern) */}
        <Portal>
          <Dialog visible={paymentDialogVisible} onDismiss={() => setPaymentDialogVisible(false)} style={[styles.dialog, { backgroundColor: colors.surface }]}>
            <Dialog.Title style={[styles.dialogTitle, { color: colors.onSurface, backgroundColor: colors.surface }]}>Add Payment</Dialog.Title>
            <Dialog.Content>
              <View style={styles.dialogSection}>
                <TextInput
                  label="Amount (AED)"
                  value={salePaymentAmount}
                  onChangeText={setSalePaymentAmount}
                  keyboardType="numeric"
                  mode="outlined"
                  style={[styles.dialogInput, { backgroundColor: colors.surface }]}
                  textColor={colors.onSurface}
                  outlineColor={colors.outline}
                  activeOutlineColor={colors.primary}
                  placeholder="Enter amount"
                  placeholderTextColor={colors.onSurfaceVariant}
                />
                <SegmentedButtons
                  value={salePaymentType}
                  onValueChange={(v: string) => setSalePaymentType(v as 'partial' | 'full')}
                  buttons={[{ value: 'partial', label: 'Partial' }, { value: 'full', label: 'Full' }]}
                  style={styles.dialogSegmented}
                  theme={{
                    colors: {
                      secondaryContainer: colors.primary,
                      onSecondaryContainer: colors.onPrimary,
                      outline: colors.primary,
                      onSurface: colors.onSurface,
                    }
                  }}
                />
                <TextInput
                  label="Note (optional)"
                  value={salePaymentNote}
                  onChangeText={setSalePaymentNote}
                  mode="outlined"
                  style={[styles.dialogInput, { backgroundColor: colors.surface }]}
                  textColor={colors.onSurface}
                  outlineColor={colors.outline}
                  activeOutlineColor={colors.primary}
                  placeholder="Add a short note"
                  placeholderTextColor={colors.onSurfaceVariant}
                />
              </View>
            </Dialog.Content>
            <Dialog.Actions>
              <Button mode="text" onPress={() => setPaymentDialogVisible(false)}>Cancel</Button>
              <Button mode="contained" onPress={submitSalePayment}>Add Payment</Button>
            </Dialog.Actions>
          </Dialog>
        </Portal>

        {/* Sale Payment History Dialog (modern) */}
        <Portal>
          <Dialog visible={historyDialogVisible} onDismiss={() => setHistoryDialogVisible(false)} style={styles.dialog}>
            <Dialog.Title style={styles.dialogTitle}>Payment History</Dialog.Title>
            <Dialog.Content>
              <ScrollView style={styles.historyScroll}>
                {salePaymentHistory.length === 0 ? (
                  <ThemedText style={styles.emptyHistoryText}>No payment history available</ThemedText>
                ) : (
                  salePaymentHistory.map((p, idx) => (
                    <Card key={idx} style={styles.historyCard}>
                      <Card.Content>
                        <View style={styles.historyRow}>
                          <Title style={styles.historyAmount}>AED {Number(p.amount).toLocaleString()}</Title>
                          <Chip style={styles.historyChip} textStyle={styles.historyChipText}>
                            {String(p.paymentType || p.payment_type || '').toUpperCase()}
                          </Chip>
                        </View>
                        <ThemedText style={styles.historyDate}>{new Date(p.paymentDate || p.payment_date).toLocaleDateString()}</ThemedText>
                        {p.notes ? (
                          <ThemedText style={styles.historyNote}>{p.notes}</ThemedText>
                        ) : null}
                      </Card.Content>
                    </Card>
                  ))
                )}
              </ScrollView>
            </Dialog.Content>
            <Dialog.Actions>
              <Button 
                mode="contained-tonal" 
                onPress={() => setHistoryDialogVisible(false)}
                style={styles.closeButton}
                textColor={colors.onPrimary}
              >
                Close
              </Button>
            </Dialog.Actions>
          </Dialog>
        </Portal>
        <FAB
          style={[styles.fab, { bottom: Math.max(insets.bottom + 16, 16) }]}
           icon="plus"
           color="#FFFFFF"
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
               <View style={styles.modalTitleContainer}>
                 <IconButton
                   icon="filter-variant"
                   size={20}
                   iconColor={colors.primary}
                 />
                 <Title style={styles.modalTitle}>Filter Sales</Title>
               </View>
               <IconButton
                 icon="close"
                 size={24}
                 onPress={() => setFilterModalVisible(false)}
                 iconColor={colors.onSurfaceVariant}
               />
             </View>

             <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
               {/* Basic Filters */}
               <View style={styles.sectionHeader}>
                 <IconButton icon="tune" size={16} iconColor={colors.primary} />
                 <Title style={styles.sectionTitle}>Basic Filters</Title>
               </View>
               
               <TextInput
                 label="Customer"
                value={filtersDraft.customer}
                onChangeText={(text) => setFiltersDraft({ ...filtersDraft, customer: text })}
                 mode="outlined"
                 style={styles.filterInput}
               />

               <TextInput
                 label="Supplier"
                value={filtersDraft.supplier}
                onChangeText={(text) => setFiltersDraft({ ...filtersDraft, supplier: text })}
                 mode="outlined"
                 style={styles.filterInput}
               />

               <TextInput
                 label="Container Number"
                value={filtersDraft.containerNo}
                onChangeText={(text) => setFiltersDraft({ ...filtersDraft, containerNo: text })}
                 mode="outlined"
                 style={styles.filterInput}
               />

               <TextInput
                 label="Product"
                value={filtersDraft.product}
                onChangeText={(text) => setFiltersDraft({ ...filtersDraft, product: text })}
                 mode="outlined"
                 style={styles.filterInput}
               />

               <View style={styles.statusFilterContainer}>
                 <Title style={styles.filterLabel}>Status</Title>
                 <View style={styles.statusChipsContainer}>
                   {['', 'unpaid', 'partially_paid', 'paid', 'overdue'].map((status) => (
                     <Chip
                       key={status}
                      mode={filtersDraft.status === status ? 'flat' : 'outlined'}
                      onPress={() => setFiltersDraft({ ...filtersDraft, status })}
                       style={styles.statusFilterChip}
                     >
                       {status === '' ? 'All' : status.replace('_', ' ').toUpperCase()}
                     </Chip>
                   ))}
                 </View>
               </View>

               <Divider style={styles.divider} />

               {/* Date Filters */}
               <View style={styles.sectionHeader}>
                 <IconButton icon="calendar-range" size={16} iconColor={colors.primary} />
                 <Title style={styles.sectionTitle}>Date Filters</Title>
               </View>
               
               <TextInput
                 label="Invoice Date From (YYYY-MM-DD)"
                value={filtersDraft.startDate}
                onChangeText={(text) => setFiltersDraft({ ...filtersDraft, startDate: text })}
                 mode="outlined"
                 style={styles.filterInput}
                 placeholder="2024-01-01"
               />

               <TextInput
                 label="Invoice Date To (YYYY-MM-DD)"
                value={filtersDraft.endDate}
                onChangeText={(text) => setFiltersDraft({ ...filtersDraft, endDate: text })}
                 mode="outlined"
                 style={styles.filterInput}
                 placeholder="2024-12-31"
               />

               <TextInput
                 label="Due Date From (YYYY-MM-DD)"
                value={filtersDraft.dueStartDate}
                onChangeText={(text) => setFiltersDraft({ ...filtersDraft, dueStartDate: text })}
                 mode="outlined"
                 style={styles.filterInput}
                 placeholder="2024-01-01"
               />

               <TextInput
                 label="Due Date To (YYYY-MM-DD)"
                value={filtersDraft.dueEndDate}
                onChangeText={(text) => setFiltersDraft({ ...filtersDraft, dueEndDate: text })}
                 mode="outlined"
                 style={styles.filterInput}
                 placeholder="2024-12-31"
               />

               <Divider style={styles.divider} />

               {/* Amount Filters */}
               <View style={styles.sectionHeader}>
                 <IconButton icon="currency-usd" size={16} iconColor={colors.primary} />
                 <Title style={styles.sectionTitle}>Amount Filters</Title>
               </View>
               
               <TextInput
                 label="Min Amount (AED)"
                value={filtersDraft.minAmount}
                onChangeText={(text) => setFiltersDraft({ ...filtersDraft, minAmount: text })}
                 mode="outlined"
                 keyboardType="numeric"
                 style={styles.filterInput}
               />

               <TextInput
                 label="Max Amount (AED)"
                value={filtersDraft.maxAmount}
                onChangeText={(text) => setFiltersDraft({ ...filtersDraft, maxAmount: text })}
                 mode="outlined"
                 keyboardType="numeric"
                 style={styles.filterInput}
               />

               <TextInput
                 label="Min Outstanding (AED)"
                value={filtersDraft.minOutstanding}
                onChangeText={(text) => setFiltersDraft({ ...filtersDraft, minOutstanding: text })}
                 mode="outlined"
                 keyboardType="numeric"
                 style={styles.filterInput}
               />

               <TextInput
                 label="Max Outstanding (AED)"
                value={filtersDraft.maxOutstanding}
                onChangeText={(text) => setFiltersDraft({ ...filtersDraft, maxOutstanding: text })}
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
                 icon="close-circle-outline"
                 labelStyle={styles.modalButtonLabel}
               >
                 Clear All
               </Button>
               <Button
                 mode="contained"
                 onPress={applyFilters}
                 style={styles.modalButton}
                 icon="check-circle"
                 labelStyle={styles.modalButtonLabel}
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
  },
  content: {
    flex: 1,
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
  },
  searchbar: {
    marginBottom: 16,
    elevation: 2,
    borderRadius: 12,
  },
  filtersContainer: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  filterChip: {
    marginRight: 8,
  },
  filterChipSelected: {
    // backgroundColor will be set dynamically
  },
  filterChipUnselected: {
    // backgroundColor and borderColor will be set dynamically
  },
  filterChipTextSelected: {
    // color will be set dynamically
  },
  filterChipTextUnselected: {
    // color will be set dynamically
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
   },
   statChipText: {
     // color will be set dynamically
   },
  listContainer: {
    paddingBottom: 80, // Space for FAB
  },
  saleCard: {
    marginBottom: 16,
    elevation: 2,
    borderRadius: 12,
    borderLeftWidth: 4,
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
  amountStatusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statusPill: {
    alignSelf: 'center',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginHorizontal: 4,
  },
  statusPillText: {
    fontSize: 10,
    fontWeight: '700',
  },
  metaGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
    gap: 12,
  },
  metaCol: {
    flex: 1,
  },
  metaLabel: {
    fontSize: 10,
  },
  metaValue: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.onSurface,
  },
     customerName: {
     fontSize: 16,
     fontWeight: 'bold',
    color: colors.onSurface,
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
     marginBottom: 4,
   },
   containerNo: {
     fontSize: 14,
     marginBottom: 4,
   },
   product: {
     fontSize: 14,
     fontWeight: '500',
     color: colors.onSurface,
     marginBottom: 4,
   },
   description: {
     fontSize: 12,
     color: colors.onSurfaceVariant,
     marginBottom: 8,
   },
   amountDetails: {
     marginBottom: 8,
   },
   quantity: {
     fontSize: 12,
     color: colors.onSurfaceVariant,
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
     color: colors.onSurfaceVariant,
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
     backgroundColor: colors.surface,
     margin: 20,
     borderRadius: 20,
     maxHeight: '90%',
     elevation: 8,
     shadowColor: colors.onSurface,
     shadowOffset: { width: 0, height: 4 },
     shadowOpacity: 0.25,
     shadowRadius: 8,
   },
  dialog: {
    borderRadius: 16,
  },
  dialogTitle: {
    borderBottomWidth: 1,
  },
  dialogSection: {
    gap: 12,
  },
  dialogInput: {
    // backgroundColor will be set dynamically
  },
  dialogSegmented: {
    marginVertical: 4,
  },
  historyScroll: {
    maxHeight: 300,
  },
  historyCard: {
    marginBottom: 8,
    backgroundColor: colors.surface,
    elevation: 2,
    shadowColor: colors.onSurface,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  historyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  historyAmount: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primary,
  },
  historyChip: {
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 12,
    backgroundColor: colors.surfaceVariant,
  },
  historyChipText: {
    fontSize: 11,
    lineHeight: 13,
    fontWeight: '700',
    color: colors.onSurface,
  },
  historyDate: {
    marginTop: 6,
    color: colors.onSurfaceVariant,
  },
  historyNote: {
    marginTop: 6,
    color: colors.onSurfaceVariant,
  },
  emptyHistoryText: {
    color: colors.onSurfaceVariant,
    textAlign: 'center',
    marginTop: 20,
    fontStyle: 'italic',
  },
  closeButton: {
    backgroundColor: colors.primary,
  },
   modalHeader: {
     flexDirection: 'row',
     justifyContent: 'space-between',
     alignItems: 'center',
     padding: 20,
     borderBottomWidth: 1,
     borderBottomColor: colors.outline,
     backgroundColor: colors.surface,
   },
   modalTitleContainer: {
     flexDirection: 'row',
     alignItems: 'center',
     gap: 8,
   },
   modalTitle: {
     fontSize: 20,
     fontWeight: 'bold',
     color: colors.onSurface,
   },
   modalContent: {
     padding: 20,
     maxHeight: 400,
   },
   sectionHeader: {
     flexDirection: 'row',
     alignItems: 'center',
     gap: 8,
     marginBottom: 16,
     marginTop: 8,
   },
   sectionTitle: {
     fontSize: 16,
     fontWeight: '600',
     color: colors.onSurface,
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
     color: colors.onSurfaceVariant,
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
     backgroundColor: colors.outline,
   },
   modalActions: {
     flexDirection: 'row',
     justifyContent: 'space-between',
     padding: 20,
     borderTopWidth: 1,
     borderTopColor: colors.outline,
     backgroundColor: colors.surface,
     gap: 12,
   },
   modalButton: {
     flex: 1,
     borderRadius: 12,
     elevation: 2,
   },
   modalButtonLabel: {
     fontSize: 14,
     fontWeight: '600',
   },
   emptyCard: {
     marginTop: 24,
     backgroundColor: colors.surface,
   },
   emptyTitle: {
     color: colors.onSurface,
     marginBottom: 4,
   },
   emptySubtitle: {
     color: colors.onSurfaceVariant,
     marginBottom: 12,
   },
   footerLoader: {
     paddingVertical: 20,
     alignItems: 'center',
   },
 });

export default SalesScreen;
