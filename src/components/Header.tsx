import React from 'react';
import {
  View,
  StyleSheet,
} from 'react-native';
import {
  Appbar,
  useTheme,
  Avatar,
  IconButton,
} from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../contexts/AuthContext';
import { useTheme as useAppTheme } from '../contexts/ThemeContext';

interface HeaderProps {
  title: string;
  showMenu?: boolean;
  showBack?: boolean;
  onBackPress?: () => void;
  rightAction?: {
    icon: string;
    onPress: () => void;
  };
}

const Header = ({ 
  title, 
  showMenu = true, 
  showBack = false, 
  onBackPress,
  rightAction 
}: HeaderProps) => {
  const theme = useTheme();
  const navigation = useNavigation();
  const { user } = useAuth();
  const { isDarkMode, toggleTheme } = useAppTheme();

  return (
    <Appbar.Header 
      style={[
        styles.header, 
        { backgroundColor: theme.colors.primary }
      ]}
      elevated
    >
      {showBack ? (
        <Appbar.BackAction 
          onPress={onBackPress || (() => navigation.goBack())}
          color={theme.colors.onPrimary}
        />
      ) : showMenu ? (
        <Appbar.Action 
          icon="menu" 
          onPress={() => navigation.openDrawer()}
          color={theme.colors.onPrimary}
        />
      ) : null}
      
      <Appbar.Content 
        title={title}
        titleStyle={[
          styles.title,
          { color: theme.colors.onPrimary }
        ]}
      />
      
      <Appbar.Action 
        icon={isDarkMode ? "weather-sunny" : "weather-night"}
        onPress={toggleTheme}
        color={theme.colors.onPrimary}
      />
      
      {rightAction ? (
        <Appbar.Action 
          icon={rightAction.icon}
          onPress={rightAction.onPress}
          color={theme.colors.onPrimary}
        />
      ) : (
        <View style={styles.userSection}>
          <Avatar.Text
            size={32}
            label={user?.name?.charAt(0)?.toUpperCase() || 'U'}
            style={styles.avatar}
            color={theme.colors.primary}
            labelStyle={{ color: theme.colors.primary }}
          />
        </View>
      )}
    </Appbar.Header>
  );
};

const styles = StyleSheet.create({
  header: {
    elevation: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  userSection: {
    marginRight: 8,
  },
  avatar: {
    backgroundColor: 'white',
  },
});

export default Header;
