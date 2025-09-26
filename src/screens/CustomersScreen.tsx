import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  Button,
  Searchbar,
  FAB,
  useTheme,
  ActivityIndicator,
  IconButton,
  Chip,
  Avatar,
} from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { showMessage } from 'react-native-flash-message';
import apiService, { Customer } from '../services/api';
import Header from '../components/Header';
import { useTheme as useAppTheme } from '../contexts/ThemeContext';

const PAGE_SIZE = 20;

const CustomersScreen = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const theme = useTheme();
  const navigation = useNavigation();
  const { colors } = useAppTheme();

  useEffect(() => {
    fetchCustomers(1, true);
  }, []);

  const fetchCustomers = async (pageToLoad = 1, replace = false) => {
    try {
      if (pageToLoad === 1) setLoading(true);
      const response = await apiService.getCustomers(pageToLoad, PAGE_SIZE);
      if (response.success) {
        const nextData = replace ? response.data : [...customers, ...response.data];
        setCustomers(nextData);
        const totalPages = response.pagination?.totalPages || (response.data.length < PAGE_SIZE ? pageToLoad : pageToLoad + 1);
        setHasMore(pageToLoad < totalPages && response.data.length === PAGE_SIZE);
        setPage(pageToLoad);
      }
    } catch (error) {
      showMessage({
        message: 'Error',
        description: 'Failed to fetch customers',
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
    await fetchCustomers(1, true);
  };

  const loadMore = useCallback(() => {
    if (loading || loadingMore || !hasMore) return;
    setLoadingMore(true);
    fetchCustomers(page + 1);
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

  const renderCustomerItem = ({ item }: { item: Customer }) => {
    const initials = (item.ename || item.uname || 'U')
      .split(' ')
      .map((p) => p.charAt(0).toUpperCase())
      .slice(0, 2)
      .join('');

    return (
      <TouchableOpacity
        onPress={() => navigation.navigate('CustomerDetails', { customerId: item._id })}
        activeOpacity={0.9}
      >
        <Card style={styles.customerCard}>
          <Card.Content>
            <View style={styles.customerHeader}>
              <View style={styles.headerLeft}>
                <Avatar.Text size={36} label={initials} style={styles.avatar} />
                <View>
                  <Title style={styles.customerName}>{item.ename}</Title>
                  {item.uname && <Paragraph style={styles.customerUname}>{item.uname}</Paragraph>}
                </View>
              </View>
              <IconButton
                icon="chevron-right"
                size={18}
                iconColor={colors.textSecondary}
                onPress={() => navigation.navigate('CustomerDetails', { customerId: item._id })}
              />
            </View>
            {item.email && <Paragraph style={styles.customerEmail}>{item.email}</Paragraph>}
            {item.number && <Paragraph style={styles.customerPhone}>{item.number}</Paragraph>}
            {item.trn && <Paragraph style={styles.customerTrn}>TRN: {item.trn}</Paragraph>}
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
      <Header title="Customers" />
      <View style={styles.content}>
        <View style={styles.header}>
          <Title style={styles.headerTitle}>Customer Management</Title>
          <Paragraph style={styles.headerSubtitle}>
            Manage your customer information and relationships
          </Paragraph>
        </View>

        <Searchbar
          placeholder="Search customers by name, email, or phone..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchbar}
          icon="magnify"
        />

        <View style={styles.statsRow}>
          <Card style={styles.infoCard}>
            <Card.Content style={styles.infoContent}>
              <Avatar.Icon size={28} icon="account-group" style={styles.infoIcon} />
              <View>
                <Paragraph style={styles.infoLabel}>Total Customers</Paragraph>
                <Title style={styles.infoValue}>{customers.length}</Title>
              </View>
            </Card.Content>
          </Card>
        </View>

        <FlatList
          data={customers}
          renderItem={renderCustomerItem}
          keyExtractor={(item) => item._id}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          onEndReachedThreshold={0.3}
          onEndReached={loadMore}
          ListFooterComponent={renderFooter}
        />

        <FAB
          style={styles.fab}
          icon="plus"
          color="#FFFFFF"
          labelStyle={{ color: '#FFFFFF' }}
          onPress={() => navigation.navigate('AddCustomer')}
          label="Add Customer"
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
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
    color: colors.text,
  },
  headerSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  searchbar: {
    marginTop: 12,
    marginBottom: 16,
    elevation: 3,
    borderRadius: 24,
    backgroundColor: colors.card,
  },
  statsRow: {
    marginBottom: 16,
    flexDirection: 'row',
    gap: 12,
  },
  infoCard: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 12,
    elevation: 2,
  },
  infoContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  infoIcon: {
    backgroundColor: colors.primary + '20',
  },
  infoLabel: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  infoValue: {
    color: colors.text,
    fontSize: 18,
    fontWeight: 'bold',
  },
  listContainer: {
    paddingBottom: 80, // Space for FAB
  },
  customerCard: {
    marginBottom: 12,
    elevation: 2,
    borderRadius: 12,
    backgroundColor: colors.card,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
  },
  customerName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
  },
  customerEmail: {
    color: colors.textSecondary,
    marginBottom: 2,
  },
  customerPhone: {
    color: colors.textSecondary,
    marginBottom: 2,
  },
  customerUname: {
    color: colors.textSecondary,
    marginTop: -2,
  },
  customerTrn: {
    color: colors.textSecondary,
    marginBottom: 2,
  },
  customerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatar: {
    backgroundColor: colors.primary + '30',
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    borderRadius: 28,
    backgroundColor: colors.primary,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.16,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
  },
  footerLoader: {
    paddingVertical: 12,
  },
});

export default CustomersScreen;
