import React, { useState, useEffect } from 'react';
import {
  View,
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
  useTheme,
  DataTable,
} from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import apiService, { DubaiClearanceInvoice, DubaiClearancePayment } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const DubaiClearanceInvoicesScreen = ({ navigation }: any) => {
  const [invoices, setInvoices] = useState<DubaiClearanceInvoice[]>([]);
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
  const [selectedInvoice, setSelectedInvoice] = useState<DubaiClearanceInvoice | null>(null);
  const [paymentHistory, setPaymentHistory] = useState<DubaiClearancePayment[]>([]);
  const [menuVisible, setMenuVisible] = useState<string | null>(null);

  const theme = useTheme();
  const { user } = useAuth();

  // Form state
  const [formData, setFormData] = useState({
    amount_pkr: '',
    conversion_rate: '',
    agent: '',
    note: '',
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

      const response = await apiService.getDubaiClearanceInvoices(filters);
      if (response.success) {
        setInvoices(response.data);
      }
    } catch (error) {
      console.error('Error loading Dubai clearance invoices:', error);
      Alert.alert('Error', 'Failed to load Dubai clearance invoices');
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
      if (!formData.amount_pkr || !formData.conversion_rate || !formData.agent) {
        Alert.alert('Error', 'Please fill in all required fields');
        return;
      }

      const invoiceData = {
        amount_pkr: parseFloat(formData.amount_pkr),
        conversion_rate: parseFloat(formData.conversion_rate),
        agent: formData.agent,
        invoice_date: new Date().toISOString().split('T')[0],
        note: formData.note || undefined,
      };

      const response = await apiService.createDubaiClearanceInvoice(invoiceData);
      if (response.success) {
        setShowAddDialog(false);
        resetForm();
        loadInvoices();
        Alert.alert('Success', 'Dubai clearance invoice created successfully');
      }
    } catch (error) {
      console.error('Error creating Dubai clearance invoice:', error);
      Alert.alert('Error', 'Failed to create Dubai clearance invoice');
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

      const response = await apiService.addDubaiClearancePayment(selectedInvoice._id, payment);
      if (response.success) {
        setShowPaymentDialog(false);
        resetPaymentForm();
        loadInvoices();
        Alert.alert('Success', 'Payment added successfully');
      }
    } catch (error) {
      console.error('Error adding payment:', error);
      Alert.alert('Error', 'Failed to add payment');
    }
  };

  const handleViewHistory = async (invoice: DubaiClearanceInvoice) => {
    try {
      setSelectedInvoice(invoice);
      const response = await apiService.getDubaiClearancePaymentHistory(invoice._id);
      if (response.success) {
        setPaymentHistory(response.data);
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
              const response = await apiService.deleteDubaiClearanceInvoice(id);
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
      amount_pkr: '',
      conversion_rate: '',
      agent: '',
      note: '',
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
    return `PKR ${amount.toLocaleString()}`;
  };

  const formatAED = (amount: number) => {
    return `AED ${amount.toLocaleString()}`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return theme.colors.primary;
      case 'partially_paid': return theme.colors.secondary;
      case 'unpaid': return theme.colors.error;
      case 'overdue': return theme.colors.error;
      default: return theme.colors.outline;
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

  const renderInvoice = (invoice: DubaiClearanceInvoice) => (
    <Card key={invoice._id} style={styles.invoiceCard}>
      <Card.Content>
        <View style={styles.invoiceHeader}>
          <View style={styles.invoiceInfo}>
            <Title style={styles.invoiceNumber}>{invoice.invoice_number}</Title>
            <Paragraph style={styles.invoiceAgent}>{invoice.agent}</Paragraph>
            <Paragraph style={styles.invoiceDate}>{formatDate(invoice.invoice_date)}</Paragraph>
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
            <Title style={styles.amountText}>
              {formatAmount(invoice.amount_pkr)}
            </Title>
            <Paragraph style={styles.aedAmount}>
              {formatAED(invoice.amount_aed)}
            </Paragraph>
          </View>
        </View>
        
        {invoice.note && (
          <Paragraph style={styles.noteText}>{invoice.note}</Paragraph>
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
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <Card style={styles.headerCard}>
          <Card.Content>
            <Title style={[styles.headerTitle, { color: theme.colors.primary }]}>
              Dubai Clearance Invoices
            </Title>
            <Paragraph style={styles.headerSubtitle}>
              Manage Dubai clearance expenses
            </Paragraph>
          </Card.Content>
        </Card>

        {/* Search and Filters */}
        <Card style={styles.filterCard}>
          <Card.Content>
            <Searchbar
              placeholder="Search invoices..."
              onChangeText={setSearchQuery}
              value={searchQuery}
              style={styles.searchbar}
            />
            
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
              />
              
              <Button
                mode="outlined"
                onPress={() => setShowFilters(!showFilters)}
                icon={showFilters ? 'chevron-up' : 'chevron-down'}
              >
                Filters
              </Button>
            </View>

            {showFilters && (
              <View style={styles.filtersContainer}>
                <TextInput
                  label="Agent"
                  value={filterAgent}
                  onChangeText={setFilterAgent}
                  style={styles.filterInput}
                />
                
                <View style={styles.dateRow}>
                  <Button
                    mode="outlined"
                    onPress={() => setShowDatePicker('from')}
                    icon="calendar"
                    style={styles.dateButton}
                  >
                    {dateFrom ? formatDate(dateFrom.toISOString()) : 'From Date'}
                  </Button>
                  
                  <Button
                    mode="outlined"
                    onPress={() => setShowDatePicker('to')}
                    icon="calendar"
                    style={styles.dateButton}
                  >
                    {dateTo ? formatDate(dateTo.toISOString()) : 'To Date'}
                  </Button>
                </View>

                {(dateFrom || dateTo || filterAgent) && (
                  <Button
                    mode="text"
                    onPress={() => {
                      setDateFrom(null);
                      setDateTo(null);
                      setFilterAgent('');
                    }}
                    icon="close"
                  >
                    Clear Filters
                  </Button>
                )}
              </View>
            )}
          </Card.Content>
        </Card>

        {/* Invoices List */}
        <View style={styles.invoicesContainer}>
          {loading ? (
            <Card style={styles.loadingCard}>
              <Card.Content>
                <Paragraph>Loading invoices...</Paragraph>
              </Card.Content>
            </Card>
          ) : invoices.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Card.Content style={styles.emptyContent}>
                <MaterialCommunityIcons
                  name="file-document-outline"
                  size={64}
                  color={theme.colors.outline}
                />
                <Title style={styles.emptyTitle}>No Invoices Found</Title>
                <Paragraph style={styles.emptySubtitle}>
                  {searchQuery || filterStatus !== 'all' || filterAgent || dateFrom || dateTo
                    ? 'Try adjusting your filters'
                    : 'Add your first Dubai clearance invoice to get started'}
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
        style={[styles.fab, { backgroundColor: theme.colors.primary }]}
        onPress={() => setShowAddDialog(true)}
      />

      {/* Add Invoice Dialog */}
      <Portal>
        <Dialog visible={showAddDialog} onDismiss={() => setShowAddDialog(false)}>
          <Dialog.Title>Add New Dubai Clearance Invoice</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Amount (PKR) *"
              value={formData.amount_pkr}
              onChangeText={(text) => setFormData({ ...formData, amount_pkr: text })}
              keyboardType="numeric"
              style={styles.dialogInput}
            />
            
            <TextInput
              label="Conversion Rate *"
              value={formData.conversion_rate}
              onChangeText={(text) => setFormData({ ...formData, conversion_rate: text })}
              keyboardType="numeric"
              style={styles.dialogInput}
            />
            
            <TextInput
              label="Agent *"
              value={formData.agent}
              onChangeText={(text) => setFormData({ ...formData, agent: text })}
              style={styles.dialogInput}
            />
            
            <TextInput
              label="Note"
              value={formData.note}
              onChangeText={(text) => setFormData({ ...formData, note: text })}
              multiline
              numberOfLines={3}
              style={styles.dialogInput}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowAddDialog(false)}>Cancel</Button>
            <Button onPress={handleAddInvoice}>Add</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {/* Add Payment Dialog */}
      <Portal>
        <Dialog visible={showPaymentDialog} onDismiss={() => setShowPaymentDialog(false)}>
          <Dialog.Title>Add Payment</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Amount *"
              value={paymentData.amount}
              onChangeText={(text) => setPaymentData({ ...paymentData, amount: text })}
              keyboardType="numeric"
              style={styles.dialogInput}
            />
            
            <SegmentedButtons
              value={paymentData.payment_type}
              onValueChange={(value) => setPaymentData({ ...paymentData, payment_type: value as 'partial' | 'full' })}
              buttons={[
                { value: 'partial', label: 'Partial' },
                { value: 'full', label: 'Full' },
              ]}
              style={styles.dialogSegmentedButtons}
            />
            
            <TextInput
              label="Note"
              value={paymentData.note}
              onChangeText={(text) => setPaymentData({ ...paymentData, note: text })}
              multiline
              numberOfLines={3}
              style={styles.dialogInput}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowPaymentDialog(false)}>Cancel</Button>
            <Button onPress={handleAddPayment}>Add Payment</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {/* Payment History Dialog */}
      <Portal>
        <Dialog visible={showHistoryDialog} onDismiss={() => setShowHistoryDialog(false)}>
          <Dialog.Title>Payment History</Dialog.Title>
          <Dialog.Content>
            <ScrollView style={styles.historyScrollView}>
              {paymentHistory.length === 0 ? (
                <Paragraph>No payment history available</Paragraph>
              ) : (
                paymentHistory.map((payment) => (
                  <Card key={payment._id} style={styles.paymentCard}>
                    <Card.Content>
                      <View style={styles.paymentHeader}>
                        <Paragraph style={styles.paymentAmount}>
                          {formatAmount(payment.amount)}
                        </Paragraph>
                        <Chip style={styles.paymentTypeChip}>
                          {payment.payment_type.toUpperCase()}
                        </Chip>
                      </View>
                      <Paragraph style={styles.paymentDate}>
                        {formatDate(payment.payment_date)}
                      </Paragraph>
                      {payment.note && (
                        <Paragraph style={styles.paymentNote}>{payment.note}</Paragraph>
                      )}
                    </Card.Content>
                  </Card>
                ))
              )}
            </ScrollView>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowHistoryDialog(false)}>Close</Button>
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

export default DubaiClearanceInvoicesScreen;
