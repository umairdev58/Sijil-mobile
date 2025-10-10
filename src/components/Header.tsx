import React, { useState } from 'react';
import {
  View,
  StyleSheet,
} from 'react-native';
import {
  Appbar,
  Avatar,
  IconButton,
} from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import CustomSidebar from './CustomSidebar';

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
  const navigation = useNavigation();
  const { user } = useAuth();
  const { isDarkMode, toggleTheme, colors } = useTheme();
  const [sidebarVisible, setSidebarVisible] = useState(false);

  return (
    <>
    <Appbar.Header 
      style={[
        styles.header, 
        { backgroundColor: colors.primary }
      ]}
      elevated
    >
      {showBack ? (
        <Appbar.BackAction 
          onPress={onBackPress || (() => navigation.goBack())}
          color={colors.onPrimary}
        />
      ) : showMenu ? (
        <Appbar.Action 
          icon="menu" 
          onPress={() => setSidebarVisible(true)}
          color={colors.onPrimary}
        />
      ) : null}
      
      <Appbar.Content 
        title={title}
        titleStyle={[
          styles.title,
          { color: colors.onPrimary }
        ]}
      />
      
      <Appbar.Action 
        icon={isDarkMode ? "weather-sunny" : "weather-night"}
        onPress={() => {
          console.log('Header toggle pressed, current isDarkMode:', isDarkMode);
          toggleTheme();
        }}
        color={colors.onPrimary}
      />
      
      {rightAction ? (
        <Appbar.Action 
          icon={rightAction.icon}
          onPress={rightAction.onPress}
          color={colors.onPrimary}
        />
      ) : (
        <View style={styles.userSection}>
          <Avatar.Text
            size={32}
            label={user?.name?.charAt(0)?.toUpperCase() || 'U'}
            style={styles.avatar}
            color={colors.primary}
            labelStyle={{ color: colors.primary }}
          />
        </View>
      )}
    </Appbar.Header>
    
    <CustomSidebar
      visible={sidebarVisible}
      onClose={() => setSidebarVisible(false)}
      navigation={navigation}
    />
  </>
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
