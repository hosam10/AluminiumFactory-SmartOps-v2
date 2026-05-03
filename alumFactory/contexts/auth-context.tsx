import React, { createContext, useCallback, useContext, useState, ReactNode, useEffect } from 'react';
import { storage } from '@/utils/storage';
import { authAPI } from '@/utils/api';

interface User {
  id: string;
  email: string;
  name: string;
  factoryName?: string;
  role?: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; user?: User }>;
  signup: (name: string, email: string, password: string, factoryName?: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => Promise<void>;
  /** Sync user from storage/API (e.g. after login when navigating to tabs before state flushed) */
  reloadUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ✅ מקום אחד שמנרמל כל סוג תשובה מהשרת
function normalizeUser(raw: any): User {
  return {
    id: String(raw?.id ?? raw?.user_id ?? ''),
    email: String(raw?.email ?? ''),
    name: String(raw?.name ?? raw?.full_name ?? ''),
    factoryName: raw?.factoryName || raw?.factory_name || undefined,
    role: raw?.role != null ? String(raw.role) : undefined,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const token = await storage.getItem('token');

      if (token) {
        try {
          const response = await authAPI.getCurrentUser();

          if (response?.success && response?.data?.user) {
            const normalized = normalizeUser(response.data.user);
            setUser(normalized);
            await storage.setItem('user', JSON.stringify(normalized));
            return;
          }

          // אם הטוקן לא עובד
          await storage.removeItem('token');
          await storage.removeItem('user');
          setUser(null);
        } catch {
          await storage.removeItem('token');
          await storage.removeItem('user');
          setUser(null);
        }
      } else {
        const userData = await storage.getItem('user');
        if (userData) setUser(JSON.parse(userData));
      }
    } catch (e) {
      console.error('Error loading user:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string): Promise<{ success: boolean; user?: User }> => {
    try {
      console.log('Attempting login for:', email);

      const response = await authAPI.login(email, password);
      console.log('Login response:', JSON.stringify(response, null, 2));

      if (!response?.success) return { success: false };

      // ✅ 1) לשמור token (אם השרת מחזיר)
      const token =
        response?.data?.token ||
        response?.token ||
        response?.data?.accessToken ||
        response?.data?.jwt;

      if (token) {
        await storage.setItem('token', String(token));
      } else {
        console.warn('Login success BUT no token returned from server.');
        return { success: false };
      }

      // ✅ 2) לנרמל user – מהתשובה או מ-/auth/me אם אין user בתשובה
      let normalized: User | null = null;
      const rawUser = response?.data?.user;
      if (rawUser) {
        normalized = normalizeUser(rawUser);
      } else {
        try {
          const meResponse = await authAPI.getCurrentUser();
          if (meResponse?.success && meResponse?.data?.user) {
            normalized = normalizeUser(meResponse.data.user);
          }
        } catch (e) {
          console.warn('Login: no user in response, getCurrentUser failed', e);
        }
      }

      if (!normalized) {
        console.warn('Login: could not get user data');
        return { success: false };
      }

      setUser(normalized);
      await storage.setItem('user', JSON.stringify(normalized));

      console.log('✅ User state updated:', normalized);
      console.log('✅ Login completed successfully');

      return { success: true, user: normalized };
    } catch (error: any) {
      console.error('Login error:', error?.message || error);
      return { success: false };
    }
  };

  const signup = async (name: string, email: string, password: string, factoryName?: string): Promise<{ success: boolean; message?: string }> => {
    try {
      const response = await authAPI.signup(name, email, password, factoryName);
      console.log('Signup response:', JSON.stringify(response, null, 2));

      if (!response?.success) {
        return {
          success: false,
          message: response?.message || 'Signup failed. Please try again.',
        };
      }

      const token =
        response?.data?.token ||
        response?.token ||
        response?.data?.accessToken ||
        response?.data?.jwt;

      if (token) {
        await storage.setItem('token', String(token));
      }

      const rawUser = response?.data?.user;
      if (!rawUser) {
        return {
          success: false,
          message: 'User data not received. Please try again.',
        };
      }

      const normalized = normalizeUser(rawUser);

      setUser(normalized);
      await storage.setItem('user', JSON.stringify(normalized));

      return { success: true };
    } catch (error: any) {
      console.error('Signup error:', error?.message || error);
      return {
        success: false,
        message: error?.message || 'Signup failed. Please try again.',
      };
    }
  };

  const logout = async (): Promise<void> => {
    try {
      await authAPI.logout();
    } catch (e) {
      console.warn('Logout API failed (continuing to clear local):', e);
    } finally {
      setUser(null);
      await storage.removeItem('user');
      await storage.removeItem('token');
    }
  };

  const reloadUser = useCallback(async (): Promise<void> => {
    await loadUser();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        signup,
        logout,
        reloadUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
