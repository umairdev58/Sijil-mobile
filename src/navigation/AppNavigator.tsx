import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { createDrawerNavigator } from '@react-navigation/drawer';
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
import PurchasesScreen from '../screens/PurchasesScreen';
import SettingsScreen from '../screens/SettingsScreen';
import DrawerContent from '../components/DrawerContent';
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
const Drawer = createDrawerNavigator();

const MainDrawer = () => {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <DrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Drawer.Screen name="Dashboard" component={DashboardScreen} />
      <Drawer.Screen name="Customers" component={CustomersScreen} />
      <Drawer.Screen name="Suppliers" component={SuppliersScreen} />
      <Drawer.Screen name="Sales" component={SalesScreen} />
      <Drawer.Screen name="Purchases" component={PurchasesScreen} />
      <Drawer.Screen name="CustomerOutstanding" component={CustomerOutstandingScreen} />
      <Drawer.Screen name="DailyLedger" component={DailyLedgerScreen} />
      <Drawer.Screen name="FreightInvoices" component={FreightInvoicesScreen} />
      <Drawer.Screen name="TransportInvoices" component={TransportInvoicesScreen} />
      <Drawer.Screen name="DubaiTransportInvoices" component={DubaiTransportInvoicesScreen} />
      <Drawer.Screen name="DubaiClearanceInvoices" component={DubaiClearanceInvoicesScreen} />
      <Drawer.Screen name="Settings" component={SettingsScreen} />
    </Drawer.Navigator>
  );
};

const AppNavigator = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return null; // Or a loading screen
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {isAuthenticated ? (
        <>
          <Stack.Screen name="Main" component={MainDrawer} />
          <Stack.Screen name="CustomerDetails" component={CustomerDetailsScreen} />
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
