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
} from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import apiService, { DailyLedgerEntry } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const DailyLedgerScreen = ({ navigation }: any) => {
  const [entries, setEntries] = useState<DailyLedgerEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [filterCategory, setFilterCategory] = useState('');
  const [dateFrom, setDateFrom] = useState<Date | null>(null);
  const [dateTo, setDateTo] = useState<Date | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState<'from' | 'to' | null>(null);
  const [selectedEntry, setSelectedEntry] = useState<DailyLedgerEntry | null>(null);
  const [menuVisible, setMenuVisible] = useState<string | null>(null);

  const theme = useTheme();
  const { user } = useAuth();

  // Form state
  const [formData, setFormData] = useState({
    description: '',
    type: 'expense' as 'income' | 'expense',
    category: '',
    amount: '',
    reference: '',
    note: '',
  });

  const loadEntries = async () => {
    try {
      setLoading(true);
      const filters: any = {};
      
      if (searchQuery) filters.search = searchQuery;
      if (filterType !== 'all') filters.type = filterType;
      if (filterCategory) filters.category = filterCategory;
      if (dateFrom) filters.dateFrom = dateFrom.toISOString().split('T')[0];
      if (dateTo) filters.dateTo = dateTo.toISOString().split('T')[0];

      const response = await apiService.getDailyLedger(filters);
      if (response.success) {
        setEntries(response.data);
      }
    } catch (error) {
      console.error('Error loading daily ledger:', error);
      Alert.alert('Error', 'Failed to load daily ledger entries');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEntries();
  }, [searchQuery, filterType, filterCategory, dateFrom, dateTo]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadEntries();
    setRefreshing(false);
  };

  const handleAddEntry = async () => {
    try {
      if (!formData.description || !formData.category || !formData.amount) {
        Alert.alert('Error', 'Please fill in all required fields');
        return;
      }

      const entryData = {
        date: new Date().toISOString().split('T')[0],
        description: formData.description,
        type: formData.type,
        category: formData.category,
        amount: parseFloat(formData.amount),
        reference: formData.reference || undefined,
        note: formData.note || undefined,
      };

      const response = await apiService.createDailyLedgerEntry(entryData);
      if (response.success) {
        setShowAddDialog(false);
        resetForm();
        loadEntries();
        Alert.alert('Success', 'Entry added successfully');
      }
    } catch (error) {
      console.error('Error adding entry:', error);
      Alert.alert('Error', 'Failed to add entry');
    }
  };

  const handleDeleteEntry = async (id: string) => {
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to delete this entry?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await apiService.deleteDailyLedgerEntry(id);
              if (response.success) {
                loadEntries();
                Alert.alert('Success', 'Entry deleted successfully');
              }
            } catch (error) {
              console.error('Error deleting entry:', error);
              Alert.alert('Error', 'Failed to delete entry');
            }
          },
        },
      ]
    );
  };

  const resetForm = () => {
    setFormData({
      description: '',
      type: 'expense',
      category: '',
      amount: '',
      reference: '',
      note: '',
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatAmount = (amount: number) => {
    return `PKR ${amount.toLocaleString()}`;
  };

  const getTypeColor = (type: 'income' | 'expense') => {
    return type === 'income' ? theme.colors.primary : theme.colors.error;
  };

  const getTypeIcon = (type: 'income' | 'expense') => {
    return type === 'income' ? 'trending-up' : 'trending-down';
  };

  const renderEntry = (entry: DailyLedgerEntry) => (
    <Card key={entry._id} style={styles.entryCard}>
      <Card.Content>
        <View style={styles.entryHeader}>
          <View style={styles.entryInfo}>
            <Title style={styles.entryTitle}>{entry.description}</Title>
            <Paragraph style={styles.entryCategory}>{entry.category}</Paragraph>
            <Paragraph style={styles.entryDate}>{formatDate(entry.date)}</Paragraph>
          </View>
          <View style={styles.entryAmount}>
            <Chip
              icon={getTypeIcon(entry.type)}
              textStyle={{ color: 'white' }}
              style={[
                styles.typeChip,
                { backgroundColor: getTypeColor(entry.type) }
              ]}
            >
              {entry.type.toUpperCase()}
            </Chip>
            <Title style={[styles.amountText, { color: getTypeColor(entry.type) }]}>
              {formatAmount(entry.amount)}
            </Title>
          </View>
        </View>
        
        {entry.reference && (
          <Paragraph style={styles.referenceText}>Ref: {entry.reference}</Paragraph>
        )}
        
        {entry.note && (
          <Paragraph style={styles.noteText}>{entry.note}</Paragraph>
        )}

        <View style={styles.entryActions}>
          <IconButton
            icon="dots-vertical"
            size={20}
            onPress={() => setMenuVisible(entry._id)}
          />
          <Menu
            visible={menuVisible === entry._id}
            onDismiss={() => setMenuVisible(null)}
            anchor={{ x: 0, y: 0 }}
          >
            <Menu.Item
              onPress={() => {
                setMenuVisible(null);
                setSelectedEntry(entry);
                // Navigate to edit screen or show edit dialog
              }}
              title="Edit"
              leadingIcon="pencil"
            />
            <Menu.Item
              onPress={() => {
                setMenuVisible(null);
                handleDeleteEntry(entry._id);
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
              Daily Ledger
            </Title>
            <Paragraph style={styles.headerSubtitle}>
              Track your daily income and expenses
            </Paragraph>
          </Card.Content>
        </Card>

        {/* Search and Filters */}
        <Card style={styles.filterCard}>
          <Card.Content>
            <Searchbar
              placeholder="Search entries..."
              onChangeText={setSearchQuery}
              value={searchQuery}
              style={styles.searchbar}
            />
            
            <View style={styles.filterRow}>
              <SegmentedButtons
                value={filterType}
                onValueChange={setFilterType}
                buttons={[
                  { value: 'all', label: 'All' },
                  { value: 'income', label: 'Income' },
                  { value: 'expense', label: 'Expense' },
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
                  label="Category"
                  value={filterCategory}
                  onChangeText={setFilterCategory}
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

                {(dateFrom || dateTo || filterCategory) && (
                  <Button
                    mode="text"
                    onPress={() => {
                      setDateFrom(null);
                      setDateTo(null);
                      setFilterCategory('');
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

        {/* Entries List */}
        <View style={styles.entriesContainer}>
          {loading ? (
            <Card style={styles.loadingCard}>
              <Card.Content>
                <Paragraph>Loading entries...</Paragraph>
              </Card.Content>
            </Card>
          ) : entries.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Card.Content style={styles.emptyContent}>
                <MaterialCommunityIcons
                  name="file-document-outline"
                  size={64}
                  color={theme.colors.outline}
                />
                <Title style={styles.emptyTitle}>No Entries Found</Title>
                <Paragraph style={styles.emptySubtitle}>
                  {searchQuery || filterType !== 'all' || filterCategory || dateFrom || dateTo
                    ? 'Try adjusting your filters'
                    : 'Add your first entry to get started'}
                </Paragraph>
              </Card.Content>
            </Card>
          ) : (
            entries.map(renderEntry)
          )}
        </View>
      </ScrollView>

      {/* FAB */}
      <FAB
        icon="plus"
        style={[styles.fab, { backgroundColor: theme.colors.primary }]}
        onPress={() => setShowAddDialog(true)}
      />

      {/* Add Entry Dialog */}
      <Portal>
        <Dialog visible={showAddDialog} onDismiss={() => setShowAddDialog(false)}>
          <Dialog.Title>Add New Entry</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Description *"
              value={formData.description}
              onChangeText={(text) => setFormData({ ...formData, description: text })}
              style={styles.dialogInput}
            />
            
            <SegmentedButtons
              value={formData.type}
              onValueChange={(value) => setFormData({ ...formData, type: value as 'income' | 'expense' })}
              buttons={[
                { value: 'income', label: 'Income' },
                { value: 'expense', label: 'Expense' },
              ]}
              style={styles.dialogSegmentedButtons}
            />
            
            <TextInput
              label="Category *"
              value={formData.category}
              onChangeText={(text) => setFormData({ ...formData, category: text })}
              style={styles.dialogInput}
            />
            
            <TextInput
              label="Amount (PKR) *"
              value={formData.amount}
              onChangeText={(text) => setFormData({ ...formData, amount: text })}
              keyboardType="numeric"
              style={styles.dialogInput}
            />
            
            <TextInput
              label="Reference"
              value={formData.reference}
              onChangeText={(text) => setFormData({ ...formData, reference: text })}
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
            <Button onPress={handleAddEntry}>Add</Button>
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
  entriesContainer: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  entryCard: {
    marginBottom: 12,
    elevation: 2,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  entryInfo: {
    flex: 1,
  },
  entryTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  entryCategory: {
    fontSize: 14,
    marginTop: 4,
  },
  entryDate: {
    fontSize: 12,
    marginTop: 4,
  },
  entryAmount: {
    alignItems: 'flex-end',
  },
  typeChip: {
    marginBottom: 8,
  },
  amountText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  referenceText: {
    fontSize: 12,
    marginTop: 8,
    fontStyle: 'italic',
  },
  noteText: {
    fontSize: 14,
    marginTop: 8,
  },
  entryActions: {
    position: 'absolute',
    top: 8,
    right: 8,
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
});

export default DailyLedgerScreen;
