import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Dimensions,
} from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  ActivityIndicator,
  Chip,
  Button,
  IconButton,
} from 'react-native-paper';
import { LineChart, PieChart } from 'react-native-chart-kit';
import { showMessage } from 'react-native-flash-message';
import apiService from '../services/api';
import Header from '../components/Header';
import { useTheme } from '../contexts/ThemeContext';

const { width } = Dimensions.get('window');

const DashboardScreen = () => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [dateRange, setDateRange] = useState('7days');
  const [outstandingCustomers, setOutstandingCustomers] = useState<any[]>([]);
  const [salesTrendData, setSalesTrendData] = useState<any[]>([]);
  const { colors } = useTheme();


  useEffect(() => {
    fetchDashboardData();
  }, [dateRange]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Calculate date range based on selected option
      const now = new Date();
      let startDate = new Date();
      
      switch (dateRange) {
        case '7days':
          startDate.setDate(now.getDate() - 7);
          break;
        case '1month':
          startDate.setMonth(now.getMonth() - 1);
          break;
        case 'ytd':
          startDate = new Date(now.getFullYear(), 0, 1);
          break;
        default:
          startDate.setDate(now.getDate() - 7);
      }
      
      const [statsResponse, outstandingResponse, salesResponse] = await Promise.all([
        apiService.getSalesStatistics(),
        apiService.getCustomerOutstanding({
          page: 1,
          limit: 3,
          sortBy: 'totalOutstanding',
          sortOrder: 'desc'
        }),
        apiService.getSales(1, 1000) // Get all sales for trend analysis
      ]);
      
      if (statsResponse.success && statsResponse.data) {
        setStats(statsResponse.data);
      }
      
      if (outstandingResponse.success && outstandingResponse.data) {
        console.log('Outstanding customers data:', outstandingResponse.data);
        setOutstandingCustomers(outstandingResponse.data);
      }
      
      if (salesResponse.success && salesResponse.data) {
        // Process sales data for trend chart
        const processedData = processSalesTrendData(salesResponse.data, startDate, now);
        setSalesTrendData(processedData);
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      showMessage({
        message: 'Error',
        description: 'Failed to load dashboard data',
        type: 'danger',
      });
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchDashboardData();
    setRefreshing(false);
  };

  const processSalesTrendData = (sales: any[], startDate: Date, endDate: Date) => {
    // Filter sales within the date range
    const filteredSales = sales.filter(sale => {
      const saleDate = new Date(sale.invoiceDate);
      return saleDate >= startDate && saleDate <= endDate;
    });

    // Group sales by date
    const salesByDate: { [key: string]: number } = {};
    
    filteredSales.forEach(sale => {
      const date = new Date(sale.invoiceDate).toISOString().split('T')[0];
      salesByDate[date] = (salesByDate[date] || 0) + sale.amount;
    });

    // Create data points for chart
    const dataPoints = [];
    const labels = [];
    
    if (dateRange === '7days') {
      // Last 7 days
      for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        const label = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        
        labels.push(label);
        dataPoints.push(salesByDate[dateStr] || 0);
      }
    } else if (dateRange === '1month') {
      // Last 30 days
      for (let i = 29; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        const label = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        
        labels.push(label);
        dataPoints.push(salesByDate[dateStr] || 0);
      }
    } else if (dateRange === 'ytd') {
      // Year to date - monthly data
      const currentMonth = new Date().getMonth();
      for (let i = 0; i <= currentMonth; i++) {
        const date = new Date(new Date().getFullYear(), i, 1);
        const monthName = date.toLocaleDateString('en-US', { month: 'short' });
        
        // Calculate total for this month
        let monthTotal = 0;
        filteredSales.forEach(sale => {
          const saleDate = new Date(sale.invoiceDate);
          if (saleDate.getMonth() === i && saleDate.getFullYear() === new Date().getFullYear()) {
            monthTotal += sale.amount;
          }
        });
        
        labels.push(monthName);
        dataPoints.push(monthTotal);
      }
    }

    return { labels, dataPoints };
  };

  const styles = createStyles(colors);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const chartData = {
    labels: salesTrendData.labels || ['No Data'],
    datasets: [
      {
        data: salesTrendData.dataPoints || [0],
        color: (opacity = 1) => `${colors.primary}${Math.round(opacity * 255).toString(16).padStart(2, '0')}`,
        strokeWidth: 2,
      },
    ],
  };

  const pieData = [
    {
      name: 'Paid',
      population: stats?.paidCount || stats?.paid || 0,
      color: colors.success,
      legendFontColor: colors.onSurfaceVariant,
    },
    {
      name: 'Unpaid',
      population: stats?.unpaidCount || stats?.unpaid || 0,
      color: colors.info,
      legendFontColor: colors.onSurfaceVariant,
    },
    {
      name: 'Partially Paid',
      population: stats?.partiallyPaidCount || stats?.partially_paid || stats?.partial || 0,
      color: colors.warning,
      legendFontColor: colors.onSurfaceVariant,
    },
    {
      name: 'Overdue',
      population: stats?.overdueCount || stats?.overdue || 0,
      color: colors.error,
      legendFontColor: colors.onSurfaceVariant,
    },
  ];

  return (
    <View style={styles.container}>
      <Header title="Dashboard" />
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.content}>
          <View style={styles.header}>
            <Title style={styles.headerTitle}>Dashboard Overview</Title>
            <View style={styles.dateRangeContainer}>
              <Chip
                mode={dateRange === '7days' ? 'flat' : 'outlined'}
                onPress={() => setDateRange('7days')}
                style={[
                  styles.dateChip,
                  dateRange === '7days' ? styles.dateChipSelected : styles.dateChipUnselected
                ]}
                textStyle={[
                  dateRange === '7days' ? styles.dateChipTextSelected : styles.dateChipTextUnselected
                ]}
                selected={dateRange === '7days'}
              >
                Last 7 Days
              </Chip>
              <Chip
                mode={dateRange === '1month' ? 'flat' : 'outlined'}
                onPress={() => setDateRange('1month')}
                style={[
                  styles.dateChip,
                  dateRange === '1month' ? styles.dateChipSelected : styles.dateChipUnselected
                ]}
                textStyle={[
                  dateRange === '1month' ? styles.dateChipTextSelected : styles.dateChipTextUnselected
                ]}
                selected={dateRange === '1month'}
              >
                Last Month
              </Chip>
              <Chip
                mode={dateRange === 'ytd' ? 'flat' : 'outlined'}
                onPress={() => setDateRange('ytd')}
                style={[
                  styles.dateChip,
                  dateRange === 'ytd' ? styles.dateChipSelected : styles.dateChipUnselected
                ]}
                textStyle={[
                  dateRange === 'ytd' ? styles.dateChipTextSelected : styles.dateChipTextUnselected
                ]}
                selected={dateRange === 'ytd'}
              >
                YTD
              </Chip>
            </View>
        </View>

      <View style={styles.statsContainer}>
        <Card style={styles.statCard}>
          <Card.Content>
            <Title style={styles.statValue}>
              AED {stats?.totalSales?.toLocaleString() || 0}
            </Title>
            <Paragraph style={styles.statLabel}>Total Sales</Paragraph>
          </Card.Content>
        </Card>

        <Card style={styles.statCard}>
          <Card.Content>
            <Title style={styles.statValue}>
              AED {stats?.totalOutstanding?.toLocaleString() || 0}
            </Title>
            <Paragraph style={styles.statLabel}>Outstanding</Paragraph>
          </Card.Content>
        </Card>

        <Card style={styles.statCard}>
          <Card.Content>
            <Title style={styles.statValue}>{stats?.totalCount || 0}</Title>
            <Paragraph style={styles.statLabel}>Total Invoices</Paragraph>
          </Card.Content>
        </Card>
      </View>

      <Card style={styles.chartCard}>
        <Card.Content>
          <Title style={styles.chartTitle}>Sales Trend ({dateRange === '7days' ? 'Last 7 Days' : dateRange === '1month' ? 'Last Month' : 'Year to Date'})</Title>
          {salesTrendData.labels && salesTrendData.labels.length > 0 ? (
            <View style={styles.chartOuter}>
              <LineChart
                data={chartData}
                width={width - 64}
                height={220}
                chartConfig={{
                  backgroundColor: colors.surface,
                  backgroundGradientFrom: colors.surface,
                  backgroundGradientTo: colors.surface,
                  decimalPlaces: 0,
                  color: (opacity = 1) => `${colors.primary}${Math.round(opacity * 255).toString(16).padStart(2, '0')}`,
                  labelColor: (opacity = 1) => `${colors.onSurface}${Math.round(opacity * 255).toString(16).padStart(2, '0')}`,
                  style: {
                    borderRadius: 16,
                  },
                  propsForLabels: {
                    fontSize: 10,
                  },
                }}
                bezier
                style={styles.chart}
                fromZero
              />
            </View>
          ) : (
            <View style={styles.noChartData}>
              <Paragraph style={styles.noData}>No sales data available for selected period</Paragraph>
            </View>
          )}
        </Card.Content>
      </Card>

      <Card style={styles.chartCard}>
        <Card.Content>
          <Title style={styles.chartTitle}>Invoice Status</Title>
          <View style={styles.chartOuter}>
            <PieChart
              data={pieData}
              width={width - 96}
              height={180}
              chartConfig={{
                color: (opacity = 1) => `${colors.onSurface}${Math.round(opacity * 255).toString(16).padStart(2, '0')}`,
              }}
              accessor="population"
              backgroundColor="transparent"
              paddingLeft="8"
              style={styles.chart}
            />
          </View>
        </Card.Content>
      </Card>

      <Card style={styles.chartCard}>
        <Card.Content>
          <Title style={styles.chartTitle}>Top 3 Customers with Outstanding Dues</Title>
          <View style={styles.outstandingContainer}>
            {outstandingCustomers.map((customer, index) => (
              <View key={customer._id || index} style={[styles.outstandingItem, { backgroundColor: colors.surface, borderColor: colors.outline }]}> 
                <View style={styles.outstandingLeft}> 
                  <View style={[styles.avatar, { backgroundColor: colors.primary + '22' }]}> 
                    <Title style={[styles.avatarText, { color: colors.primary }]}>
                      {(customer.customerName || customer.customer || 'U').charAt(0).toUpperCase()}
                    </Title>
                  </View>
                  <View style={styles.customerInfo}>
                    <Title style={styles.customerName}>
                      {customer.customerName || customer._id || customer.customer || 'Unknown Customer'}
                    </Title>
                    <Paragraph style={styles.customerEmail}>
                      {customer.invoiceCount || 0} invoices
                    </Paragraph>
                  </View>
                </View>
                <View style={styles.amountInfo}>
                  <Title style={styles.outstandingAmount}>
                    AED {customer.totalOutstanding?.toLocaleString() || '0'}
                  </Title>
                  <Chip 
                    mode="flat"
                    style={[
                      styles.statusChip,
                      customer.status === 'overdue' && styles.overdueBg,
                      customer.status === 'partially_paid' && styles.partiallyPaidBg,
                      customer.status === 'unpaid' && styles.unpaidBg,
                    ]}
                    textStyle={[
                      styles.statusChipText,
                      customer.status === 'overdue' && { color: colors.error },
                      customer.status === 'partially_paid' && { color: colors.warning },
                      customer.status === 'unpaid' && { color: colors.info },
                    ]}
                  >
                    {(customer.status || 'unpaid').replace('_', ' ').toUpperCase()}
                  </Chip>
                </View>
              </View>
            ))}
            {outstandingCustomers.length === 0 && (
              <Paragraph style={styles.noData}>No outstanding customers</Paragraph>
            )}
          </View>
        </Card.Content>
      </Card>
        </View>
      </ScrollView>
    </View>
  );
};

const createStyles = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  content: {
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
    marginBottom: 16,
    color: colors.onSurface,
  },
  dateRangeContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  dateChip: {
    marginRight: 8,
  },
  dateChipSelected: {
    backgroundColor: colors.primary,
  },
  dateChipUnselected: {
    backgroundColor: colors.surface,
    borderColor: colors.primary,
  },
  dateChipTextSelected: {
    color: colors.onPrimary,
  },
  dateChipTextUnselected: {
    color: colors.primary,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    elevation: 2,
    backgroundColor: colors.surface,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    color: colors.onSurface,
  },
  statLabel: {
    textAlign: 'center',
    marginTop: 4,
    color: colors.onSurfaceVariant,
  },
  chartCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    elevation: 2,
    backgroundColor: colors.surface,
    borderRadius: 12,
    overflow: 'hidden',
  },
  chartTitle: {
    marginBottom: 16,
    color: colors.onSurface,
  },
  chartOuter: {
    overflow: 'hidden',
    borderRadius: 12,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
    alignSelf: 'center',
  },
  outstandingContainer: {
    maxHeight: 500,
    paddingBottom: 8,
    paddingTop: 4,
  },
  outstandingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: 12,
    marginBottom: 10,
  },
  outstandingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 14,
    fontWeight: '700',
  },
  customerInfo: {
    flex: 1,
  },
  customerName: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.onSurface,
  },
  customerEmail: {
    fontSize: 12,
    color: colors.onSurfaceVariant,
  },
  amountInfo: {
    alignItems: 'flex-end',
    gap: 6,
  },
  outstandingAmount: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.error,
  },
  invoiceCount: {
    fontSize: 12,
    color: colors.onSurfaceVariant,
  },
  noData: {
    textAlign: 'center',
    color: colors.onSurfaceVariant,
    fontStyle: 'italic',
  },
  noChartData: {
    height: 220,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusContainer: {
    marginTop: 8,
  },
  statusChip: {
    alignSelf: 'flex-end',
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 10,
  },
  overdueBg: {
    backgroundColor: colors.error + '18',
  },
  partiallyPaidBg: {
    backgroundColor: colors.warning + '18',
  },
  unpaidBg: {
    backgroundColor: colors.info + '18',
  },
  statusChipText: {
    fontSize: 10,
    lineHeight: 12,
    fontWeight: '700',
  },
});

export default DashboardScreen;
