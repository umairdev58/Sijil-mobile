import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import * as LocalAuthentication from 'expo-local-authentication';
import { showMessage } from 'react-native-flash-message';
import apiService, { User } from '../services/api';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  biometricUnlock: () => Promise<boolean>;
}

const TOKEN_KEY = 'auth_token_secure';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const loadUserWithToken = async (token: string) => {
    await AsyncStorage.setItem('token', token);
    const response = await apiService.getCurrentUser();
    if (response.success && response.data) {
      setUser(response.data);
      await AsyncStorage.setItem('user', JSON.stringify(response.data));
      return true;
    }
    await AsyncStorage.removeItem('token');
    return false;
  };

  const biometricUnlock = async (): Promise<boolean> => {
    try {
      const token = await SecureStore.getItemAsync(TOKEN_KEY);
      if (!token) {
        showMessage({ message: 'No saved session. Sign in once first.', type: 'warning' });
        return false;
      }

      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      if (!hasHardware) {
        showMessage({ message: 'Biometric hardware not available on this device.', type: 'danger' });
        return false;
      }

      const enrolled = await LocalAuthentication.isEnrolledAsync();
      if (!enrolled) {
        showMessage({ message: 'No biometrics enrolled. Add a fingerprint/Face ID in settings.', type: 'warning' });
        return false;
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Authenticate',
        cancelLabel: 'Cancel',
        disableDeviceFallback: false,
        requireConfirmation: false,
      });

      if (result.success) {
        return await loadUserWithToken(token);
      }

      // Show specific error messages if available
      const err = (result as any)?.error as string | undefined;
      if (err === 'not_enrolled') {
        showMessage({ message: 'No biometrics enrolled on this device.', type: 'warning' });
      } else if (err === 'lockout' || err === 'lockout_permanent') {
        showMessage({ message: 'Biometrics locked out. Use your password to login.', type: 'danger' });
      } else if (err === 'system_cancel' || err === 'user_cancel') {
        showMessage({ message: 'Authentication cancelled.', type: 'warning' });
      } else if (err) {
        showMessage({ message: `Biometric error: ${err}`, type: 'danger' });
      } else {
        showMessage({ message: 'Biometric unlock failed. Try again.', type: 'danger' });
      }
      return false;
    } catch (err) {
      console.warn('Biometric unlock failed', err);
      showMessage({ message: 'Biometric unlock error. Please try again.', type: 'danger' });
      return false;
    }
  };

  const checkAuthStatus = async () => {
    try {
      const secureToken = await SecureStore.getItemAsync(TOKEN_KEY);
      if (secureToken) {
        const unlocked = await biometricUnlock();
        if (unlocked) return;
      }

      const token = await AsyncStorage.getItem('token');
      if (token) {
        const ok = await loadUserWithToken(token);
        if (ok) return;
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      await AsyncStorage.removeItem('token');
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const response = await apiService.login({ email, password });
      if (response.success && response.token && response.user) {
        await AsyncStorage.setItem('token', response.token);
        await AsyncStorage.setItem('user', JSON.stringify(response.user));
        await SecureStore.setItemAsync(TOKEN_KEY, response.token);
        setUser(response.user);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Login failed:', error);
      return false;
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem('token');
      await AsyncStorage.removeItem('user');
      await SecureStore.deleteItemAsync(TOKEN_KEY);
      setUser(null);
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    loading,
    login,
    logout,
    biometricUnlock,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
