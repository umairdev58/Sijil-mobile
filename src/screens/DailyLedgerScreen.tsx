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
  
  Surface,
  DataTable,
  Badge,
} from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import apiService, { DailyLedger, LedgerEntry } from '../services/api';
import { showMessage } from 'react-native-flash-message';
import { useAuth } from '../contexts/AuthContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../contexts/ThemeContext';
import Header from '../components/Header';
// Date formatting helper functions
const formatDate = (date: Date, formatStr: string) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  
  switch (formatStr) {
    case 'yyyy-MM-dd':
      return `${year}-${month}-${day}`;
    case 'MMM dd, yyyy':
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      return `${monthNames[date.getMonth()]} ${day}, ${year}`;
    default:
      return date.toLocaleDateString();
  }
};

const DailyLedgerScreen = ({ navigation }: any) => {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { colors } = useTheme();
  

  // State management
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [dailyLedger, setDailyLedger] = useState<DailyLedger | null>(null);
  const [entries, setEntries] = useState<LedgerEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Dialog states
  const [showLedgerDialog, setShowLedgerDialog] = useState(false);
  const [showEntryDialog, setShowEntryDialog] = useState(false);
  const [showCloseDialog, setShowCloseDialog] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Form states
  const [ledgerForm, setLedgerForm] = useState({
    opening_cash: '',
    opening_bank: '',
    notes: ''
  });

  const [entryForm, setEntryForm] = useState({
    type: 'receipt' as 'receipt' | 'payment',
    mode: 'cash' as 'cash' | 'bank',
    description: '',
    amount: ''
  });

  // Load daily ledger data
  const loadDailyLedger = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const dateStr = formatDate(selectedDate, 'yyyy-MM-dd');
      const response = await apiService.getDailyLedger(dateStr);
      
      if (response.success) {
        setDailyLedger(response.data.ledger);
        setEntries(response.data.entries);
      } else {
        setDailyLedger(null);
        setEntries([]);
      }
    } catch (error: any) {
      // Gracefully handle missing ledger (e.g., 404) by showing empty state instead of an error
      if (error?.response?.status === 404) {
        setDailyLedger(null);
        setEntries([]);
        setError(null);
      } else {
        console.error('Error loading daily ledger:', error);
        setError(error?.response?.data?.message || 'Failed to load daily ledger');
        setDailyLedger(null);
        setEntries([]);
      }
    } finally {
      setLoading(false);
    }
  };

  // Load data when date changes
  useEffect(() => {
    loadDailyLedger();
  }, [selectedDate]);

  // Create or update daily ledger
  const handleCreateLedger = async () => {
    try {
      const dateStr = formatDate(selectedDate, 'yyyy-MM-dd');
      const response = await apiService.createOrUpdateDailyLedger({
        date: dateStr,
        opening_cash: parseFloat(ledgerForm.opening_cash) || 0,
        opening_bank: parseFloat(ledgerForm.opening_bank) || 0,
        notes: ledgerForm.notes
      });
      
      if (response.success) {
        setSuccessMessage(response.message || 'Daily ledger created successfully');
        setShowLedgerDialog(false);
        loadDailyLedger();
        setLedgerForm({ opening_cash: '', opening_bank: '', notes: '' });
      }
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to create daily ledger');
    }
  };

  // Add ledger entry
  const handleAddEntry = async () => {
    try {
      const dateStr = formatDate(selectedDate, 'yyyy-MM-dd');
      const response = await apiService.addLedgerEntry({
        ledger_date: dateStr,
        type: entryForm.type,
        mode: entryForm.mode,
        description: entryForm.description,
        amount: parseFloat(entryForm.amount)
      });
      
      if (response.success) {
        showMessage({ message: 'Success', description: 'Entry added successfully', type: 'success' });
        setShowEntryDialog(false);
        loadDailyLedger();
        setEntryForm({ type: 'receipt', mode: 'cash', description: '', amount: '' });
      }
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to add entry');
    }
  };

  // Delete ledger entry
  const handleDeleteEntry = async (entryId: string) => {
    try {
      const response = await apiService.deleteLedgerEntry(entryId);
      
      if (response.success) {
        showMessage({ message: 'Success', description: 'Entry deleted successfully', type: 'success' });
        loadDailyLedger();
      }
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to delete entry');
    }
  };

  // Close daily ledger
  const handleCloseLedger = async () => {
    try {
      const dateStr = formatDate(selectedDate, 'yyyy-MM-dd');
      const response = await apiService.closeDailyLedger(dateStr);
      
      if (response.success) {
        showMessage({ message: 'Success', description: 'Daily ledger closed successfully', type: 'success' });
        setShowCloseDialog(false);
        loadDailyLedger();
      }
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to close daily ledger');
    }
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return `AED ${amount.toLocaleString()}`;
  };

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'closed': return colors.error;
      case 'open': return colors.primary;
      default: return colors.outline;
    }
  };

  // Get entry type color
  const getEntryTypeColor = (type: string) => {
    return type === 'receipt' ? colors.primary : colors.error;
  };

  // Get mode icon
  const getModeIcon = (mode: string) => {
    return mode === 'cash' ? 'cash' : 'bank';
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header 
        title="Daily Ledger"
        rightAction={{ icon: 'calendar', onPress: () => setShowDatePicker(true) }}
      />

      {/* Error/Success Messages */}
      {error && (
        <Card style={[styles.messageCard, { backgroundColor: colors.error + '20' }]}>
          <Card.Content>
            <Paragraph style={{ color: colors.error }}>{error}</Paragraph>
          </Card.Content>
        </Card>
      )}

      {/* success toasts handled via showMessage() */}

      {/* Daily Ledger Summary */}
      {dailyLedger && (
        <Card style={[styles.summaryCard, { backgroundColor: colors.surface }]}>
          <Card.Content>
            <View style={styles.summaryHeader}>
              <Title style={[styles.summaryTitle, { color: colors.onSurface }]}>Daily Summary</Title>
              {dailyLedger.is_closed ? (
                <Chip icon="lock" style={{ backgroundColor: getStatusColor('closed') }} textStyle={{ color: 'white' }}>
                  Closed
                </Chip>
              ) : (
                <Button
                  mode="contained"
                  onPress={() => setShowCloseDialog(true)}
                  icon="lock"
                  style={{ borderRadius: 20, backgroundColor: colors.primary }}
                  textColor={colors.onPrimary}
                >
                  Open
                </Button>
              )}
            </View>

            <View style={styles.summaryGrid}>
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryLabel, { color: colors.onSurfaceVariant }]}>Opening Cash</Text>
                <Text style={[styles.summaryValue, { color: colors.onSurface }]}>{formatCurrency(dailyLedger.opening_cash)}</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryLabel, { color: colors.onSurfaceVariant }]}>Opening Bank</Text>
                <Text style={[styles.summaryValue, { color: colors.onSurface }]}>{formatCurrency(dailyLedger.opening_bank)}</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryLabel, { color: colors.onSurfaceVariant }]}>Receipts Cash</Text>
                <Text style={[styles.summaryValue, { color: colors.primary }]}>
                  {formatCurrency(dailyLedger.receipts_cash)}
                </Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryLabel, { color: colors.onSurfaceVariant }]}>Receipts Bank</Text>
                <Text style={[styles.summaryValue, { color: colors.primary }]}>
                  {formatCurrency(dailyLedger.receipts_bank)}
                </Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryLabel, { color: colors.onSurfaceVariant }]}>Payments Cash</Text>
                <Text style={[styles.summaryValue, { color: colors.error }]}>
                  {formatCurrency(dailyLedger.payments_cash)}
                </Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryLabel, { color: colors.onSurfaceVariant }]}>Payments Bank</Text>
                <Text style={[styles.summaryValue, { color: colors.error }]}>
                  {formatCurrency(dailyLedger.payments_bank)}
                </Text>
              </View>
            </View>

            <Divider style={styles.divider} />

            <View style={styles.closingSection}>
              <View style={styles.closingItem}>
                <Text style={[styles.closingLabel, { color: colors.onSurfaceVariant }]}>Closing Cash</Text>
                <Text style={[styles.closingValue, { color: colors.primary }]}>
                  {formatCurrency(dailyLedger.closing_cash)}
                </Text>
              </View>
              <View style={styles.closingItem}>
                <Text style={[styles.closingLabel, { color: colors.onSurfaceVariant }]}>Closing Bank</Text>
                <Text style={[styles.closingValue, { color: colors.primary }]}>
                  {formatCurrency(dailyLedger.closing_bank)}
                </Text>
              </View>
            </View>

            {dailyLedger.notes && (
              <View style={styles.notesSection}>
                <Text style={[styles.notesLabel, { color: colors.onSurfaceVariant }]}>Notes:</Text>
                <Text style={[styles.notesText, { color: colors.onSurface }]}>{dailyLedger.notes}</Text>
              </View>
            )}
          </Card.Content>
        </Card>
      )}

      {/* Entries List */}
      <Card style={[styles.entriesCard, { backgroundColor: colors.surface }] }>
        <Card.Content>
          <View style={styles.entriesHeader}>
            <Title style={[styles.entriesTitle, { color: colors.onSurface }]}>Entries</Title>
            <Button
              mode="contained"
              onPress={() => setShowEntryDialog(true)}
              icon="plus"
              disabled={!dailyLedger || dailyLedger.is_closed}
            >
              Add Entry
            </Button>
          </View>

          {entries.length === 0 ? (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons
                name="receipt"
                size={64}
                color={colors.onSurfaceVariant}
              />
              <Title style={[styles.emptyTitle, { color: colors.onSurface }]}>No Entries</Title>
              <Paragraph style={[styles.emptyText, { color: colors.onSurfaceVariant }]}>
                {dailyLedger ? 'Add entries to track receipts and payments' : 'Create a daily ledger first'}
              </Paragraph>
            </View>
          ) : (
            <ScrollView style={styles.entriesList}>
              {entries.map((entry) => (
                <Card key={entry._id} style={[styles.entryCard, { backgroundColor: colors.surface }] }>
                  <Card.Content>
                    <View style={styles.entryHeader}>
                      <View style={styles.entryInfo}>
                        <Text style={[styles.entryDescription, { color: colors.onSurface }]}>{entry.description}</Text>
                        <View style={styles.entryMeta}>
                          <Chip
                            icon={getModeIcon(entry.mode)}
                            style={[styles.entryChip, { backgroundColor: colors.surface, borderColor: colors.outline, borderWidth: 1 }]}
                            textStyle={{ color: colors.onSurface, lineHeight: 16 }}
                          >
                            {entry.mode.toUpperCase()}
                          </Chip>
                          <Chip
                            icon={entry.type === 'receipt' ? 'arrow-down' : 'arrow-up'}
                            style={[styles.entryChip, { backgroundColor: getEntryTypeColor(entry.type) }]}
                            textStyle={{ color: colors.onPrimary, lineHeight: 16 }}
                          >
                            {entry.type.toUpperCase()}
                          </Chip>
                        </View>
                      </View>
                      <View style={styles.entryAmount}>
                        <Text style={[styles.amountText, { color: getEntryTypeColor(entry.type) }]}>
                          {entry.type === 'receipt' ? '+' : '-'}{formatCurrency(entry.amount)}
                        </Text>
                        {!dailyLedger?.is_closed && (
                          <IconButton
                            icon="delete"
                            size={20}
                            onPress={() => handleDeleteEntry(entry._id)}
                            iconColor={colors.error}
                          />
                        )}
                      </View>
                    </View>
                  </Card.Content>
                </Card>
              ))}
            </ScrollView>
          )}
        </Card.Content>
      </Card>

      {/* Create Ledger Dialog */}
      <Portal>
        <Dialog 
          visible={showLedgerDialog} 
          onDismiss={() => setShowLedgerDialog(false)}
          style={[styles.modernDialog, { backgroundColor: colors.surface, shadowColor: colors.onSurface }]}
        >
          <Dialog.Title style={[styles.dialogTitle, { backgroundColor: colors.surface, color: colors.onSurface }] }>
            <View style={styles.dialogTitleContainer}>
              <IconButton icon="plus-circle" size={20} iconColor={colors.primary} />
              <Text style={styles.dialogTitleText}>Create Daily Ledger</Text>
            </View>
          </Dialog.Title>
          <Dialog.Content style={styles.dialogContent}>
            <TextInput
              label="Opening Cash (AED) *"
              value={ledgerForm.opening_cash}
              onChangeText={(text) => setLedgerForm({ ...ledgerForm, opening_cash: text })}
              keyboardType="numeric"
              style={[styles.dialogInput, { backgroundColor: colors.surface }]}
              textColor={colors.onSurface}
              outlineColor={colors.outline}
              activeOutlineColor={colors.primary}
              placeholderTextColor={colors.onSurfaceVariant}
            />
            
            <TextInput
              label="Opening Bank (AED) *"
              value={ledgerForm.opening_bank}
              onChangeText={(text) => setLedgerForm({ ...ledgerForm, opening_bank: text })}
              keyboardType="numeric"
              style={[styles.dialogInput, { backgroundColor: colors.surface }]}
              textColor={colors.onSurface}
              outlineColor={colors.outline}
              activeOutlineColor={colors.primary}
              placeholderTextColor={colors.onSurfaceVariant}
            />
            
            <TextInput
              label="Notes"
              value={ledgerForm.notes}
              onChangeText={(text) => setLedgerForm({ ...ledgerForm, notes: text })}
              multiline
              numberOfLines={3}
              style={[styles.dialogInput, { backgroundColor: colors.surface }]}
              textColor={colors.onSurface}
              outlineColor={colors.outline}
              activeOutlineColor={colors.primary}
              placeholderTextColor={colors.onSurfaceVariant}
            />
          </Dialog.Content>
          <Dialog.Actions style={styles.dialogActions}>
            <Button 
              mode="outlined"
              onPress={() => setShowLedgerDialog(false)}
              style={styles.dialogButton}
              icon="close-circle-outline"
            >
              Cancel
            </Button>
            <Button 
              mode="contained"
              onPress={handleCreateLedger}
              style={styles.dialogButton}
              icon="check-circle"
            >
              Create Ledger
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {/* Add Entry Dialog */}
      <Portal>
        <Dialog 
          visible={showEntryDialog} 
          onDismiss={() => setShowEntryDialog(false)}
          style={[styles.modernDialog, { backgroundColor: colors.surface, shadowColor: colors.onSurface }]}
        >
          <Dialog.Title style={[styles.dialogTitle, { backgroundColor: colors.surface }] }>
            <View style={styles.dialogTitleContainer}>
              <IconButton icon="plus-circle" size={20} iconColor={colors.primary} />
              <Text style={[styles.dialogTitleText, { color: colors.onSurface }]}>Add Entry</Text>
            </View>
          </Dialog.Title>
          <Dialog.Content style={styles.dialogContent}>
            <TextInput
              label="Description *"
              value={entryForm.description}
              onChangeText={(text) => setEntryForm({ ...entryForm, description: text })}
              style={[styles.dialogInput, { backgroundColor: colors.surface }]}
              textColor={colors.onSurface}
              outlineColor={colors.outline}
              activeOutlineColor={colors.primary}
              placeholderTextColor={colors.onSurfaceVariant}
            />
            
            <SegmentedButtons
              value={entryForm.type}
              onValueChange={(value) => setEntryForm({ ...entryForm, type: value as 'receipt' | 'payment' })}
              buttons={[
                { value: 'receipt', label: 'Receipt', icon: 'arrow-down' },
                { value: 'payment', label: 'Payment', icon: 'arrow-up' },
              ]}
              style={styles.dialogSegmentedButtons}
              theme={{
                colors: {
                  secondaryContainer: colors.primary,
                  onSecondaryContainer: colors.onPrimary,
                  outline: colors.primary,
                  onSurface: colors.onSurface,
                },
              }}
            />
            
            <SegmentedButtons
              value={entryForm.mode}
              onValueChange={(value) => setEntryForm({ ...entryForm, mode: value as 'cash' | 'bank' })}
              buttons={[
                { value: 'cash', label: 'Cash', icon: 'cash' },
                { value: 'bank', label: 'Bank', icon: 'bank' },
              ]}
              style={styles.dialogSegmentedButtons}
              theme={{
                colors: {
                  secondaryContainer: colors.primary,
                  onSecondaryContainer: colors.onPrimary,
                  outline: colors.primary,
                  onSurface: colors.onSurface,
                },
              }}
            />
            
            <TextInput
              label="Amount (AED) *"
              value={entryForm.amount}
              onChangeText={(text) => setEntryForm({ ...entryForm, amount: text })}
              keyboardType="numeric"
              style={[styles.dialogInput, { backgroundColor: colors.surface }]}
              textColor={colors.onSurface}
              outlineColor={colors.outline}
              activeOutlineColor={colors.primary}
              placeholderTextColor={colors.onSurfaceVariant}
            />
          </Dialog.Content>
          <Dialog.Actions style={[styles.dialogActions, { backgroundColor: colors.surface }] }>
            <Button 
              mode="text"
              onPress={() => setShowEntryDialog(false)}
              style={[styles.dialogButton, { backgroundColor: 'transparent' }]}
              textColor={colors.onSurface}
              icon="close-circle-outline"
            >
              Cancel
            </Button>
            <Button 
              mode="contained"
              onPress={handleAddEntry}
              style={[styles.dialogButton, { backgroundColor: colors.primary }]}
              textColor={colors.onPrimary}
              icon="check-circle"
            >
              Add Entry
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {/* Close Ledger Dialog */}
      <Portal>
        <Dialog 
          visible={showCloseDialog} 
          onDismiss={() => setShowCloseDialog(false)}
          style={[styles.modernDialog, { backgroundColor: colors.surface, shadowColor: colors.onSurface }]}
        >
          <Dialog.Title style={[styles.dialogTitle, { backgroundColor: colors.surface }] }>
            <View style={styles.dialogTitleContainer}>
              <IconButton icon="lock" size={20} iconColor={colors.error} />
              <Text style={[styles.dialogTitleText, { color: colors.onSurface }]}>Close Daily Ledger</Text>
            </View>
          </Dialog.Title>
          <Dialog.Content style={styles.dialogContent}>
            <Paragraph style={{ color: colors.onSurface }}>
              Are you sure you want to close this daily ledger? This action cannot be undone.
            </Paragraph>
          </Dialog.Content>
          <Dialog.Actions style={styles.dialogActions}>
            <Button 
              mode="outlined"
              onPress={() => setShowCloseDialog(false)}
              style={styles.dialogButton}
              icon="close-circle-outline"
            >
              Cancel
            </Button>
            <Button 
              mode="contained"
              onPress={handleCloseLedger}
              style={[styles.dialogButton, { backgroundColor: colors.error }]}
              icon="lock"
            >
              Close Ledger
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {/* Date Picker */}
      {showDatePicker && (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            setShowDatePicker(false);
            if (selectedDate) {
              setSelectedDate(selectedDate);
            }
          }}
        />
      )}

      {/* FABs */}
      {!dailyLedger && (
        <FAB
          icon="plus"
          style={[styles.fab, { backgroundColor: colors.primary, bottom: Math.max(insets.bottom + 16, 16) }]}
          onPress={() => setShowLedgerDialog(true)}
          label="Create Ledger"
        />
      )}

      {/* Close Ledger FAB removed; use the "Open" button in summary instead */}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  dateButton: {
    borderRadius: 8,
  },
  messageCard: {
    margin: 16,
    marginBottom: 8,
  },
  summaryCard: {
    margin: 16,
    marginBottom: 8,
  },
  summaryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  summaryItem: {
    width: '48%',
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 12,
    opacity: 0.7,
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  divider: {
    marginVertical: 16,
  },
  closingSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  closingItem: {
    flex: 1,
    alignItems: 'center',
  },
  closingLabel: {
    fontSize: 14,
    opacity: 0.7,
    marginBottom: 4,
  },
  closingValue: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  notesSection: {
    marginTop: 16,
    padding: 12,
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 8,
  },
  notesLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  notesText: {
    fontSize: 14,
  },
  entriesCard: {
    flex: 1,
    margin: 16,
    marginTop: 8,
  },
  entriesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  entriesTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  emptyState: {
    alignItems: 'center',
    padding: 32,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    textAlign: 'center',
    opacity: 0.7,
  },
  entriesList: {
    maxHeight: 400,
  },
  entryCard: {
    marginBottom: 8,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  entryInfo: {
    flex: 1,
  },
  entryDescription: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 8,
  },
  entryMeta: {
    flexDirection: 'row',
    gap: 8,
  },
  entryChip: {
    alignSelf: 'flex-start',
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 12,
  },
  entryAmount: {
    alignItems: 'flex-end',
  },
  amountText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
  closeFab: {
    position: 'absolute',
    margin: 16,
    right: 0,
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
});

export default DailyLedgerScreen;