/**
 * חבילת 1700 / profile-catalog – קבועים וטיפוסים לקטלוג פרופילים
 * חתכי פרופיל עם תמונה, משקל והיקף
 */

export interface ProfileCatalogItem {
  profileNumber: string;
  weightGramsPerMeter?: number;
  perimeterMm?: number;
  /** תמונת חתך הפרופיל ב-base64 */
  imageBase64?: string;
}

export const PROFILE_IMAGES_STORAGE_KEY = 'alumfactory_profile_catalog';

/** סדרות חלונות לסנן בקטלוג */
export type ProfileSeries = '1700' | '7600';

export const PROFILE_SERIES_OPTIONS: { value: ProfileSeries; label: string }[] = [
  { value: '1700', label: '1700' },
  { value: '7600', label: '7600 באוהאוס' },
];

/** פרופילים לפי סדרה – 1700 */
const PROFILE_NUMBERS_1700 = [
  '***',
  '00115', '03310', '03311', '03355', '03356', '03357', '03358', '03699',
  '03911', '03961', '04142', '04240', '04252', '04253', '04534', '04785',
  '04873', '04874', '04901', '04902', '04903', '04909', '04910', '04911',
  '04914', '04915', '04916', '04917', '04918', '04919', '04920', '04921',
  '04922', '04923', '04924', '04925', '04926', '04927', '04928', '04929',
  '04930', '04931', '04932', '04933', '04934', '04935', '04936', '04937',
  '04938', '04939', '04941', '04942', '04943', '04944', '04945', '04949',
  '04950', '04952', '04953', '04954', '04956', '04957', '04961', '04962',
  '04963', '04964', '04966', '04967', '04968', '04969', '04970', '05000',
  '05233', '05235', '05260', '05266', '05267', '05268', '05269', '05270',
  '05271', '05272', '05429', '05430', '05624', '05967', '05985', '06037', '06050', '06179', '06180',
  '06476', '06477', '06479', '06505', '04728', '04730', '03958', '04732', '04192', '04736', '00112', '03959',
  '04188', '05891', '02157', '03029', '01714', '02696', '03002', '03095', '03096', '83101',
];

/** פרופילים לפי סדרה – 7600 באוהאוס (רק אלה) */
const PROFILE_NUMBERS_7600 = [
  '07484', '07485', '07486', '07487', '07488', '07489', '07490', '07491', '07492', '07493',
  '07516', '07517', '07518', '07519', '07520', '07521',
  '02088', '03911', '04252', '04253', '05028', '05922', '06971', '06982', '07341', '07375',
  '07464', '07465', '07466', '07467', '07469', '07483',
  '07522', '07523', '07524', '07525', '07529', '07541', '07542', '07543', '07553', '07554', '07570', '07571', '07584',
  '07620', '07623', '07624', '07625', '07641', '07642', '07643',
];

const BY_SERIES: Record<ProfileSeries, string[]> = {
  '1700': PROFILE_NUMBERS_1700,
  '7600': PROFILE_NUMBERS_7600,
};

/** מחזיר רשימת מספרי פרופיל לפי סדרה (1700 או 7600) */
export function getProfileNumbersBySeries(series: ProfileSeries, defaultNumbersFromFormulas?: string[]): string[] {
  const base = BY_SERIES[series] || [];
  const set = new Set<string>(base);
  if (defaultNumbersFromFormulas?.length) {
    defaultNumbersFromFormulas.forEach((n) => set.add(n));
  }
  return Array.from(set).sort();
}

/** כל המספרים (1700 + 7600) – לתאימות לאחור */
export function getAllProfileNumbers(defaultNumbersFromFormulas: string[]): string[] {
  const set = new Set<string>([...PROFILE_NUMBERS_1700, ...PROFILE_NUMBERS_7600, ...defaultNumbersFromFormulas]);
  return Array.from(set).sort();
}
