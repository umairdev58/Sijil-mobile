import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { showMessage } from 'react-native-flash-message';
import apiService, { OrganizationSummary, User } from '../services/api';

interface AuthContextType {
  user: User | null;
  organizationId: string | null;
  organization: OrganizationSummary | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
}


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
  const [organizationId, setOrganizationId] = useState<string | null>(null);
  const [organization, setOrganization] = useState<OrganizationSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const persistAuthState = async (
    nextUser: User,
    nextOrganizationId?: string | null,
    nextOrganization?: OrganizationSummary | null
  ) => {
    const resolvedOrganization = nextOrganization ?? nextUser.organization ?? null;
    const resolvedOrganizationId =
      nextOrganizationId ?? nextUser.organizationId ?? resolvedOrganization?._id ?? null;

    setUser(nextUser);
    setOrganizationId(resolvedOrganizationId);
    setOrganization(resolvedOrganization);

    await AsyncStorage.setItem('user', JSON.stringify(nextUser));
    if (resolvedOrganizationId) {
      await AsyncStorage.setItem('organizationId', resolvedOrganizationId);
    } else {
      await AsyncStorage.removeItem('organizationId');
    }
    if (resolvedOrganization) {
      await AsyncStorage.setItem('organization', JSON.stringify(resolvedOrganization));
    } else {
      await AsyncStorage.removeItem('organization');
    }
  };

  const loadUserWithToken = async (token: string) => {
    await AsyncStorage.setItem('token', token);
    const response = await apiService.getCurrentUser();
    if (response.success && response.data) {
      await persistAuthState(response.data, response.organizationId, response.organization);
      return true;
    }
    await AsyncStorage.removeItem('token');
    return false;
  };


  const checkAuthStatus = async () => {
    try {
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
        await persistAuthState(
          response.user,
          response.organizationId,
          response.organization
        );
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
      await AsyncStorage.removeItem('organizationId');
      await AsyncStorage.removeItem('organization');
      setUser(null);
      setOrganizationId(null);
      setOrganization(null);
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const value: AuthContextType = {
    user,
    organizationId,
    organization,
    isAuthenticated: !!user,
    loading,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
