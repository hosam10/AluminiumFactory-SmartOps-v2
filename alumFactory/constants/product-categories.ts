/**
 * Product categories and their measurement fields
 */

export type ProductCategory = 'חלון' | 'קייפ' | 'דלת' | 'קבוע';

export const PRODUCT_CATEGORIES: ProductCategory[] = ['חלון', 'קייפ', 'דלת', 'קבוע'];

// Window series for product picker (חלון) - "שם החלון": 1700 ו-7600 ראשונים, שאר הסדרות אחריהן
export const WINDOW_SERIES = ['1700', '7600', '7000', '7300', '7500', '2200', '2600', '9000', '9200', '9400'];

// Window types (חלון types) - each type has normal and "בלי ארגז" (without box) option
export const WINDOW_TYPES = [
  { value: '1700', label: '1700' },
  { value: '1700_בלי_ארגז', label: '1700 בלי ארגז' },
  { value: '7000', label: '7000' },
  { value: '7000_בלי_ארגז', label: '7000 בלי ארגז' },
  { value: '7300', label: '7300' },
  { value: '7300_בלי_ארגז', label: '7300 בלי ארגז' },
  { value: '7500', label: '7500' },
  { value: '7500_בלי_ארגז', label: '7500 בלי ארגז' },
  { value: '2200', label: '2200' },
  { value: '2200_בלי_ארגז', label: '2200 בלי ארגז' },
  { value: '2600', label: '2600' },
  { value: '2600_בלי_ארגז', label: '2600 בלי ארגז' },
  { value: '9000', label: '9000' },
  { value: '9000_בלי_ארגז', label: '9000 בלי ארגז' },
  { value: '9200', label: '9200' },
  { value: '9200_בלי_ארגז', label: '9200 בלי ארגז' },
  { value: '9400', label: '9400' },
  { value: '9400_בלי_ארגז', label: '9400 בלי ארגז' },
  { value: '7600', label: '7600' },
  { value: '7600_בלי_ארגז', label: '7600 בלי ארגז' },
];

// Measurement fields for חלון (Window)
export const WINDOW_FIELDS = [
  { key: 'ע+ת משקוף', label: 'ע+ת משקוף' },
  { key: 'מזוזה', label: 'מזוזה' },
  { key: 'צד+שולב', label: 'צד+שולב' },
  { key: 'רוחב רשת', label: 'רוחב רשת' },
  { key: 'גובה רשת', label: 'גובה רשת' },
  { key: 'רוחב הלגשות', label: 'רוחב הלגשות' },
  { key: 'גובה הלגשות', label: 'גובה הלגשות' },
  { key: 'רוחב זגג', label: 'רוחב זגג' },
  { key: 'גובה זגג', label: 'גובה זגג' },
  { key: 'זווית', label: 'זווית' },
];

// Measurement fields for קייפ (Kip)
export const KIP_FIELDS = [
  { key: 'ע+ת כנף', label: 'ע+ת כנף', defaultValue: '' },
  { key: 'רוחב רשת', label: 'רוחב רשת', defaultValue: '' },
  { key: 'גובה רשת', label: 'גובה רשת', defaultValue: '' },
  { key: 'רוחב הלגשות', label: 'רוחב הלגשות', defaultValue: '' },
  { key: 'גובה הלגשות', label: 'גובה הלגשות', defaultValue: '' },
  { key: 'רוחב זגג', label: 'רוחב זגג', defaultValue: '' },
  { key: 'גובה זגג', label: 'גובה זגג', defaultValue: '' },
  { key: 'ע+ת משקוף', label: 'ע+ת משקוף', defaultValue: '' },
];

export const KIP_STATES = ['מצב 1', 'מצב 2'];

// Measurement fields for דלת (Door)
export const DOOR_FIELDS = [
  { key: 'ע+ת כנף', label: 'ע+ת כנף', defaultValue: '' },
  { key: 'רוחב רשת', label: 'רוחב רשת', defaultValue: '' },
  { key: 'גובה רשת', label: 'גובה רשת', defaultValue: '' },
  { key: 'רוחב הלגשות', label: 'רוחב הלגשות', defaultValue: '' },
  { key: 'גובה הלגשות', label: 'גובה הלגשות', defaultValue: '' },
  { key: 'רוחב זגג', label: 'רוחב זגג', defaultValue: '' },
  { key: 'גובה זגג', label: 'גובה זגג', defaultValue: '' },
  { key: 'ע+ת משקוף', label: 'ע+ת משקוף', defaultValue: '' },
];

export const DOOR_OPTIONS = ['2', '3', '4'];
