import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  Button,
  List,
  Switch,
  Divider,
  Avatar,
} from 'react-native-paper';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { showMessage } from 'react-native-flash-message';
import Header from '../components/Header';

const SettingsScreen = () => {
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const { user, logout } = useAuth();
  const { isDarkMode, toggleTheme, colors } = useTheme();
  const styles = createStyles(colors);

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await logout();
            showMessage({
              message: 'Success',
              description: 'Logged out successfully',
              type: 'success',
            });
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Header title="Settings" />
      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
          <View style={styles.header}>
            <Title style={styles.headerTitle}>Account Settings</Title>
            <Paragraph style={styles.headerSubtitle}>
              Manage your account and preferences
            </Paragraph>
          </View>

      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.sectionTitle}>Profile</Title>
          <View style={styles.profileSection}>
            <Avatar.Text
              size={60}
              label={user?.name?.charAt(0)?.toUpperCase() || 'U'}
              style={styles.avatar}
            />
            <View style={styles.profileInfo}>
              <Title style={styles.userName}>{user?.name || 'User'}</Title>
              <Paragraph style={styles.userEmail}>{user?.email || 'user@example.com'}</Paragraph>
              <Paragraph style={styles.userRole}>{user?.role || 'Administrator'}</Paragraph>
            </View>
          </View>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.sectionTitle}>Preferences</Title>
          
          <List.Item
            title="Dark Theme"
            description="Switch between light and dark mode"
            left={(props) => <List.Icon {...props} icon="theme-light-dark" />}
            right={() => (
              <Switch
                value={isDarkMode}
                onValueChange={toggleTheme}
                color={colors.primary}
              />
            )}
            titleStyle={{ color: colors.onSurface }}
            descriptionStyle={{ color: colors.onSurfaceVariant }}
          />
          
          <Divider />
          
          <List.Item
            title="Notifications"
            description="Enable push notifications"
            left={(props) => <List.Icon {...props} icon="bell" />}
            right={() => (
              <Switch
                value={notificationsEnabled}
                onValueChange={setNotificationsEnabled}
                color={colors.primary}
              />
            )}
            titleStyle={{ color: colors.onSurface }}
            descriptionStyle={{ color: colors.onSurfaceVariant }}
          />
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.sectionTitle}>Account</Title>
          
          <List.Item
            title="Change Password"
            description="Update your password"
            left={(props) => <List.Icon {...props} icon="lock" />}
            onPress={() => {
              showMessage({
                message: 'Info',
                description: 'Change password functionality coming soon',
                type: 'info',
              });
            }}
            titleStyle={{ color: colors.onSurface }}
            descriptionStyle={{ color: colors.onSurfaceVariant }}
          />
          
          <Divider />
          
          <List.Item
            title="Privacy Policy"
            description="Read our privacy policy"
            left={(props) => <List.Icon {...props} icon="shield" />}
            onPress={() => {
              showMessage({
                message: 'Info',
                description: 'Privacy policy coming soon',
                type: 'info',
              });
            }}
            titleStyle={{ color: colors.onSurface }}
            descriptionStyle={{ color: colors.onSurfaceVariant }}
          />
          
          <Divider />
          
          <List.Item
            title="Terms of Service"
            description="Read our terms of service"
            left={(props) => <List.Icon {...props} icon="file-document" />}
            onPress={() => {
              showMessage({
                message: 'Info',
                description: 'Terms of service coming soon',
                type: 'info',
              });
            }}
            titleStyle={{ color: colors.onSurface }}
            descriptionStyle={{ color: colors.onSurfaceVariant }}
          />
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.sectionTitle}>About</Title>
          
          <List.Item
            title="App Version"
            description="1.0.0"
            left={(props) => <List.Icon {...props} icon="information" />}
            titleStyle={{ color: colors.onSurface }}
            descriptionStyle={{ color: colors.onSurfaceVariant }}
          />
          
          <Divider />
          
          <List.Item
            title="Support"
            description="Get help and support"
            left={(props) => <List.Icon {...props} icon="help-circle" />}
            onPress={() => {
              showMessage({
                message: 'Info',
                description: 'Support functionality coming soon',
                type: 'info',
              });
            }}
            titleStyle={{ color: colors.onSurface }}
            descriptionStyle={{ color: colors.onSurfaceVariant }}
          />
        </Card.Content>
      </Card>

      <Button
        mode="outlined"
        onPress={handleLogout}
        style={styles.logoutButton}
        textColor={colors.error}
        buttonColor="transparent"
      >
        Logout
      </Button>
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
  header: {
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
    color: colors.onSurface,
  },
  headerSubtitle: {
    fontSize: 16,
    color: colors.onSurfaceVariant,
  },
  card: {
    marginBottom: 16,
    elevation: 2,
    backgroundColor: colors.surface,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: colors.onSurface,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    marginRight: 16,
  },
  profileInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
    color: colors.onSurface,
  },
  userEmail: {
    color: colors.onSurfaceVariant,
    marginBottom: 2,
  },
  userRole: {
    color: colors.primary,
    fontWeight: '500',
  },
  logoutButton: {
    margin: 16,
    borderColor: colors.error,
  },
});

export default SettingsScreen;
