import React, { useEffect, useState, useCallback } from 'react';
import { View, StyleSheet, FlatList, RefreshControl, TouchableOpacity } from 'react-native';
import { Card, Title, Paragraph, Searchbar, FAB, ActivityIndicator, IconButton, Avatar } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import Header from '../components/Header';
import apiService, { Supplier } from '../services/api';
import { useTheme as useAppTheme } from '../contexts/ThemeContext';

const PAGE_SIZE = 20;

const SuppliersScreen = () => {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const navigation = useNavigation();
  const { colors } = useAppTheme();

  useEffect(() => {
    fetchSuppliers(1, true);
  }, []);

  const fetchSuppliers = async (pageToLoad = 1, replace = false) => {
    try {
      if (pageToLoad === 1) setLoading(true);
      const response = await apiService.getSuppliers(pageToLoad, PAGE_SIZE);
      if (response.success) {
        const nextData = replace ? response.data : [...suppliers, ...response.data];
        setSuppliers(nextData);
        const totalPages = response.pagination?.totalPages || (response.data.length < PAGE_SIZE ? pageToLoad : pageToLoad + 1);
        setHasMore(pageToLoad < totalPages && response.data.length === PAGE_SIZE);
        setPage(pageToLoad);
      }
    } catch (e) {
      // optional: show message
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

  const renderItem = ({ item }: { item: Supplier }) => {
    const displayName = item.name || item.ename || item.uname || item.companyName || 'Unknown Supplier';
    const initials = displayName
      .split(' ')
      .map((p) => p.charAt(0).toUpperCase())
      .slice(0, 2)
      .join('');

    return (
      <TouchableOpacity onPress={() => navigation.navigate('SupplierDetails', { supplierId: item._id })}>
        <Card style={styles.card}>
          <Card.Content>
            <View style={styles.headerRow}>
              <View style={styles.headerLeft}>
                <Avatar.Text size={36} label={initials} style={styles.avatar} />
                <View>
                  <Title style={styles.name}>{displayName}</Title>
                </View>
              </View>
              <IconButton icon="chevron-right" size={18} onPress={() => navigation.navigate('SupplierDetails', { supplierId: item._id })} />
            </View>
            {item.email ? <Paragraph style={styles.secondary}>{item.email}</Paragraph> : null}
            {item.number ? <Paragraph style={styles.secondary}>{item.number}</Paragraph> : null}
            {item.trn ? <Paragraph style={styles.secondary}>TRN: {item.trn}</Paragraph> : null}
          </Card.Content>
        </Card>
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
      <View style={styles.content}>
        <View style={styles.header}>
          <Title style={styles.headerTitle}>Suppliers</Title>
          <Paragraph style={styles.headerSubtitle}>Manage supplier records</Paragraph>
        </View>

        <Searchbar
          placeholder="Search suppliers..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchbar}
          icon="account-search"
        />

        <FlatList
          data={suppliers}
          renderItem={renderItem}
          keyExtractor={(item) => item._id}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          onEndReachedThreshold={0.3}
          onEndReached={loadMore}
          ListFooterComponent={renderFooter}
        />

        <FAB style={styles.fab} icon="plus" onPress={() => navigation.navigate('AddSupplier')} label="Add Supplier" color="#FFFFFF" labelStyle={{ color: '#FFFFFF' }} />
      </View>
    </View>
  );
};

const createStyles = (colors: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1, padding: 16 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
  header: { marginBottom: 24 },
  headerTitle: { fontSize: 24, fontWeight: 'bold', marginBottom: 4, color: colors.text },
  headerSubtitle: { fontSize: 16, color: colors.textSecondary },
  searchbar: { marginBottom: 16, elevation: 2, borderRadius: 12, backgroundColor: colors.card },
  listContainer: { paddingBottom: 80 },
  card: { marginBottom: 16, elevation: 2, borderRadius: 12, backgroundColor: colors.card },
  name: { fontSize: 18, fontWeight: 'bold', marginBottom: 4, color: colors.text },
  secondary: { color: colors.textSecondary, marginBottom: 2 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: { backgroundColor: colors.primary + '30' },
  fab: { position: 'absolute', margin: 16, right: 0, bottom: 0, borderRadius: 28, backgroundColor: colors.primary },
  footerLoader: { paddingVertical: 12 },
});

export default SuppliersScreen;
