/**
 * Storage utility: AsyncStorage on React Native/Expo (נשמר במכשיר), localStorage on web.
 * ב-Expo Go בלי AsyncStorage הטוקן היה נשמר רק בזיכרון ונמחק – עכשיו נשמר.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

// On web, AsyncStorage uses localStorage under the hood. On native, it persists to device.
export const storage = {
  async getItem(key: string): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(key);
    } catch (error) {
      console.error('Storage getItem error:', error);
      return null;
    }
  },

  async setItem(key: string, value: string): Promise<void> {
    try {
      await AsyncStorage.setItem(key, value);
    } catch (error) {
      console.error('Storage setItem error:', error);
    }
  },

  async removeItem(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      console.error('Storage removeItem error:', error);
    }
  },
};
