/**
 * סוגי חלונות – רשימה קבועה כשאין מוצרים במערכת (ממוין לפי סדרה: 1700, 2200, 2600, 7xxx, 9xxx)
 */
export const DEFAULT_WINDOW_TYPES = [
  '1700',
  '1700 בלי ארגז',
  '2200',
  '2600',
  '7000',
  '7300',
  '7500',
  '7600',
  '9000',
  '9200',
  '9400',
];

export const WINGS_OPTIONS = [
  { value: 2, label: '2 כנפיים' },
  { value: 3, label: '3 כנפיים' },
  { value: 4, label: '4 כנפיים' },
] as const;

export type FixedSection = 'none' | 'top' | 'bottom';

export const FIXED_OPTIONS: { value: FixedSection; label: string }[] = [
  { value: 'none', label: 'ללא קבוע' },
  { value: 'top', label: 'קבוע מלמעלה' },
  { value: 'bottom', label: 'קבוע מלמטה' },
];

export interface PartPartitions {
  vertical: number[];
  horizontal: number[];
}
