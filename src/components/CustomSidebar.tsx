import React from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  Dimensions,
  Modal,
  ScrollView,
  TouchableWithoutFeedback,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

const { width } = Dimensions.get('window');
const sidebarWidth = width * 0.85;

interface CustomSidebarProps {
  visible: boolean;
  onClose: () => void;
  navigation: any;
}

const CustomSidebar: React.FC<CustomSidebarProps> = ({ visible, onClose, navigation }) => {
  const { user, logout } = useAuth();
  const { colors } = useTheme();

  const menuItems = [
    { name: 'Dashboard', icon: 'view-dashboard', screen: 'Dashboard', color: colors.primary, category: 'main' },
    { name: 'Customers', icon: 'account-group', screen: 'Customers', color: colors.secondary, category: 'main' },
    { name: 'Suppliers', icon: 'truck', screen: 'Suppliers', color: colors.primary, category: 'main' },
    { name: 'Sales', icon: 'cash-register', screen: 'Sales', color: colors.secondary, category: 'main' },
    { name: 'Purchases', icon: 'shopping', screen: 'Purchases', color: colors.error, category: 'main' },
    { name: 'Outstanding', icon: 'alert-circle', screen: 'CustomerOutstanding', color: colors.error, category: 'main' },
    { name: 'Container Statements', icon: 'file-document-outline', screen: 'ContainerStatements', color: colors.secondary, category: 'reports' },
    { name: 'Daily Ledger', icon: 'book-open', screen: 'DailyLedger', color: colors.primary, category: 'reports' },
    { name: 'Freight', icon: 'truck-delivery', screen: 'FreightInvoices', color: colors.secondary, category: 'reports' },
    { name: 'Transport', icon: 'truck-fast', screen: 'TransportInvoices', color: colors.primary, category: 'reports' },
    { name: 'Dubai Transport', icon: 'truck-check', screen: 'DubaiTransportInvoices', color: colors.secondary, category: 'reports' },
    { name: 'Dubai Clearance', icon: 'truck-remove', screen: 'DubaiClearanceInvoices', color: colors.error, category: 'reports' },
    { name: 'Settings', icon: 'cog', screen: 'Settings', color: colors.onSurfaceVariant, category: 'other' },
  ];

  const handleNavigation = (screen: string) => {
    navigation.navigate(screen);
    onClose();
  };

  const handleLogout = () => {
    logout();
    onClose();
  };

  const renderMenuSection = (title: string, items: any[]) => (
    <View style={styles.menuSection}>
      <Text style={[styles.sectionTitle, { color: colors.onSurfaceVariant }]}>{title}</Text>
      {items.map((item, index) => (
        <TouchableOpacity
          key={index}
          style={[styles.menuItem, { backgroundColor: colors.surface }]}
          onPress={() => handleNavigation(item.screen)}
          activeOpacity={0.7}
        >
          <View style={[styles.menuIconContainer, { backgroundColor: item.color + '20' }]}>
            <MaterialCommunityIcons 
              name={item.icon as any} 
              size={22} 
              color={item.color}
            />
          </View>
          <Text style={[styles.menuText, { color: colors.onSurface }]}>
            {item.name}
          </Text>
          <MaterialCommunityIcons 
            name="chevron-right" 
            size={20} 
            color={colors.onSurfaceVariant} 
          />
        </TouchableOpacity>
      ))}
    </View>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={[styles.sidebar, { backgroundColor: colors.background }]}>
              {/* Modern Header with Gradient */}
              <LinearGradient
                colors={[colors.primary, colors.secondary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.headerGradient}
              >
                <View style={styles.headerContent}>
                  <View style={styles.avatarContainer}>
                    <View style={[styles.avatar, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
                      <Text style={styles.avatarText}>
                        {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                      </Text>
                    </View>
                    <View style={styles.onlineIndicator} />
                  </View>
                  <View style={styles.userInfo}>
                    <Text style={styles.userName}>{user?.name || 'User'}</Text>
                    <Text style={styles.userRole}>{user?.role || 'Administrator'}</Text>
                    <View style={styles.statusContainer}>
                      <View style={styles.statusDot} />
                      <Text style={styles.statusText}>Online</Text>
                    </View>
                  </View>
                  <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                    <MaterialCommunityIcons name="close" size={24} color="white" />
                  </TouchableOpacity>
                </View>
              </LinearGradient>

              {/* Modern Menu Items */}
              <ScrollView 
                style={styles.menuContainer}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.menuContent}
              >
                {renderMenuSection('Main Menu', menuItems.filter(item => item.category === 'main'))}
                {renderMenuSection('Reports', menuItems.filter(item => item.category === 'reports'))}
                {renderMenuSection('Other', menuItems.filter(item => item.category === 'other'))}
              </ScrollView>

              {/* Modern Logout Button */}
              <View style={[styles.footer, { backgroundColor: colors.surface }]}>
                <TouchableOpacity 
                  style={[styles.logoutButton, { backgroundColor: colors.surface, borderColor: colors.outline }]} 
                  onPress={handleLogout}
                  activeOpacity={0.7}
                >
                  <View style={[styles.logoutIconContainer, { backgroundColor: colors.onSurfaceVariant }]}>
                    <MaterialCommunityIcons name="logout" size={20} color="white" />
                  </View>
                  <Text style={[styles.logoutText, { color: colors.onSurfaceVariant }]}>Sign Out</Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    flexDirection: 'row',
  },
  sidebar: {
    width: sidebarWidth,
    height: '100%',
  },
  headerGradient: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 15,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  avatarText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 1,
    right: 1,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#10b981',
    borderWidth: 2,
    borderColor: 'white',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 2,
  },
  userRole: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 4,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10b981',
    marginRight: 4,
  },
  statusText: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '500',
  },
  closeButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  menuContainer: {
    flex: 1,
    paddingTop: 20,
  },
  menuContent: {
    paddingBottom: 20,
  },
  menuSection: {
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
    marginLeft: 4,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 8,
    borderRadius: 12,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  menuIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  menuText: {
    fontSize: 16,
    fontWeight: '500',
    flex: 1,
  },
  footer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  logoutIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '500',
    flex: 1,
  },
});

export default CustomSidebar;