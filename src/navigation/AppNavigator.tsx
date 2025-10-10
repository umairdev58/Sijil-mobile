import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { useAuth } from '../contexts/AuthContext';

import LoginScreen from '../screens/LoginScreen';
import DashboardScreen from '../screens/DashboardScreen';
import CustomersScreen from '../screens/CustomersScreen';
import CustomerDetailsScreen from '../screens/CustomerDetailsScreen';
import AddCustomerScreen from '../screens/AddCustomerScreen';
import SalesScreen from '../screens/SalesScreen';
import SaleDetailsScreen from '../screens/SaleDetailsScreen';
import AddSaleScreen from '../screens/AddSaleScreen';
import CustomerOutstandingScreen from '../screens/CustomerOutstandingScreen';
import CustomerTransactionsPage from '../screens/CustomerTransactionsScreen';
import ContainerStatementsScreen from '../screens/ContainerStatementsScreen';
import ContainerStatementDetailsScreen from '../screens/ContainerStatementDetailsScreen';
import PurchasesScreen from '../screens/PurchasesScreen';
import SettingsScreen from '../screens/SettingsScreen';
import SuppliersScreen from '../screens/SuppliersScreen';
import AddSupplierScreen from '../screens/AddSupplierScreen';
import SupplierDetailsScreen from '../screens/SupplierDetailsScreen';

// New screens
import DailyLedgerScreen from '../screens/DailyLedgerScreen';
import FreightInvoicesScreen from '../screens/FreightInvoicesScreen';
import TransportInvoicesScreen from '../screens/TransportInvoicesScreen';
import DubaiTransportInvoicesScreen from '../screens/DubaiTransportInvoicesScreen';
import DubaiClearanceInvoicesScreen from '../screens/DubaiClearanceInvoicesScreen';

const Stack = createStackNavigator();

const AppNavigator = () => {
  const { isAuthenticated, loading } = useAuth();

  // Debug logging
  console.log('🧭 NAVIGATION DEBUG: AppNavigator rendered', {
    isAuthenticated,
    loading,
    willShowLogin: !isAuthenticated,
    willShowDashboard: isAuthenticated
  });

  if (loading) {
    console.log('⏳ NAVIGATION DEBUG: Still loading, showing nothing');
    return null; // Or a loading screen
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {isAuthenticated ? (
        <>
          <Stack.Screen name="Dashboard" component={DashboardScreen} />
          <Stack.Screen name="Customers" component={CustomersScreen} />
          <Stack.Screen name="Suppliers" component={SuppliersScreen} />
          <Stack.Screen name="Sales" component={SalesScreen} />
          <Stack.Screen name="Purchases" component={PurchasesScreen} />
          <Stack.Screen name="CustomerOutstanding" component={CustomerOutstandingScreen} />
          <Stack.Screen name="DailyLedger" component={DailyLedgerScreen} />
          <Stack.Screen name="FreightInvoices" component={FreightInvoicesScreen} />
          <Stack.Screen name="TransportInvoices" component={TransportInvoicesScreen} />
          <Stack.Screen name="DubaiTransportInvoices" component={DubaiTransportInvoicesScreen} />
          <Stack.Screen name="DubaiClearanceInvoices" component={DubaiClearanceInvoicesScreen} />
          <Stack.Screen name="Settings" component={SettingsScreen} />
          <Stack.Screen name="CustomerDetails" component={CustomerDetailsScreen} />
          <Stack.Screen name="CustomerTransactions" component={CustomerTransactionsPage} />
          <Stack.Screen name="ContainerStatements" component={ContainerStatementsScreen} />
          <Stack.Screen name="ContainerStatementDetails" component={ContainerStatementDetailsScreen} />
          <Stack.Screen name="AddCustomer" component={AddCustomerScreen} />
          <Stack.Screen name="SaleDetails" component={SaleDetailsScreen} />
          <Stack.Screen name="AddSale" component={AddSaleScreen} />
          <Stack.Screen name="AddSupplier" component={AddSupplierScreen} />
          <Stack.Screen name="SupplierDetails" component={SupplierDetailsScreen} />
        </>
      ) : (
        <Stack.Screen name="Login" component={LoginScreen} />
      )}
    </Stack.Navigator>
  );
};

export default AppNavigator;
