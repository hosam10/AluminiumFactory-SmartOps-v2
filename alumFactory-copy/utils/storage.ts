/**
 * Simple storage utility that works for both web and React Native
 * For production, you should use @react-native-async-storage/async-storage for React Native
 * and localStorage for web, or expo-secure-store for secure storage
 */

// Simple in-memory storage for demo purposes
// In production, replace with AsyncStorage or SecureStore
let memoryStorage: { [key: string]: string } = {};

export const storage = {
  async getItem(key: string): Promise<string | null> {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage.getItem(key);
      }
      // Fallback to memory storage for React Native
      return memoryStorage[key] || null;
    } catch (error) {
      console.error('Storage getItem error:', error);
      return memoryStorage[key] || null;
    }
  },

  async setItem(key: string, value: string): Promise<void> {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(key, value);
        return;
      }
      // Fallback to memory storage for React Native
      memoryStorage[key] = value;
    } catch (error) {
      console.error('Storage setItem error:', error);
      memoryStorage[key] = value;
    }
  },

  async removeItem(key: string): Promise<void> {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(key);
        return;
      }
      // Fallback to memory storage for React Native
      delete memoryStorage[key];
    } catch (error) {
      console.error('Storage removeItem error:', error);
      delete memoryStorage[key];
    }
  },
};

