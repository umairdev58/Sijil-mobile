import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
} from 'react-native';
import {
  DrawerContentScrollView,
  DrawerItem,
  DrawerItemList,
} from '@react-navigation/drawer';
import {
  Avatar,
  Title,
  Caption,
  Paragraph,
  Drawer,
} from 'react-native-paper';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import {
  MaterialCommunityIcons,
  MaterialIcons,
} from '@expo/vector-icons';

const DrawerContent = (props: any) => {
  const { user } = useAuth();
  const { colors } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <DrawerContentScrollView {...props}>
        <View style={styles.userInfoSection}>
          <View style={styles.userInfo}>
            <Avatar.Text
              size={50}
              label={user?.name?.charAt(0)?.toUpperCase() || 'U'}
              style={styles.avatar}
            />
            <View style={styles.userDetails}>
              <Title style={[styles.title, { color: colors.onSurface }]}>{user?.name || 'User'}</Title>
              <Caption style={[styles.caption, { color: colors.onSurfaceVariant }]}>{user?.role || 'Administrator'}</Caption>
            </View>
          </View>
        </View>

                       <Drawer.Section style={styles.drawerSection}>
                 <Paragraph style={[styles.sectionTitle, { color: colors.onSurfaceVariant }]}>Navigation</Paragraph>
                 <DrawerItem
                   icon={({ color, size }) => (
                     <MaterialCommunityIcons name="view-dashboard" color={colors.onSurface} size={size} />
                   )}
                   label="Dashboard"
                   labelStyle={{ color: colors.onSurface }}
                   onPress={() => props.navigation.navigate('Dashboard')}
                 />
                 <DrawerItem
                   icon={({ color, size }) => (
                     <MaterialCommunityIcons name="account-group" color={colors.onSurface} size={size} />
                   )}
                   label="Customers"
                   labelStyle={{ color: colors.onSurface }}
                   onPress={() => props.navigation.navigate('Customers')}
                 />
                 <DrawerItem
                   icon={({ color, size }) => (
                     <MaterialCommunityIcons name="shopping" color={colors.onSurface} size={size} />
                   )}
                   label="Sales"
                   labelStyle={{ color: colors.onSurface }}
                   onPress={() => props.navigation.navigate('Sales')}
                 />
                 <DrawerItem
                   icon={({ color, size }) => (
                     <MaterialCommunityIcons name="cart" color={colors.onSurface} size={size} />
                   )}
                   label="Purchases"
                   labelStyle={{ color: colors.onSurface }}
                   onPress={() => props.navigation.navigate('Purchases')}
                 />
                 <DrawerItem
                   icon={({ color, size }) => (
                     <MaterialCommunityIcons name="receipt" color={colors.onSurface} size={size} />
                   )}
                   label="Customer Outstanding"
                   labelStyle={{ color: colors.onSurface }}
                   onPress={() => props.navigation.navigate('CustomerOutstanding')}
                 />
                 <DrawerItem
                   icon={({ color, size }) => (
                     <MaterialCommunityIcons name="truck" color={colors.onSurface} size={size} />
                   )}
                   label="Suppliers"
                   labelStyle={{ color: colors.onSurface }}
                   onPress={() => props.navigation.navigate('Suppliers')}
                 />
                 
                 {/* New sections */}
                 <Paragraph style={[styles.sectionTitle, { color: colors.onSurfaceVariant, marginTop: 20 }]}>Daily Ledger</Paragraph>
                 <DrawerItem
                   icon={({ color, size }) => (
                     <MaterialCommunityIcons name="book-open-variant" color={colors.onSurface} size={size} />
                   )}
                   label="Daily Ledger"
                   labelStyle={{ color: colors.onSurface }}
                   onPress={() => props.navigation.navigate('DailyLedger')}
                 />
                 
                 <Paragraph style={[styles.sectionTitle, { color: colors.onSurfaceVariant, marginTop: 20 }]}>Pakistan Operations</Paragraph>
                 <DrawerItem
                   icon={({ color, size }) => (
                     <MaterialCommunityIcons name="truck-delivery" color={colors.onSurface} size={size} />
                   )}
                   label="Freight Invoices"
                   labelStyle={{ color: colors.onSurface }}
                   onPress={() => props.navigation.navigate('FreightInvoices')}
                 />
                 <DrawerItem
                   icon={({ color, size }) => (
                     <MaterialCommunityIcons name="truck" color={colors.onSurface} size={size} />
                   )}
                   label="Transport Invoices"
                   labelStyle={{ color: colors.onSurface }}
                   onPress={() => props.navigation.navigate('TransportInvoices')}
                 />
                 
                 <Paragraph style={[styles.sectionTitle, { color: colors.onSurfaceVariant, marginTop: 20 }]}>Dubai Operations</Paragraph>
                 <DrawerItem
                   icon={({ color, size }) => (
                     <MaterialCommunityIcons name="truck-fast" color={colors.onSurface} size={size} />
                   )}
                   label="Dubai Transport"
                   labelStyle={{ color: colors.onSurface }}
                   onPress={() => props.navigation.navigate('DubaiTransportInvoices')}
                 />
                 <DrawerItem
                   icon={({ color, size }) => (
                     <MaterialCommunityIcons name="file-document" color={colors.onSurface} size={size} />
                   )}
                   label="Dubai Clearance"
                   labelStyle={{ color: colors.onSurface }}
                   onPress={() => props.navigation.navigate('DubaiClearanceInvoices')}
                 />
                 
                 <DrawerItem
                   icon={({ color, size }) => (
                     <MaterialCommunityIcons name="cog" color={colors.onSurface} size={size} />
                   )}
                   label="Settings"
                   labelStyle={{ color: colors.onSurface }}
                   onPress={() => props.navigation.navigate('Settings')}
                 />
               </Drawer.Section>

        
      </DrawerContentScrollView>

      
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  userInfoSection: {
    paddingLeft: 20,
    paddingVertical: 20,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    marginRight: 15,
  },
  userDetails: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    marginTop: 3,
    fontWeight: 'bold',
  },
  caption: {
    fontSize: 14,
    lineHeight: 14,
  },
  drawerSection: {
    marginTop: 15,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 16,
    marginBottom: 8,
  },
  
});

export default DrawerContent;
