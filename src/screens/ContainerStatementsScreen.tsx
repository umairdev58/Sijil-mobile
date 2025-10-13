import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  Alert,
} from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  Button,
  Searchbar,
  ActivityIndicator,
  Chip,
  FAB,
  Dialog,
  Portal,
  TextInput,
  List,
  IconButton,
  Menu,
} from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { showMessage } from 'react-native-flash-message';
import apiService, { ContainerStatement } from '../services/api';
import Header from '../components/Header';
import { useTheme } from '../contexts/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PAGE_SIZE = 20;

const ContainerStatementsScreen = () => {
  const [statements, setStatements] = useState<ContainerStatement[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [showSearchDialog, setShowSearchDialog] = useState(false);
  const [containerNo, setContainerNo] = useState('');
  const [searchLoading, setSearchLoading] = useState(false);

  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const styles = createStyles(colors);

  useEffect(() => {
    fetchStatements(1, true);
  }, []);

  const fetchStatements = async (pageToLoad = 1, replace = false) => {
    try {
      if (pageToLoad === 1) setLoading(true);
      const response = await apiService.getAllContainerStatements(pageToLoad, PAGE_SIZE);
      if (response.success) {
        const nextData = replace ? response.data : [...statements, ...response.data];
        setStatements(nextData);
        const totalPages = response.pagination?.totalPages || (response.data.length < PAGE_SIZE ? pageToLoad : pageToLoad + 1);
        setHasMore(pageToLoad < totalPages && response.data.length === PAGE_SIZE);
        setPage(pageToLoad);
      }
    } catch (error) {
      showMessage({
        message: 'Error',
        description: 'Failed to fetch container statements',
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
    await fetchStatements(1, true);
  };

  const loadMore = () => {
    if (loading || loadingMore || !hasMore) return;
    setLoadingMore(true);
    fetchStatements(page + 1);
  };

  const handleSearchContainer = async () => {
    if (!containerNo.trim()) {
      showMessage({
        message: 'Error',
        description: 'Please enter a container number',
        type: 'danger',
      });
      return;
    }

    setSearchLoading(true);
    try {
      const response = await apiService.getContainerStatement(containerNo.trim());
      // Accept various successful shapes
      const ok = response?.success !== false && (response?.data || (response as any));
      if (ok) {
        setShowSearchDialog(false);
        const target = containerNo.trim();
        setContainerNo('');
        navigation.navigate('ContainerStatementDetails', { containerNo: target });
      } else {
        showMessage({
          message: 'Not Found',
          description: `No statement found for container ${containerNo}`,
          type: 'warning',
        });
      }
    } catch (error) {
      showMessage({
        message: 'Error',
        description: 'Failed to search container statement',
        type: 'danger',
      });
    } finally {
      setSearchLoading(false);
    }
  };

  const handleDownloadPDF = async (containerNo: string) => {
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

  const renderStatementItem = ({ item }: { item: ContainerStatement }) => (
    <TouchableOpacity
      activeOpacity={0.7}
      style={styles.statementItemContainer}
      onPress={() => navigation.navigate('ContainerStatementDetails', { containerNo: item.containerNo })}
    >
      <Card style={[styles.statementCard, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
        <Card.Content>
          <View style={styles.statementHeader}>
            <View style={styles.statementMain}>
              <Title style={[styles.statementTitle, { color: colors.onSurface }]}>
                Container {item.containerNo}
              </Title>
              <Paragraph style={[styles.statementDate, { color: colors.onSurfaceVariant }]}>
                Created: {new Date(item.createdAt).toLocaleDateString()}
              </Paragraph>
            </View>
            <View style={styles.statementActions}>
              <IconButton
                icon="download"
                size={20}
                onPress={() => handleDownloadPDF(item.containerNo)}
                iconColor={colors.primary}
              />
            </View>
          </View>
          
          <View style={styles.statementSummary}>
            <View style={styles.summaryRow}>
              <View style={styles.summaryItem}>
                <Paragraph style={[styles.summaryLabel, { color: colors.onSurfaceVariant }]}>Products</Paragraph>
                <Paragraph style={[styles.summaryValue, { color: colors.onSurface }]}>{item.products.length}</Paragraph>
              </View>
              <View style={styles.summaryItem}>
                <Paragraph style={[styles.summaryLabel, { color: colors.onSurfaceVariant }]}>Expenses</Paragraph>
                <Paragraph style={[styles.summaryValue, { color: colors.onSurface }]}>{item.expenses.length}</Paragraph>
              </View>
              <View style={styles.summaryItem}>
                <Paragraph style={[styles.summaryLabel, { color: colors.onSurfaceVariant }]}>Net Sale</Paragraph>
                <Paragraph style={[styles.summaryValue, { color: colors.primary, fontWeight: 'bold' }]}>
                  AED {item.netSale.toLocaleString()}
                </Paragraph>
              </View>
            </View>
          </View>

          <View style={styles.statementFooter}>
            <Paragraph style={[styles.statementQuantity, { color: colors.onSurfaceVariant }]}>Qty: {item.totalQuantity}</Paragraph>
          </View>
        </Card.Content>
      </Card>
    </TouchableOpacity>
  );

  const renderFooter = () => {
    if (!loadingMore) return null;
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color={colors.primary} />
      </View>
    );
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Container Statements" />
      
      {/* Search Section */}
      <View style={styles.searchSection}>
        <Searchbar
          placeholder="Search statements..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={[styles.searchbar, { backgroundColor: colors.surface, borderColor: colors.outline }]}
          icon="magnify"
          placeholderTextColor={colors.onSurfaceVariant}
          inputStyle={{ color: colors.onSurface }}
        />
      </View>

      {/* Statements List */}
      {statements.length === 0 && !loading ? (
        <View style={styles.emptyContainer}>
          <MaterialCommunityIcons name="file-document-outline" size={64} color={colors.onSurfaceVariant} />
          <Title style={[styles.emptyTitle, { color: colors.onSurface }]}>No Statements Found</Title>
          <Paragraph style={[styles.emptyMessage, { color: colors.onSurfaceVariant }]}>
            No container statements have been created yet.
          </Paragraph>
        </View>
      ) : (
        <FlatList
          data={statements}
          renderItem={renderStatementItem}
          keyExtractor={(item) => item._id}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />
          }
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          onEndReachedThreshold={0.3}
          onEndReached={loadMore}
          ListFooterComponent={renderFooter}
        />
      )}

      {/* Search Dialog */}
      <Portal>
        <Dialog 
          visible={showSearchDialog} 
          onDismiss={() => setShowSearchDialog(false)}
          style={[styles.modernDialog, { backgroundColor: colors.surface, shadowColor: colors.onSurface }]}
        >
          <Dialog.Title style={[styles.dialogTitle, { backgroundColor: colors.surface }]}>
            <View style={styles.dialogTitleContainer}>
              <IconButton icon="magnify" size={20} iconColor={colors.primary} />
              <Text style={styles.dialogTitleText}>Search Container Statement</Text>
            </View>
          </Dialog.Title>
          <Dialog.Content style={styles.dialogContent}>
            <TextInput
              label="Container Number"
              value={containerNo}
              onChangeText={setContainerNo}
              mode="outlined"
              style={[styles.searchInput, { backgroundColor: colors.surface }]}
              textColor={colors.onSurface}
              placeholder="Enter container number"
              placeholderTextColor={colors.onSurfaceVariant}
              outlineColor={colors.outline}
              activeOutlineColor={colors.primary}
              left={<TextInput.Icon icon="package-variant" />}
            />
          </Dialog.Content>
          <Dialog.Actions style={[styles.dialogActions, { backgroundColor: colors.surface }] }>
            <Button 
              mode="outlined"
              onPress={() => setShowSearchDialog(false)}
              style={styles.dialogButton}
              icon="close-circle-outline"
            >
              Cancel
            </Button>
            <Button 
              mode="contained"
              onPress={handleSearchContainer}
              loading={searchLoading}
              disabled={searchLoading}
              style={styles.dialogButton}
              icon="magnify"
            >
              Search
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {/* FAB */}
      <FAB
        style={[styles.fab, { backgroundColor: colors.primary, bottom: Math.max(insets.bottom ) }]}
        icon="magnify"
        label="Search Container"
        onPress={() => setShowSearchDialog(true)}
        color={colors.onPrimary}
      />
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
  searchSection: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  searchbar: {
    borderRadius: 12,
    borderWidth: 1,
    elevation: 2,
  },
  listContainer: {
    paddingHorizontal: 16,
    paddingBottom: 80,
  },
  statementItemContainer: {
    marginBottom: 12,
  },
  statementCard: {
    borderRadius: 12,
    borderWidth: 1,
    elevation: 2,
  },
  statementHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  statementMain: {
    flex: 1,
  },
  statementTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statementDate: {
    fontSize: 12,
  },
  statementActions: {
    flexDirection: 'row',
  },
  statementSummary: {
    marginBottom: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  summaryItem: {
    alignItems: 'center',
    flex: 1,
  },
  summaryLabel: {
    fontSize: 12,
    marginBottom: 2,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  statementFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusChip: {
    height: 24,
  },
  statementQuantity: {
    fontSize: 12,
  },
  footerLoader: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingVertical: 60,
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
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
  searchInput: {
    marginTop: 8,
    backgroundColor: colors.surface,
  },
  // Modern Dialog Styles
  modernDialog: {
    borderRadius: 20,
    elevation: 8,
    shadowColor: colors.onSurface,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },
  dialogTitle: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.outline,
  },
  dialogTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dialogTitleText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.onSurface,
  },
  dialogContent: {
    padding: 20,
  },
  dialogActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: colors.outline,
    backgroundColor: colors.surface,
    gap: 12,
  },
  dialogButton: {
    flex: 1,
    borderRadius: 12,
    elevation: 2,
  },
});

export default ContainerStatementsScreen;
