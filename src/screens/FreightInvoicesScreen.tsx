import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Alert,
} from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  Button,
  FAB,
  Searchbar,
  Chip,
  Divider,
  List,
  IconButton,
  Menu,
  Dialog,
  Portal,
  TextInput,
  SegmentedButtons,
  
  DataTable,
} from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import apiService, { FreightInvoice, FreightPayment } from '../services/api';
import Header from '../components/Header';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
const FreightInvoicesScreen = ({ navigation }: any) => {
  const insets = useSafeAreaInsets();
  const [invoices, setInvoices] = useState<FreightInvoice[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'unpaid' | 'partially_paid' | 'paid' | 'overdue'>('all');
  const [filterAgent, setFilterAgent] = useState('');
  const [dateFrom, setDateFrom] = useState<Date | null>(null);
  const [dateTo, setDateTo] = useState<Date | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [showHistoryDialog, setShowHistoryDialog] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState<'from' | 'to' | 'payment' | null>(null);
  const [selectedInvoice, setSelectedInvoice] = useState<FreightInvoice | null>(null);
  const [paymentHistory, setPaymentHistory] = useState<FreightPayment[]>([]);
  const [menuVisible, setMenuVisible] = useState<string | null>(null);

  const { user } = useAuth();
  const { colors } = useTheme();

  // Form state
  const [formData, setFormData] = useState({
    invoice_number: '',
    description: '',
    container_number: '',
    amount_aed: '',
    conversion_rate: '',
  });

  const [paymentData, setPaymentData] = useState({
    amount: '',
    payment_type: 'partial' as 'partial' | 'full',
    note: '',
  });

  const loadInvoices = async () => {
    try {
      setLoading(true);
      const filters: any = {};
      
      if (searchQuery) filters.search = searchQuery;
      if (filterStatus !== 'all') filters.status = filterStatus;
      if (filterAgent) filters.agent = filterAgent;
      if (dateFrom) filters.dateFrom = dateFrom.toISOString().split('T')[0];
      if (dateTo) filters.dateTo = dateTo.toISOString().split('T')[0];

      const response = await apiService.getFreightInvoices(filters);
      if (response.success) {
        setInvoices(response.data);
      }
    } catch (error) {
      console.error('Error loading freight invoices:', error);
      Alert.alert('Error', 'Failed to load freight invoices');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInvoices();
  }, [searchQuery, filterStatus, filterAgent, dateFrom, dateTo]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadInvoices();
    setRefreshing(false);
  };

  const handleAddInvoice = async () => {
    try {
      if (!formData.invoice_number || !formData.amount_aed || !formData.conversion_rate) {
        Alert.alert('Error', 'Please fill in all required fields');
        return;
      }

      const invoiceData = {
        invoice_number: formData.invoice_number,
        description: formData.description || undefined,
        container_number: formData.container_number || undefined,
        amount_aed: parseFloat(formData.amount_aed),
        conversion_rate: parseFloat(formData.conversion_rate),
        invoice_date: new Date().toISOString().split('T')[0],
        due_date: new Date().toISOString().split('T')[0],
      };

      const response = await apiService.createFreightInvoice(invoiceData);
      if (response.success) {
        setShowAddDialog(false);
        resetForm();
        loadInvoices();
        Alert.alert('Success', 'Freight invoice created successfully');
      }
    } catch (error) {
      console.error('Error creating freight invoice:', error);
      Alert.alert('Error', 'Failed to create freight invoice');
    }
  };

  const handleAddPayment = async () => {
    try {
      if (!selectedInvoice || !paymentData.amount) {
        Alert.alert('Error', 'Please fill in all required fields');
        return;
      }

      const payment = {
        amount: parseFloat(paymentData.amount),
        payment_date: new Date().toISOString().split('T')[0],
        payment_type: paymentData.payment_type,
        note: paymentData.note || undefined,
      };

      const response = await apiService.addFreightPayment(selectedInvoice._id, payment);
      if (response.success) {
        setShowPaymentDialog(false);
        resetPaymentForm();
        loadInvoices();
        Alert.alert('Success', 'Payment added successfully');
      }
    } catch (error: any) {
      const backendMsg = error?.response?.data?.error || error?.response?.data?.message;
      console.error('Error adding payment:', {
        err: error?.message,
        status: error?.response?.status,
        data: error?.response?.data,
        invoiceIdTried: selectedInvoice?._id,
      });
      Alert.alert('Error', backendMsg ? `Failed to add payment: ${backendMsg}` : 'Failed to add payment');
    }
  };

  const handleViewHistory = async (invoice: FreightInvoice) => {
    try {
      setSelectedInvoice(invoice);
      const response = await apiService.getFreightPaymentHistory(invoice._id);
      if (response.success) {
        setPaymentHistory(response.data || []);
        setShowHistoryDialog(true);
      }
    } catch (error) {
      console.error('Error loading payment history:', error);
      Alert.alert('Error', 'Failed to load payment history');
    }
  };

  const handleDeleteInvoice = async (id: string) => {
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to delete this invoice?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await apiService.deleteFreightInvoice(id);
              if (response.success) {
                loadInvoices();
                Alert.alert('Success', 'Invoice deleted successfully');
              }
            } catch (error) {
              console.error('Error deleting invoice:', error);
              Alert.alert('Error', 'Failed to delete invoice');
            }
          },
        },
      ]
    );
  };

  const resetForm = () => {
    setFormData({
      invoice_number: '',
      description: '',
      container_number: '',
      amount_aed: '',
      conversion_rate: '',
    });
  };

  const resetPaymentForm = () => {
    setPaymentData({
      amount: '',
      payment_type: 'partial',
      note: '',
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatAmount = (amount: number) => {
    return `AED ${amount.toLocaleString()}`;
  };

  const formatAED = (amount: number) => {
    return `AED ${amount.toLocaleString()}`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return colors.success;
      case 'partially_paid': return colors.warning;
      case 'unpaid': return colors.info;
      case 'overdue': return colors.error;
      default: return colors.onSurfaceVariant;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid': return 'check-circle';
      case 'partially_paid': return 'clock';
      case 'unpaid': return 'alert-circle';
      case 'overdue': return 'alert';
      default: return 'help-circle';
    }
  };

  const renderInvoice = (invoice: FreightInvoice) => (
    <Card key={invoice._id} style={[styles.invoiceCard, { backgroundColor: colors.surface }]}>
      <Card.Content>
        <View style={styles.invoiceHeader}>
          <View style={styles.invoiceInfo}>
            <Title style={[styles.invoiceNumber, { color: colors.onSurface }]}>{invoice.invoice_number}</Title>
            <Paragraph style={[styles.invoiceAgent, { color: colors.onSurfaceVariant }]}>
              {invoice.container_number || invoice.description || '-'}
            </Paragraph>
            <Paragraph style={[styles.invoiceDate, { color: colors.onSurfaceVariant }]}>{formatDate(invoice.invoice_date)}</Paragraph>
          </View>
          <View style={styles.invoiceAmount}>
            <Chip
              icon={getStatusIcon(invoice.status)}
              textStyle={{ color: 'white' }}
              style={[
                styles.statusChip,
                { backgroundColor: getStatusColor(invoice.status) }
              ]}
            >
              {invoice.status.replace('_', ' ').toUpperCase()}
            </Chip>
            <Title style={[styles.amountText, { color: colors.onSurface }]}>
              {formatAmount(invoice.amount_aed)}
            </Title>
            <Paragraph style={[styles.aedAmount, { color: colors.onSurfaceVariant }]}>
              {invoice.amount_pkr
                ? `PKR ${invoice.amount_pkr.toLocaleString()}`
                : invoice.conversion_rate
                  ? `PKR ${Math.round(invoice.amount_aed * invoice.conversion_rate).toLocaleString()}`
                  : ''}
            </Paragraph>
          </View>
        </View>
        
        {invoice.note && (
          <Paragraph style={[styles.noteText, { color: colors.onSurfaceVariant }]}>{invoice.note}</Paragraph>
        )}

        <View style={styles.invoiceActions}>
          <Button
            mode="outlined"
            onPress={() => handleViewHistory(invoice)}
            icon="history"
            style={styles.actionButton}
          >
            History
          </Button>
          
          {invoice.status !== 'paid' && (
            <Button
              mode="contained"
              onPress={() => {
                setSelectedInvoice(invoice);
                setShowPaymentDialog(true);
              }}
              icon="cash-plus"
              style={styles.actionButton}
            >
              Add Payment
            </Button>
          )}
          
          <IconButton
            icon="dots-vertical"
            size={20}
            onPress={() => setMenuVisible(invoice._id)}
          />
          <Menu
            visible={menuVisible === invoice._id}
            onDismiss={() => setMenuVisible(null)}
            anchor={{ x: 0, y: 0 }}
          >
            <Menu.Item
              onPress={() => {
                setMenuVisible(null);
                // Navigate to edit screen
              }}
              title="Edit"
              leadingIcon="pencil"
            />
            <Menu.Item
              onPress={() => {
                setMenuVisible(null);
                handleDeleteInvoice(invoice._id);
              }}
              title="Delete"
              leadingIcon="delete"
            />
          </Menu>
        </View>
      </Card.Content>
    </Card>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingBottom: Math.max(insets.bottom, 16) }]}>
      <Header title="Freight Invoices" />
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <Card style={[styles.headerCard, { backgroundColor: colors.surface }]}>
          <Card.Content>
            <Title style={[styles.headerTitle, { color: colors.primary }]}>
              Freight Invoices
            </Title>
            <Paragraph style={[styles.headerSubtitle, { color: colors.onSurfaceVariant }]}>
              Manage Pakistan freight expenses
            </Paragraph>
          </Card.Content>
        </Card>

        {/* Search and Filters */}
        <Card style={[styles.filterCard, { backgroundColor: colors.surface }]}>
          <Card.Content>
            <View style={styles.searchRow}>
              <Searchbar
                placeholder="Search invoices..."
                onChangeText={setSearchQuery}
                value={searchQuery}
                style={[styles.searchbar, { flex: 1, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.outline }]}
                placeholderTextColor={colors.onSurfaceVariant}
                inputStyle={{ color: colors.onSurface }}
                iconColor={colors.primary}
              />
              <Button
                mode="outlined"
                onPress={() => setShowFilters(!showFilters)}
                icon={showFilters ? 'chevron-up' : 'tune'}
                compact
                style={styles.filterToggleBtn}
              >
                Filters
              </Button>
            </View>
            
              <View style={styles.filterRow}>
              <SegmentedButtons
                value={filterStatus}
                onValueChange={setFilterStatus}
                buttons={[
                  { value: 'all', label: 'All' },
                  { value: 'unpaid', label: 'Unpaid' },
                  { value: 'partially_paid', label: 'Partial' },
                  { value: 'paid', label: 'Paid' },
                ]}
                style={styles.segmentedButtons}
                theme={{ colors: { onSurface: colors.primary, secondaryContainer: colors.primary, onSecondaryContainer: 'white' } }}
              />
            </View>

            {showFilters && (
              <View style={styles.filtersContainer}>
                <TextInput
                  label="Agent"
                  value={filterAgent}
                  onChangeText={setFilterAgent}
                  style={[styles.filterInput, { backgroundColor: colors.surface }]}
                  textColor={colors.onSurface}
                  outlineColor={colors.outline}
                  activeOutlineColor={colors.primary}
                  placeholderTextColor={colors.onSurfaceVariant}
                  mode="outlined"
                />
                
                <View style={styles.dateRow}>
                  <Button
                    mode="outlined"
                    onPress={() => setShowDatePicker('from')}
                    icon="calendar"
                    style={styles.dateButton}
                    compact
                  >
                    {dateFrom ? formatDate(dateFrom.toISOString()) : 'From Date'}
                  </Button>
                  
                  <Button
                    mode="outlined"
                    onPress={() => setShowDatePicker('to')}
                    icon="calendar"
                    style={styles.dateButton}
                    compact
                  >
                    {dateTo ? formatDate(dateTo.toISOString()) : 'To Date'}
                  </Button>
                </View>

                <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 8 }}>
                  {(dateFrom || dateTo || filterAgent) && (
                    <Button
                      mode="text"
                      onPress={() => {
                        setDateFrom(null);
                        setDateTo(null);
                        setFilterAgent('');
                      }}
                      icon="close"
                      compact
                    >
                      Clear
                    </Button>
                  )}
                  <Button mode="contained" onPress={() => setShowFilters(false)} icon="check" compact>
                    Apply
                  </Button>
                </View>
              </View>
            )}
          </Card.Content>
        </Card>

        {/* Invoices List */}
        <View style={styles.invoicesContainer}>
          {loading ? (
            <Card style={[styles.loadingCard, { backgroundColor: colors.surface }]}>
              <Card.Content>
                <Paragraph>Loading invoices...</Paragraph>
              </Card.Content>
            </Card>
          ) : invoices.length === 0 ? (
            <Card style={[styles.emptyCard, { backgroundColor: colors.surface }]}>
              <Card.Content style={styles.emptyContent}>
                <MaterialCommunityIcons
                  name="truck-delivery-outline"
                  size={64}
                  color={colors.onSurfaceVariant}
                />
                <Title style={[styles.emptyTitle, { color: colors.onSurface }]}>
                  No Invoices Found
                </Title>
                <Paragraph style={[styles.emptySubtitle, { color: colors.onSurfaceVariant }]}>
                  {searchQuery || filterStatus !== 'all' || filterAgent || dateFrom || dateTo
                    ? 'Try adjusting your filters'
                    : 'Add your first freight invoice to get started'}
                </Paragraph>
              </Card.Content>
            </Card>
          ) : (
            invoices.map(renderInvoice)
          )}
        </View>
      </ScrollView>

      {/* FAB */}
      <FAB
        icon="plus"
        style={[styles.fab, { backgroundColor: colors.primary, bottom: Math.max(insets.bottom + 16, 16) }]}
        onPress={() => setShowAddDialog(true)}
      />

      {/* Add Invoice Dialog */}
      <Portal>
        <Dialog visible={showAddDialog} onDismiss={() => setShowAddDialog(false)} style={[styles.modernDialog, { backgroundColor: colors.surface, shadowColor: colors.onSurface }]}>
          <Dialog.Title style={[styles.dialogTitle, { borderBottomColor: colors.outline, color: colors.onSurface }]}>
            Add New Freight Invoice
          </Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Invoice Number *"
              value={formData.invoice_number}
              onChangeText={(text) => setFormData({ ...formData, invoice_number: text })}
              style={[styles.dialogInput, { backgroundColor: colors.surface }]}
              textColor={colors.onSurface}
              outlineColor={colors.outline}
              activeOutlineColor={colors.primary}
              placeholderTextColor={colors.onSurfaceVariant}
            />

            <TextInput
              label="Container Number"
              value={formData.container_number}
              onChangeText={(text) => setFormData({ ...formData, container_number: text })}
              style={[styles.dialogInput, { backgroundColor: colors.surface }]}
              textColor={colors.onSurface}
              outlineColor={colors.outline}
              activeOutlineColor={colors.primary}
              placeholderTextColor={colors.onSurfaceVariant}
            />

            <TextInput
              label="Description"
              value={formData.description}
              onChangeText={(text) => setFormData({ ...formData, description: text })}
              multiline
              numberOfLines={3}
              style={[styles.dialogInput, { backgroundColor: colors.surface }]}
              textColor={colors.onSurface}
              outlineColor={colors.outline}
              activeOutlineColor={colors.primary}
              placeholderTextColor={colors.onSurfaceVariant}
            />

            <TextInput
              label="Amount (AED) *"
              value={formData.amount_aed}
              onChangeText={(text) => setFormData({ ...formData, amount_aed: text })}
              keyboardType="numeric"
              style={[styles.dialogInput, { backgroundColor: colors.surface }]}
              textColor={colors.onSurface}
              outlineColor={colors.outline}
              activeOutlineColor={colors.primary}
              placeholderTextColor={colors.onSurfaceVariant}
            />

            <TextInput
              label="Conversion Rate (PKR/AED) *"
              value={formData.conversion_rate}
              onChangeText={(text) => setFormData({ ...formData, conversion_rate: text })}
              keyboardType="numeric"
              style={[styles.dialogInput, { backgroundColor: colors.surface }]}
              textColor={colors.onSurface}
              outlineColor={colors.outline}
              activeOutlineColor={colors.primary}
              placeholderTextColor={colors.onSurfaceVariant}
            />

            {!!formData.amount_aed && !!formData.conversion_rate && (
              <Paragraph style={{ color: colors.onSurfaceVariant, marginBottom: 8 }}>
                PKR {(
                  (parseFloat(formData.amount_aed) || 0) *
                  (parseFloat(formData.conversion_rate) || 0)
                ).toLocaleString()}
              </Paragraph>
            )}
          </Dialog.Content>
          <Dialog.Actions style={[styles.dialogActions, { borderTopColor: colors.outline }]}>
            <Button onPress={() => setShowAddDialog(false)} labelStyle={{ color: colors.primary }}>Cancel</Button>
            <Button onPress={handleAddInvoice}>Add</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {/* Add Payment Dialog */}
      <Portal>
        <Dialog 
          visible={showPaymentDialog} 
          onDismiss={() => setShowPaymentDialog(false)}
          style={[styles.modernDialog, { backgroundColor: colors.surface, shadowColor: colors.onSurface }]}
        >
          <Dialog.Title style={[styles.dialogTitle, { borderBottomColor: colors.outline }]}>
            <View style={styles.dialogTitleContainer}>
              <IconButton icon="credit-card-plus" size={20} iconColor={colors.primary} />
              <Text style={[styles.dialogTitleText, { color: colors.onSurface }]}>Add Payment</Text>
            </View>
          </Dialog.Title>
          <Dialog.Content style={styles.dialogContent}>
            <TextInput
              label="Amount *"
              value={paymentData.amount}
              onChangeText={(text) => setPaymentData({ ...paymentData, amount: text })}
              keyboardType="numeric"
              style={[styles.dialogInput, { backgroundColor: colors.surface }]}
              textColor={colors.onSurface}
              outlineColor={colors.outline}
              activeOutlineColor={colors.primary}
              placeholderTextColor={colors.onSurfaceVariant}
            />
            
            <SegmentedButtons
              value={paymentData.payment_type}
              onValueChange={(value) => setPaymentData({ ...paymentData, payment_type: value as 'partial' | 'full' })}
              buttons={[
                { value: 'partial', label: 'Partial' },
                { value: 'full', label: 'Full' },
              ]}
              style={styles.dialogSegmentedButtons}
              theme={{ colors: { onSurface: colors.primary, secondaryContainer: colors.primary, onSecondaryContainer: 'white' } }}
            />
            
            <TextInput
              label="Note"
              value={paymentData.note}
              onChangeText={(text) => setPaymentData({ ...paymentData, note: text })}
              multiline
              numberOfLines={3}
              style={[styles.dialogInput, { backgroundColor: colors.surface }]}
              textColor={colors.onSurface}
              outlineColor={colors.outline}
              activeOutlineColor={colors.primary}
              placeholderTextColor={colors.onSurfaceVariant}
            />
          </Dialog.Content>
          <Dialog.Actions style={[styles.dialogActions, { borderTopColor: colors.outline }]}>
            <Button 
              mode="outlined"
              onPress={() => setShowPaymentDialog(false)}
              style={styles.dialogButton}
              icon="close-circle-outline"
              labelStyle={{ color: colors.primary }}
            >
              Cancel
            </Button>
            <Button 
              mode="contained"
              onPress={handleAddPayment}
              style={styles.dialogButton}
              icon="check-circle"
            >
              Add Payment
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {/* Payment History Dialog */}
      <Portal>
        <Dialog visible={showHistoryDialog} onDismiss={() => setShowHistoryDialog(false)} style={[styles.modernDialog, { backgroundColor: colors.surface, shadowColor: colors.onSurface }]}>
          <Dialog.Title style={[styles.dialogTitle, { borderBottomColor: colors.outline, color: colors.onSurface }]}>Payment History</Dialog.Title>
          <Dialog.Content>
            <ScrollView style={styles.historyScrollView}>
              {paymentHistory.length === 0 ? (
                <Paragraph style={{ color: colors.onSurfaceVariant }}>No payment history available</Paragraph>
              ) : (
                paymentHistory.map((payment) => (
                  <Card key={payment._id} style={[styles.paymentCard, { backgroundColor: colors.surface }]}>
                    <Card.Content>
                      <View style={styles.paymentHeader}>
                        <Paragraph style={[styles.paymentAmount, { color: colors.onSurface }]}>
                          {formatAmount(payment.amount)}
                        </Paragraph>
                        {((payment as any).payment_type || (payment as any).paymentType) && (
                          <Chip style={styles.paymentTypeChip}>
                            {(((payment as any).payment_type || (payment as any).paymentType) as string)
                              .toString()
                              .replace('_', ' ')
                              .toUpperCase()}
                          </Chip>
                        )}
                      </View>
                      <Paragraph style={[styles.paymentDate, { color: colors.onSurfaceVariant }]}>
                        {(() => {
                          const raw = (payment as any).payment_date || (payment as any).paymentDate;
                          const d = raw ? new Date(raw) : null;
                          return d && !isNaN(d.getTime()) ? d.toLocaleDateString() : '-';
                        })()}
                      </Paragraph>
                      {payment.note && (
                        <Paragraph style={[styles.paymentNote, { color: colors.onSurfaceVariant }]}>{payment.note}</Paragraph>
                      )}
                    </Card.Content>
                  </Card>
                ))
              )}
            </ScrollView>
          </Dialog.Content>
          <Dialog.Actions style={[styles.dialogActions, { borderTopColor: colors.outline }]}>
            <Button onPress={() => setShowHistoryDialog(false)} labelStyle={{ color: colors.primary }}>Close</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {/* Date Picker */}
      {showDatePicker && (
        <DateTimePicker
          value={showDatePicker === 'from' ? (dateFrom || new Date()) : (dateTo || new Date())}
          mode="date"
          onChange={(event, selectedDate) => {
            setShowDatePicker(null);
            if (selectedDate) {
              if (showDatePicker === 'from') {
                setDateFrom(selectedDate);
              } else {
                setDateTo(selectedDate);
              }
            }
          }}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  headerCard: {
    margin: 16,
    elevation: 4,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    marginTop: 4,
  },
  filterCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    elevation: 2,
  },
  searchbar: {
    marginBottom: 16,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  filterToggleBtn: {
    height: 48,
    justifyContent: 'center',
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  segmentedButtons: {
    flex: 1,
    marginRight: 16,
  },
  filtersContainer: {
    marginTop: 16,
  },
  filterInput: {
    marginBottom: 16,
  },
  dateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  dateButton: {
    flex: 1,
    marginHorizontal: 4,
  },
  invoicesContainer: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  invoiceCard: {
    marginBottom: 12,
    elevation: 2,
  },
  invoiceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  invoiceInfo: {
    flex: 1,
  },
  invoiceNumber: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  invoiceAgent: {
    fontSize: 14,
    marginTop: 4,
  },
  invoiceDate: {
    fontSize: 12,
    marginTop: 4,
  },
  invoiceAmount: {
    alignItems: 'flex-end',
  },
  statusChip: {
    marginBottom: 8,
  },
  amountText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  aedAmount: {
    fontSize: 14,
    marginTop: 4,
  },
  noteText: {
    fontSize: 14,
    marginTop: 8,
  },
  invoiceActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
  },
  actionButton: {
    marginRight: 8,
  },
  loadingCard: {
    marginVertical: 32,
  },
  emptyCard: {
    marginVertical: 32,
  },
  emptyContent: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyTitle: {
    marginTop: 16,
  },
  emptySubtitle: {
    textAlign: 'center',
    marginTop: 8,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
  dialogInput: {
    marginBottom: 16,
  },
  dialogSegmentedButtons: {
    marginBottom: 16,
  },
  // Modern Dialog Styles
  modernDialog: {
    borderRadius: 20,
    elevation: 8,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },
  dialogTitle: {
    borderBottomWidth: 1,
  },
  dialogTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dialogTitleText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  dialogContent: {
    padding: 20,
  },
  dialogActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
    borderTopWidth: 1,
    gap: 12,
  },
  dialogButton: {
    flex: 1,
    borderRadius: 12,
    elevation: 2,
  },
  historyScrollView: {
    maxHeight: 300,
  },
  paymentCard: {
    marginBottom: 8,
  },
  paymentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  paymentAmount: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  paymentTypeChip: {
    marginLeft: 8,
  },
  paymentDate: {
    fontSize: 12,
    marginTop: 4,
  },
  paymentNote: {
    fontSize: 14,
    marginTop: 8,
    fontStyle: 'italic',
  },
});

export default FreightInvoicesScreen;
