/**
 * חבילת 1700 / profile-catalog – אחסון תמונות חתך פרופיל (localStorage)
 */

import { storage } from '@/utils/storage';
import { PROFILE_IMAGES_STORAGE_KEY, type ProfileCatalogItem } from './constants';

export type ProfileCatalogMap = Record<string, Omit<ProfileCatalogItem, 'profileNumber'>>;

export async function getProfileCatalog(): Promise<ProfileCatalogMap> {
  try {
    const raw = await storage.getItem(PROFILE_IMAGES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as ProfileCatalogMap;
    return parsed || {};
  } catch {
    return {};
  }
}

export async function setProfileInCatalog(
  profileNumber: string,
  data: { imageBase64?: string; weightGramsPerMeter?: number; perimeterMm?: number }
): Promise<void> {
  const catalog = await getProfileCatalog();
  const merged = {
    ...(catalog[profileNumber] || {}),
    ...data,
  };
  if (merged.imageBase64 === undefined) delete merged.imageBase64;
  if (merged.weightGramsPerMeter === undefined) delete merged.weightGramsPerMeter;
  if (merged.perimeterMm === undefined) delete merged.perimeterMm;
  catalog[profileNumber] = merged;
  await storage.setItem(PROFILE_IMAGES_STORAGE_KEY, JSON.stringify(catalog));
}

export async function getProfileFromCatalog(profileNumber: string): Promise<ProfileCatalogItem | null> {
  const catalog = await getProfileCatalog();
  const item = catalog[profileNumber];
  if (!item) return null;
  return { profileNumber, ...item };
}

export async function removeProfileImage(profileNumber: string): Promise<void> {
  const catalog = await getProfileCatalog();
  delete catalog[profileNumber];
  await storage.setItem(PROFILE_IMAGES_STORAGE_KEY, JSON.stringify(catalog));
}
