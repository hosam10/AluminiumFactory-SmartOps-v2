/**
 * חבילת 1700 / profile-catalog – קונטקסט קטלוג פרופילים
 */

import React, { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import type { ProfileCatalogItem } from './constants';
import {
  getProfileCatalog,
  setProfileInCatalog as setProfileStorage,
  removeProfileImage as removeProfileStorage,
  type ProfileCatalogMap,
} from './storage';

interface ProfileCatalogContextType {
  catalog: ProfileCatalogMap;
  isLoading: boolean;
  refreshCatalog: () => Promise<void>;
  getProfile: (profileNumber: string) => ProfileCatalogItem | null;
  setProfile: (profileNumber: string, data: { imageBase64?: string; weightGramsPerMeter?: number; perimeterMm?: number }) => Promise<void>;
  removeProfile: (profileNumber: string) => Promise<void>;
}

const ProfileCatalogContext = createContext<ProfileCatalogContextType | undefined>(undefined);

export function ProfileCatalogProvider({ children }: { children: ReactNode }) {
  const [catalog, setCatalog] = useState<ProfileCatalogMap>({});
  const [isLoading, setIsLoading] = useState(true);

  const refreshCatalog = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await getProfileCatalog();
      setCatalog(data);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCatalog();
  }, [refreshCatalog]);

  const getProfile = useCallback(
    (profileNumber: string): ProfileCatalogItem | null => {
      const item = catalog[profileNumber];
      if (!item) return null;
      return { profileNumber, ...item };
    },
    [catalog]
  );

  const setProfile = useCallback(
    async (
      profileNumber: string,
      data: { imageBase64?: string; weightGramsPerMeter?: number; perimeterMm?: number }
    ) => {
      await setProfileStorage(profileNumber, data);
      await refreshCatalog();
    },
    [refreshCatalog]
  );

  const removeProfile = useCallback(
    async (profileNumber: string) => {
      await removeProfileStorage(profileNumber);
      await refreshCatalog();
    },
    [refreshCatalog]
  );

  return (
    <ProfileCatalogContext.Provider
      value={{
        catalog,
        isLoading,
        refreshCatalog,
        getProfile,
        setProfile,
        removeProfile,
      }}
    >
      {children}
    </ProfileCatalogContext.Provider>
  );
}

export function useProfileCatalog() {
  const ctx = useContext(ProfileCatalogContext);
  if (!ctx) throw new Error('useProfileCatalog must be used within ProfileCatalogProvider');
  return ctx;
}
