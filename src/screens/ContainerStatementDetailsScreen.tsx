import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Text,
} from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  Button,
  ActivityIndicator,
  Chip,
  Divider,
  FAB,
  Dialog,
  Portal,
  TextInput,
  List,
  IconButton,
} from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { showMessage } from 'react-native-flash-message';
import apiService, { ContainerStatement, ContainerStatementProduct, ContainerStatementExpense } from '../services/api';
import Header from '../components/Header';
import { useTheme } from '../contexts/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const ContainerStatementDetailsScreen = () => {
  const [statement, setStatement] = useState<ContainerStatement | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAddExpenseDialog, setShowAddExpenseDialog] = useState(false);
  const [newExpense, setNewExpense] = useState({ description: '', amount: '' });
  const [expenseLoading, setExpenseLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState<string | null>(null);

  const navigation = useNavigation();
  const route = useRoute();
  const { colors } = useTheme();
  const styles = createStyles(colors);
  
  const insets = useSafeAreaInsets();
  
  const { statementId, containerNo } = route.params as { statementId?: string; containerNo: string };

  // Group products by product + unitPrice (rate) and aggregate quantity and amount
  const groupedProducts: ContainerStatementProduct[] = useMemo(() => {
    if (!statement?.products) return [];
    
    const aggregateMap = new Map<string, { product: string; unitPrice: number; quantity: number; amountWithoutVAT: number }>();
    statement.products.forEach((p) => {
      const key = `${p.product}__${p.unitPrice}`;
      const existing = aggregateMap.get(key);
      if (existing) {
        existing.quantity += p.quantity;
        existing.amountWithoutVAT += p.amountWithoutVAT;
      } else {
        aggregateMap.set(key, {
          product: p.product,
          unitPrice: p.unitPrice,
          quantity: p.quantity,
          amountWithoutVAT: p.amountWithoutVAT,
        });
      }
    });

    // Build array with sequential srNo
    const rows: ContainerStatementProduct[] = Array.from(aggregateMap.values())
      .sort((a, b) => a.unitPrice - b.unitPrice)
      .map((item, index) => ({
        srNo: index + 1,
        product: item.product,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        amountWithoutVAT: item.amountWithoutVAT,
      }));
    return rows;
  }, [statement?.products]);

  // Calculate totals from grouped rows
  const totalQuantity = groupedProducts.reduce((sum, product) => sum + product.quantity, 0);
  const grossSale = groupedProducts.reduce((sum, product) => sum + product.amountWithoutVAT, 0);
  const totalExpenses = statement?.expenses?.reduce((sum, expense) => sum + expense.amount, 0) || 0;
  const netSale = grossSale - totalExpenses;

  useEffect(() => {
    fetchStatement();
  }, [containerNo]);

  const fetchStatement = async () => {
    try {
      setLoading(true);
      const response = await apiService.getContainerStatement(containerNo);
      if (response.success && response.data) {
        setStatement(response.data);
      } else {
        showMessage({
          message: 'Error',
          description: 'Failed to fetch container statement',
          type: 'danger',
        });
        navigation.goBack();
      }
    } catch (error) {
      showMessage({
        message: 'Error',
        description: 'Failed to fetch container statement',
        type: 'danger',
      });
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const handleAddExpense = async () => {
    if (!newExpense.description.trim() || !newExpense.amount) {
      showMessage({
        message: 'Error',
        description: 'Please fill in both description and amount',
        type: 'danger',
      });
      return;
    }

    const amount = parseFloat(newExpense.amount);
    if (isNaN(amount) || amount <= 0) {
      showMessage({
        message: 'Error',
        description: 'Please enter a valid amount',
        type: 'danger',
      });
      return;
    }

    if (!statement?._id) {
      showMessage({
        message: 'Error',
        description: 'No statement loaded',
        type: 'danger',
      });
      return;
    }

    setExpenseLoading(true);
    try {
      const response = await apiService.addContainerStatementExpense(statement._id, {
        description: newExpense.description.trim(),
        amount: amount,
      });

      if (response.success && response.data) {
        setStatement(response.data);
        setNewExpense({ description: '', amount: '' });
        setShowAddExpenseDialog(false);
        showMessage({
          message: 'Success',
          description: 'Expense added successfully',
          type: 'success',
        });
      } else {
        showMessage({
          message: 'Error',
          description: 'Failed to add expense',
          type: 'danger',
        });
      }
    } catch (error) {
      showMessage({
        message: 'Error',
        description: 'Failed to add expense',
        type: 'danger',
      });
    } finally {
      setExpenseLoading(false);
    }
  };

  const handleDeleteExpense = async (expenseId: string) => {
    if (!statement?._id) return;

    Alert.alert(
      'Delete Expense',
      'Are you sure you want to delete this expense?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setDeleteLoading(expenseId);
            try {
              const response = await apiService.removeContainerStatementExpense(statement._id, expenseId);
              if (response.success && response.data) {
                setStatement(response.data);
                showMessage({
                  message: 'Success',
                  description: 'Expense deleted successfully',
                  type: 'success',
                });
              } else {
                showMessage({
                  message: 'Error',
                  description: 'Failed to delete expense',
                  type: 'danger',
                });
              }
            } catch (error) {
              showMessage({
                message: 'Error',
                description: 'Failed to delete expense',
                type: 'danger',
              });
            } finally {
              setDeleteLoading(null);
            }
          },
        },
      ]
    );
  };

  const handleDownloadPDF = async () => {
    try {
      await apiService.downloadContainerStatementPDF(containerNo);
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

  const renderProductItem = ({ item, index }: { item: ContainerStatementProduct; index: number }) => {
    // Check if this product is grouped (has multiple original entries)
    const originalEntries = statement?.products?.filter(p => 
      p.product === item.product && p.unitPrice === item.unitPrice
    ) || [];
    const isGrouped = originalEntries.length > 1;

    return (
      <View style={[styles.productItem, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
        <View style={styles.productHeader}>
          <Text style={[styles.productSrNo, { color: colors.onSurfaceVariant }]}>#{item.srNo}</Text>
          <Text style={[styles.productName, { color: colors.onSurface }]}>{item.product}</Text>
          {isGrouped && (
            <Chip 
              style={[styles.groupedChip, { backgroundColor: colors.info + '20' }]} 
              textStyle={{ color: colors.info, fontSize: 10 }}
              compact
            >
              {originalEntries.length} entries
            </Chip>
          )}
        </View>
        <View style={styles.productDetails}>
          <View style={styles.productRow}>
            <Text style={[styles.productLabel, { color: colors.onSurfaceVariant }]}>Quantity:</Text>
            <Text style={[styles.productValue, { color: colors.onSurface }]}>{item.quantity}</Text>
          </View>
          <View style={styles.productRow}>
            <Text style={[styles.productLabel, { color: colors.onSurfaceVariant }]}>Unit Price:</Text>
            <Text style={[styles.productValue, { color: colors.onSurface }]}>AED {item.unitPrice.toFixed(2)}</Text>
          </View>
          <View style={styles.productRow}>
            <Text style={[styles.productLabel, { color: colors.onSurfaceVariant }]}>Amount:</Text>
            <Text style={[styles.productValue, { color: colors.primary, fontWeight: 'bold' }]}>
              AED {item.amountWithoutVAT.toFixed(2)}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  const renderExpenseItem = ({ item }: { item: ContainerStatementExpense }) => (
    <View style={[styles.expenseItem, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
      <View style={styles.expenseContent}>
        <Text style={[styles.expenseDescription, { color: colors.onSurface }]}>{item.description}</Text>
        <Text style={[styles.expenseAmount, { color: colors.error, fontWeight: 'bold' }]}>
          AED {item.amount.toFixed(2)}
        </Text>
      </View>
      <IconButton
        icon="delete"
        size={20}
        onPress={() => handleDeleteExpense(item._id)}
        iconColor={colors.error}
        loading={deleteLoading === item._id}
      />
    </View>
  );

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!statement) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <MaterialCommunityIcons name="file-document-outline" size={64} color={colors.onSurfaceVariant} />
        <Title style={[styles.emptyTitle, { color: colors.onSurface }]}>Statement Not Found</Title>
        <Paragraph style={[styles.emptyMessage, { color: colors.onSurfaceVariant }]}>
          No statement found for container {containerNo}
        </Paragraph>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingBottom: Math.max(insets.bottom, 16) }]}>
      <Header title={`Container ${statement.containerNo}`} showBack />
      
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Summary Card */}
        <Card style={[styles.summaryCard, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
          <Card.Content>
            <Title style={[styles.summaryTitle, { color: colors.onSurface }]}>Statement Summary</Title>
            <View style={styles.summaryGrid}>
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryLabel, { color: colors.onSurfaceVariant }]}>Products</Text>
                <Text style={[styles.summaryValue, { color: colors.onSurface }]}>{statement.products.length}</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryLabel, { color: colors.onSurfaceVariant }]}>Expenses</Text>
                <Text style={[styles.summaryValue, { color: colors.onSurface }]}>{statement.expenses.length}</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryLabel, { color: colors.onSurfaceVariant }]}>Total Qty</Text>
                <Text style={[styles.summaryValue, { color: colors.onSurface }]}>{totalQuantity}</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryLabel, { color: colors.onSurfaceVariant }]}>Gross Sale</Text>
                <Text style={[styles.summaryValue, { color: colors.success, fontWeight: 'bold' }]}>
                  AED {grossSale.toFixed(2)}
                </Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryLabel, { color: colors.onSurfaceVariant }]}>Total Expenses</Text>
                <Text style={[styles.summaryValue, { color: colors.error, fontWeight: 'bold' }]}>
                  AED {totalExpenses.toFixed(2)}
                </Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryLabel, { color: colors.onSurfaceVariant }]}>Net Sale</Text>
                <Text style={[styles.summaryValue, { color: colors.primary, fontWeight: 'bold' }]}>
                  AED {netSale.toFixed(2)}
                </Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Products Section */}
        <Card style={[styles.sectionCard, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
          <Card.Content>
            <View style={styles.sectionHeader}>
              <Title style={[styles.sectionTitle, { color: colors.onSurface }]}>Products (Grouped by Price)</Title>
              <Chip style={[styles.countChip, { backgroundColor: colors.primary + '20' }]} textStyle={{ color: colors.primary }}>
                {groupedProducts.length} items
              </Chip>
            </View>
            {groupedProducts.map((product, index) => (
              <View key={index}>
                {renderProductItem({ item: product, index })}
                {index < groupedProducts.length - 1 && <Divider style={[styles.divider, { backgroundColor: colors.outline }]} />}
              </View>
            ))}
          </Card.Content>
        </Card>

        {/* Expenses Section */}
        <Card style={[styles.sectionCard, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
          <Card.Content>
            <View style={styles.sectionHeader}>
              <Title style={[styles.sectionTitle, { color: colors.onSurface }]}>Expenses</Title>
              <Chip style={[styles.countChip, { backgroundColor: colors.error + '20' }]} textStyle={{ color: colors.error }}>
                {statement.expenses.length} items
              </Chip>
            </View>
            {statement.expenses.length === 0 ? (
              <View style={styles.emptySection}>
                <MaterialCommunityIcons name="receipt" size={32} color={colors.onSurfaceVariant} />
                <Text style={[styles.emptySectionText, { color: colors.onSurfaceVariant }]}>
                  No expenses added yet
                </Text>
              </View>
            ) : (
              statement.expenses.map((expense, index) => (
                <View key={expense._id}>
                  {renderExpenseItem({ item: expense })}
                  {index < statement.expenses.length - 1 && <Divider style={[styles.divider, { backgroundColor: colors.outline }]} />}
                </View>
              ))
            )}
          </Card.Content>
        </Card>

        {/* Statement Info */}
        <Card style={[styles.sectionCard, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
          <Card.Content>
            <Title style={[styles.sectionTitle, { color: colors.onSurface }]}>Statement Information</Title>
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: colors.onSurfaceVariant }]}>Created:</Text>
              <Text style={[styles.infoValue, { color: colors.onSurface }]}>
                {new Date(statement.createdAt).toLocaleString()}
              </Text>
            </View>
            {statement.updatedAt && (
              <View style={styles.infoRow}>
                <Text style={[styles.infoLabel, { color: colors.onSurfaceVariant }]}>Last Updated:</Text>
                <Text style={[styles.infoValue, { color: colors.onSurface }]}>
                  {new Date(statement.updatedAt).toLocaleString()}
                </Text>
              </View>
            )}
          </Card.Content>
        </Card>
      </ScrollView>

      {/* Add Expense Dialog */}
      <Portal>
        <Dialog visible={showAddExpenseDialog} onDismiss={() => setShowAddExpenseDialog(false)} style={[styles.modernDialog, { backgroundColor: colors.surface, shadowColor: colors.onSurface }]}>
          <Dialog.Title style={[styles.dialogTitle, { color: colors.onSurface, backgroundColor: colors.surface }]}>Add Expense</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Description"
              value={newExpense.description}
              onChangeText={(text) => setNewExpense({ ...newExpense, description: text })}
              mode="outlined"
              style={[styles.dialogInput, { 
                backgroundColor: colors.surface,
                color: colors.onSurface 
              }]}
              labelStyle={{ color: colors.onSurface }}
              placeholder="Enter expense description"
              placeholderTextColor={colors.onSurfaceVariant}
              textColor={colors.onSurface}
              outlineColor={colors.outline}
              activeOutlineColor={colors.primary}
            />
            <TextInput
              label="Amount"
              value={newExpense.amount}
              onChangeText={(text) => setNewExpense({ ...newExpense, amount: text })}
              mode="outlined"
              keyboardType="numeric"
              style={[styles.dialogInput, { 
                backgroundColor: colors.surface,
                color: colors.onSurface 
              }]}
              labelStyle={{ color: colors.onSurface }}
              placeholder="Enter amount"
              placeholderTextColor={colors.onSurfaceVariant}
              textColor={colors.onSurface}
              outlineColor={colors.outline}
              activeOutlineColor={colors.primary}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button 
              onPress={() => setShowAddExpenseDialog(false)}
              textColor={colors.onSurface}
              style={{ backgroundColor: 'transparent' }}
            >
              Cancel
            </Button>
            <Button 
              mode="contained"
              onPress={handleAddExpense}
              loading={expenseLoading}
              disabled={expenseLoading}
              style={[styles.addExpenseButton, { backgroundColor: colors.primary }]}
              textColor={colors.onPrimary}
            >
              Add
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {/* FABs */}
      <View style={[styles.fabContainer, { bottom: Math.max(insets.bottom + 24, 24) }]}>
        <FAB
          style={[styles.fab, { backgroundColor: colors.error }]}
          icon="plus"
          label="Add Expense"
          onPress={() => setShowAddExpenseDialog(true)}
          color={colors.onPrimary}
        />
        <FAB
          style={[styles.fab, styles.downloadFab, { backgroundColor: colors.primary }]}
          icon="download"
          label="Download PDF"
          onPress={handleDownloadPDF}
          color={colors.onPrimary}
        />
      </View>
    </View>
  );
};

const createStyles = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 16,
  },
  summaryCard: {
    marginVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    elevation: 2,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  summaryItem: {
    width: '48%',
    alignItems: 'center',
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  sectionCard: {
    marginVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  countChip: {
    height: 28,
  },
  productItem: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginVertical: 4,
  },
  productHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  productSrNo: {
    fontSize: 12,
    fontWeight: 'bold',
    marginRight: 8,
  },
  productName: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  groupedChip: {
    height: 20,
    marginLeft: 8,
  },
  productDetails: {
    marginLeft: 20,
  },
  productRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  productLabel: {
    fontSize: 12,
  },
  productValue: {
    fontSize: 12,
  },
  expenseItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginVertical: 4,
  },
  expenseContent: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  expenseDescription: {
    fontSize: 14,
    flex: 1,
  },
  expenseAmount: {
    fontSize: 14,
    marginLeft: 8,
  },
  emptySection: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  emptySectionText: {
    fontSize: 14,
    marginTop: 8,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 14,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '500',
  },
  divider: {
    marginVertical: 8,
  },
  fabContainer: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    flexDirection: 'column',
    gap: 12,
  },
  fab: {
    borderRadius: 28,
  },
  downloadFab: {
    backgroundColor: colors.secondary,
  },
  dialogInput: {
    marginBottom: 16,
    backgroundColor: colors.surface,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyMessage: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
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
  addExpenseButton: {
    // backgroundColor will be set dynamically
  },
});

export default ContainerStatementDetailsScreen;
