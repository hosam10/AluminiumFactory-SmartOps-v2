import { AdvancedWindowBuilder } from '@/components/advanced-window-builder';
import { DashboardToolbar } from '@/components/dashboard-toolbar';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { DEFAULT_PROFILE_NUMBERS, DEFAULT_PROFILE_NUMBERS_7600, getFormulaLabelsByCategory } from '@/constants/formula-labels';
import { GLASS_TYPES } from '@/constants/glass-types';
import { PRODUCT_CATEGORIES, WINDOW_SERIES, type ProductCategory } from '@/constants/product-categories';
import { RAL_COLORS, type RALColor } from '@/constants/ral-colors';
import { Colors } from '@/constants/theme';
import { useData } from '@/contexts/data-context';
import { useProfileCatalog } from '@/1700/profile-catalog';
import { useLanguage } from '@/contexts/language-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { evaluateFormula } from '@/utils/formula-evaluator';
import React, { useState } from 'react';
import * as Print from 'expo-print';
import { Alert, Dimensions, FlatList, Image, Modal, Platform, ScrollView, StyleSheet, Switch, TextInput, TouchableOpacity, View } from 'react-native';
import { WebView } from 'react-native-webview';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const isMobile = SCREEN_WIDTH < 768;

/** RN Web rejects `direction` on View; document.dir handles RTL in browser. */
function viewDirection(dir: 'rtl' | 'ltr'): { direction: 'rtl' | 'ltr' } | Record<string, never> {
  return Platform.OS === 'web' ? {} : { direction: dir };
}

// צורות חיתוך מהתיקייה assets/images/cutting – מיפוי תווית נוסחה → קובץ (no-spike / spike-both / spike-right-up)
const CUTTING_SHAPE_BY_LABEL: Record<string, 'no-spike' | 'spike-both' | 'spike-left' | 'spike-right' | 'spike-right-up'> = {
  'מסילה עליונה': 'no-spike',
  'מסילה תחתונה': 'no-spike',
  'מזוזה לכנף חיצונית': 'no-spike',
  'מזוזה לכנף פנימית': 'no-spike',
  'כנף - עליון/תחתון': 'no-spike',
  'כנף צד': 'no-spike',
  'שולב': 'no-spike',
  'חציץ – מעבר לקבוע': 'no-spike',
  'חיץ – מעבר לקבוע עליון': 'no-spike',
  'קבוע – תחתון': 'no-spike',
  'קבוע – עליון': 'no-spike',
  'קבוע – צד': 'no-spike',
  'חציץ': 'no-spike',
  'סרגל זיגוג לקבוע – רוחב': 'no-spike',
  'סרגל זיגוג לקבוע – גובה': 'no-spike',
  'כנף רשת עליון/תחתון': 'spike-both',
  'כנף רשת צד': 'spike-both',
  'כנף רשת – עליון/תחתון': 'spike-both',
  'כנף רשת – צד': 'spike-both',
  'הלבשה רוחב': 'spike-both',
  'הלבשה -גובה': 'spike-both',
  'הלבשה – רוחב': 'spike-both',
  'הלבשה – גובה': 'spike-both',
  'מעצור רשת רוחב': 'spike-both',
  'מעצור רשת גובה': 'spike-both',
  'נושק לכנף': 'no-spike',
  'נושק לרשת': 'no-spike',
  'נושק': 'no-spike',
  'מזוזה': 'no-spike',
  'מזוזה מורחקת עבור כנף חיצונית': 'no-spike',
  'מזוזה מורחקת עבור כנף פנימית': 'no-spike',
  'הלבשה פנימית רוחב': 'spike-both',
  'הלבשה פנימית גובה': 'spike-both',
  'הלבשה חיצונית רוחב': 'no-spike',
  'הלבשה חיצונית גובה': 'no-spike',
  'הלבשה חיצונית': 'no-spike',
  'ארגז תריס – רוחב': 'spike-both',
  'ארגז תריס – גובה': 'spike-both',
  'מכסה לארגז תריס': 'no-spike',
  'סגר לארגז תריס': 'no-spike',
  'ארגז תריס חיצוני': 'no-spike',
  'מחבר': 'no-spike',
  'מסילה לתריס': 'no-spike',
  'שלב גלילה': 'no-spike',
  'שלב תחתון לנעילה': 'no-spike',
  'שלב תחתון לגלילה': 'no-spike',
  'זווית לחיבור ארגז תריס': 'no-spike',
  'מזוזה מורחקת': 'no-spike',
  'מעצור רשת': 'no-spike',
  'סרגל זיגוג ארגז תריס – רוחב': 'no-spike',
  'סרגל זיגוג ארגז תריס – גובה': 'no-spike',
  'ווסת לארגז תריס': 'no-spike',
  'שלב תחתון': 'no-spike',
  'תפס למרחקיה במזוזה מורחקת  (1 לכל 500 מ"מ)': 'no-spike',
  'כנף – עליון/תחתון': 'no-spike',
  'כנף עליון/תחתון': 'spike-right-up', // תווית זו מופיעה רק במוצר 7600
  'כנף – צד': 'spike-both',
  'מכסה לכנף/תחתון (מאולגן)': 'no-spike',
  'מכסה לשולב': 'no-spike',
  'מכסה למסילה תחתונה': 'no-spike',
  'מסילת מעבר לקבוע – 2 נתיבים': 'no-spike',
  'צד לקבוע': 'no-spike',
  'סרגל זיגוג לקבוע רוחב': 'no-spike',
  'סרגל זיגוג לקבוע גובה': 'no-spike',
  'שולב מחוזק': 'no-spike',
  'חציץ כנף': 'no-spike',
  'חציץ לרשת באוהאוס': 'no-spike',
  'כנף לרשת באוהאוס רוחב': 'no-spike',
  'כנף לרשת באוהאוס גובה': 'no-spike',
  'כנף רשת מקצועית גובה': 'no-spike',
  'מעצור לרשת': 'no-spike',
  'הלבשה חיצונית – רוחב': 'no-spike',
  'הלבשה חיצונית – גובה': 'no-spike',
  'סגר עליון לארגז תריס': 'no-spike',
  'הלבשה פנימית – רוחב': 'spike-both',
  'הלבשה פנימית – גובה': 'spike-both',
  'מסילה עליונה/תחתונה': 'no-spike',
  'שתל למזוזה': 'no-spike',
  'כנף – שולב': 'no-spike',
  'כנף תריס – צד': 'no-spike',
  'כנף תריס – שולב': 'no-spike',
  'מתאם לתריס – צד': 'no-spike',
  'פי לתריס': 'no-spike',
  'מתאם לתריס – עליון': 'no-spike',
  'מתאם לתריס – תחתון': 'no-spike',
  'שלב תריס': 'no-spike',
  'מוט מוביל מנוקב (1 לכל כנף)': 'no-spike',
  'זווית 25×10×2': 'no-spike',
  'זווית 10×10×1': 'no-spike',
  'כנף – צד ללא ידית': 'no-spike',
  'כנף רשת – שולב / כנף תריס – שולב': 'no-spike',
  'מעבר לרשת – רוחב': 'spike-both',
  'מעבר לרשת – גובה': 'spike-both',
  'מכסה לנתיב-תחתון (מאולגן)': 'no-spike',
  'כנף אמצעית – עליון/תחתון': 'no-spike',
  'תומך למסילה תחתונה': 'no-spike',
};

// SVG מוטמע להדפסה (תואם ל-assets: no-spike.png, spike-both.png, spike-left.png, spike-right.png, spike-right-up.png) – גודל קטן ל-PDF
const CUTTING_NO_SPIKE_SVG = '<svg viewBox="0 0 48 24" width="32" height="16" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="4" width="44" height="16" fill="none" stroke="#333" stroke-width="1.2"/></svg>';
const CUTTING_SPIKE_BOTH_SVG = '<svg viewBox="0 0 48 24" width="32" height="16" xmlns="http://www.w3.org/2000/svg"><polygon points="2,20 46,20 38,4 10,4" fill="none" stroke="#333" stroke-width="1.2"/></svg>';
const CUTTING_SPIKE_LEFT_SVG = '<svg viewBox="0 0 48 24" width="32" height="16" xmlns="http://www.w3.org/2000/svg"><polygon points="2,20 46,20 46,4 10,4" fill="none" stroke="#333" stroke-width="1.2"/></svg>';
const CUTTING_SPIKE_RIGHT_SVG = '<svg viewBox="0 0 48 24" width="32" height="16" xmlns="http://www.w3.org/2000/svg"><polygon points="2,20 46,20 38,4 2,4" fill="none" stroke="#333" stroke-width="1.2"/></svg>';

/** PNG של spike-right-up כ-base64 – להצגה ב-PDF (ה-SVG של צורה זו לא מוצג בחלק ממנועי ההדפסה) */
const SPIKE_RIGHT_UP_PNG_BASE64 = 'iVBORw0KGgoAAAANSUhEUgAAAHIAAAAbCAYAAACgJtvvAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsEAAA7BAbiRa+0AAAPmSURBVGhD7dpBSJNvHMDx7xIzh5lNTAUzRS3SXBfFgxQETtPQgzTBgxOKrZx22FyNqVg2vZiCCCKIgYpEh1BkSIdd0k7zIjEVPHgxKKuT3vSdz9Ol/tD7Jyn/Nhf/5wPvYdvv9x72PTyMvUgpZW9vrwTU9ZdccXFx8tSpUzIxMVF+Z5BSyr6+Prq6upiensZoNKLEHiklOzs7LC8vEwqFiEQihMNhdnd3Afgh5Pb2NsnJyfp7KMcsEokQCASYm5sjOTmZqqoqbt269cPMiR9eKTFFCMHi4iIdHR3MzMxgsVhwuVxUVFToR1XIWCSEYG1tjWfPntHf3092djZdXV3U1dWRm5tLQkKCfkWFjCVSSra2tnj+/DkulwtN0+jr66OxsZFLly5x+vRp/co/VMgYoWkas7OzuN1u1tfXcbvd3L17l6tXr5Kamqof/xcV8ph9Pwd9Ph+BQIDa2lra2tq4ceMGmZmZ+vGfUiGPiRCC1dVV+vv7GRwcpKCgAJ/PR21tLTk5OZw8eVK/ciAVMsqklHz69Inx8XHcbjcAvb29WK1WLl68SFJSkn7ll6iQUaRpGjMzM7S2trKxsYHX66W5uZni4mJMJpN+/LeokFEghGBhYQGXy8Xr169paGjA6XRy7dq13zoHD6JC/kFCCFZWVvD7/QwNDWE2m/F6vdTU1HDhwgXi4+P1K4emQv4B338Pjo6O0t7ejtFoxO/3Y7VaKSgoOPQ5eBAV8ojt7e3x6tUrHA4H79+/p7OzE5vNxpUrVzh79qx+/MiokEdECMGbN2948OABwWAQm82G0+mkvLyc9PR0/fiRUyH/IyEE4XCY7u5uRkZGKC0t5dGjR9TU1JCdnU1cXJx+5Y9QIQ9JSsnHjx8ZHh7G4/GQkpLCkydPuH37Nvn5+VH/X1eFPIS9vT1evHiB3W7n8+fPPH78GJvNRlFRESkpKfrxqFAhf8P+/j7BYJB79+7x9u1b7HY7LS0tlJWVce7cOf14VKmQv0AIwbt37/D5fIyNjXH9+nUePnxIZWUl58+fj9o5eBAV8gBSSj58+MDAwABer5eMjAx6enqor68nLy+PxMRE/cqxUSF/Ynd3l8nJSRwOB9vb2zx9+pSmpiYKCws5c+aMfvzYqZA6+/v7zM/Pc+fOHUKhEPfv36elpYWSkhLS0tL04zFDhfxGCMHS0hLt7e1MTU1hsVjweDxUVFSQlZXFiROx/VUZvj2gTHd3N1++fPnfPQ4ppWRzc5OXL1+yuLjIzZs3qa6u5vLly/rRmGaQUkqv18vExAQmkwlN0/QzUWMwGPRvRUV8fDxms5n6+noaGhr0H/8VvgJmvNj/XVgZ9gAAAABJRU5ErkJggg==';

/** מחזיר תג img עם data URL של ה-SVG – base64 לרוב עובד בהדפסה/PDF (encodeURIComponent לא תמיד מוצג) */
function cuttingSvgToImgDataUrl(svg: string): string {
  let src: string;
  try {
    if (typeof btoa !== 'undefined') src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg)));
    else throw new Error('no btoa');
  } catch {
    src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  return `<img src="${src}" class="cutting-svg" width="32" height="16" alt="" style="max-width:32px;max-height:16px;display:inline-block;vertical-align:middle" />`;
}

/** תג img עם PNG של spike-right-up (base64) – מוצג ב-PDF כשהמנוע לא מציג את ה-SVG */
function cuttingSpikeRightUpImgHtml(): string {
  return `<img src="data:image/png;base64,${SPIKE_RIGHT_UP_PNG_BASE64}" class="cutting-svg" width="32" height="16" alt="" style="max-width:32px;max-height:16px;display:inline-block;vertical-align:middle" />`;
}

const GLAZING_LABELS = ['רוחב זיגוג', 'גובה זיגוג', 'רוחב זיגוג לחלון', 'גובה זיגוג לחלון', 'רוחב זיגוג לקבוע', 'גובה זיגוג לקבוע', 'גובה זיגוג פאנל 1', 'גובה זיגוג פאנל 2', 'גובה זיגוג פאנל 3', 'גובה זיגוג פאנל 4'];

/** מקסימום עמודות נוסחאות לכל טבלה ב-PDF; אם יש יותר – יוצרים טבלה שנייה מתחת */
const MAX_FORMULA_COLUMNS_PER_TABLE = 15;

const PRODUCT_NAME_KAVUA_TACHTON = '1700 הזזה - 2 נתיבים עם קבוע תחתון';
const PRODUCT_NAME_KAVUA_ELYON = '1700 הזזה – 2 נתיבים עם קבוע עליון';
const PRODUCT_NAME_KAVUA_3_TACHTON = '1700 הזזה - 3 נתיבים עם קבוע תחתון';
const PRODUCT_NAME_KAVUA_3_ELYON = '1700 הזזה - 3 נתיבים עם קבוע עליון';
// סדר עמודות רצוי בטבלת PDF למוצר 1700 הזזה - 3 נתיבים עם קבוע תחתון
const TABLE_ORDER_1700_3_KAVUA_TACHTON = [
  'מסילה עליונה',
  'חציץ – מעבר לקבוע',
  'מזוזה',
  'כנף - עליון/תחתון',
  'כנף צד',
  'שולב',
  'איש קטן וגדול',
  'קבוע – תחתון',
  'קבוע – צד',
  'חציץ',
  'סרגל זיגוג לקבוע – רוחב',
  'סרגל זיגוג לקבוע – גובה',
  'הלבשה פנימית רוחב',
  'הלבשה פנימית גובה',
  'הלבשה חיצונית רוחב',
  'הלבשה חיצונית גובה',
  'רוחב זיגוג',
  'גובה זיגוג',
  'רוחב זיגוג לקבוע',
  'גובה זיגוג לקבוע',
];
const TABLE_ORDER_1700_3_KAVUA_ELYON = [
  'חיץ – מעבר לקבוע עליון',
  'מזוזה',
  'מסילה תחתונה',
  'כנף - עליון/תחתון',
  'כנף צד',
  'שולב',
  'איש קטן וגדול',
  'קבוע – עליון',
  'קבוע – צד',
  'חציץ',
  'סרגל זיגוג לקבוע – רוחב',
  'סרגל זיגוג לקבוע – גובה',
  'הלבשה פנימית רוחב',
  'הלבשה פנימית גובה',
  'הלבשה חיצונית גובה',
  'רוחב זיגוג',
  'גובה זיגוג',
  'רוחב זיגוג לקבוע',
  'גובה זיגוג לקבוע',
];
const PRODUCT_NAME_TRIS = '1700 הז׎ה - 2 נתיבים עם נתיב לרשת בינונית ומונובלוק 30 - עם תריס'; // H=גובה כולל, H1=גובה−280
const PRODUCT_NAME_TRIS_MASILA = 'חלון הז׎ה – 2 נתיבים עם מסילה תחתונה ללא אמבטיה, נתיב לרשת בינונית ומונובלוק 40';
const PRODUCT_NAME_MONOBLOK_30_6MM = 'חלון הזזה 1700 - 3 נתיבים עם מונובלוק 30 (זיגוג 6 מ"מ)';
const PRODUCT_NAME_KAVUA_3_TACHTON_MONOBLOK30_14MM = 'חלון הזזה 1700 - 3 נתיבים עם קבוע תחתון ומונובלוק 30 (זיגוג 14 מ"מ)';
const PRODUCT_NAME_4_NETIVIM_14MM = '4 נתיבים - חלון הזזה (זיגוג 14 מ"מ)';
// סדר עמודות בטבלת PDF למוצר 4 נתיבים - חלון הזזה (זיגוג 14 מ"מ)
const TABLE_ORDER_1700_4_14MM = [
  'מסילה עליונה',
  'מסילה תחתונה',
  'מזוזה',
  'כנף – עליון/תחתון',
  'כנף – צד',
  'שולב',
  'איש קטן וגדול',
  'הלבשה פנימית – רוחב',
  'הלבשה פנימית – גובה',
  'הלבשה חיצונית – רוחב',
  'הלבשה חיצונית – גובה',
  'רוחב זיגוג',
  'גובה זיגוג',
];
const PRODUCT_NAME_4_2GLASS_2TRIS_1200 = 'חלון הזזה 1700 - 4 נתיבים -2 כנפיים זכוכית 6 מ"מ, 2 כנפיים תריס קליל 1200';
// סדר עמודות למוצר 4 נתיבים 2 זכוכית 2 תריס קליל 1200. n=(H−157.5)/45.5, שלב תריס 2n, מוט מוביל 45.5(n1−1)+20.
const TABLE_ORDER_1700_4_2GLASS_2TRIS = [
  'מסילה עליונה/תחתונה',
  'מזוזה',
  'שתל למזוזה',
  'כנף – עליון/תחתון',
  'כנף – צד',
  'כנף – שולב',
  'כנף תריס – צד',
  'כנף תריס – שולב',
  'מתאם לתריס – צד',
  'פי לתריס',
  'מתאם לתריס – עליון',
  'מתאם לתריס – תחתון',
  'שלב תריס',
  'מוט מוביל מנוקב (1 לכל כנף)',
  'הלבשה – רוחב',
  'הלבשה – גובה',
  'זווית 25×10×2',
  'זווית 10×10×1',
  'רוחב זיגוג',
  'גובה זיגוג',
];
const PRODUCT_NAME_5_2GLASS_RESHET_2TRIS_1200 = 'חלון הזזה 1700 - 5 נתיבים -2 כנפיים זכוכית 4 מ"מ, כנף רשת, 2 כנפיים תריס קליל 1200';
const PRODUCT_NAME_KIS_2_IDENTICAL_TRIS_1200 = 'חלון כיס - 2 נתיבים - כנפיים זהות (כנף זכוכית 4 מ"מ, כנף תריס - קליל 1200)';
// סדר עמודות למוצר חלון כיס 2 נתיבים כנפיים זהות. n=(H−157.5)/45.5, שלב תריס n, מוט מוביל 45.5(n1−1)+20. זיגוג כמות 1.
const TABLE_ORDER_KIS_2_IDENTICAL_TRIS = [
  'מסילה עליונה/תחתונה',
  'מזוזה',
  'כנף – עליון/תחתון',
  'כנף – צד',
  'כנף – צד ללא ידית',
  'פקק מברשת לכנף',
  'זוית גומי חיצונית',
  'פי מנוקב לתריס',
  'בסיס לפי 05000',
  'מתאם תחתון לתריס',
  'פקק עליון לתריס',
  'זווית 10×10×1',
  'שלב תריס',
  'מוט מוביל מנוקב (1 לכל כנף)',
  'פנל',
  'בסיס עבור פנל 06179',
  'הלבשה – רוחב',
  'הלבשה – גובה',
  'זוית 20×15×1.5',
  'זוית 40×30×2',
  'זוית 25×20×1.5',
  'רוחב זיגוג',
  'גובה זיגוג',
];
const PRODUCT_NAME_KIS_DOUBLE_2_IDENTICAL_TRIS_1200 = 'חלון כיס כפול - 2 נתיבים - כנפיים זהות (כנף זכוכית 4 מ"מ, כנף תריס - קליל 1200)';
const PRODUCT_NAME_KIS_3_IDENTICAL_RESHET_TRIS_1200 = 'חלון כיס - 3 נתיבים - כנפיים זהות (כנף זכוכית 4 מ"מ, כנף רשת, כנף תריס - 1200 קליל)';
const PRODUCT_NAME_KIS_DOUBLE_3_IDENTICAL_RESHET_TRIS_1200 = 'חלון כיס כפול - 3 נתיבים - כנפיים זהות (כנף זכוכית 4 מ"מ, כנף רשת, כנף תריס - קליל 1200)';
// סדר עמודות למוצר חלון כיס כפול 2 נתיבים / חלון כיס 3 נתיבים. n=(H−157.5)/45.5, שלב תריס כמות n, מוט מוביל 45.5(n1−1)+20.
const TABLE_ORDER_KIS_DOUBLE_2_IDENTICAL_TRIS = [
  'מסילה עליונה/תחתונה',
  'כנף – עליון/תחתון',
  'כנף – צד',
  'כנף – צד ללא ידית',
  'נושק',
  'פקק מברשת לכנף',
  'פי מנוקב לתריס',
  'בסיס לפי 05000',
  'מתאם תחתון לתריס',
  'פקק עליון לתריס',
  'זווית 10×10×1',
  'שלב תריס',
  'מוט מוביל מנוקב (1 לכל כנף)',
  'הלבשה – רוחב',
  'הלבשה – גובה',
  'זוית גומי חיצונית',
  'זוית 20×15×1.5',
  'זוית 40×30×2',
  'רוחב זיגוג',
  'גובה זיגוג',
];
// סדר עמודות למוצר חלון כיס כפול 3 נתיבים (כנף זכוכית, רשת, תריס) – כולל מעבר לרשת.
const TABLE_ORDER_KIS_DOUBLE_3_IDENTICAL_RESHET_TRIS = [
  'מסילה עליונה/תחתונה',
  'כנף – עליון/תחתון',
  'כנף – צד',
  'כנף – צד ללא ידית',
  'נושק',
  'פקק מברשת לכנף',
  'פי מנוקב לתריס',
  'בסיס לפי 05000',
  'מתאם תחתון לתריס',
  'פקק עליון לתריס',
  'זווית 10×10×1',
  'שלב תריס',
  'מוט מוביל מנוקב (1 לכל כנף)',
  'מעבר לרשת – רוחב',
  'מעבר לרשת – גובה',
  'הלבשה – רוחב',
  'הלבשה – גובה',
  'זוית גומי חיצונית',
  'זוית 20×15×1.5',
  'זוית 40×30×2',
  'רוחב זיגוג',
  'גובה זיגוג',
];
const PRODUCT_NAME_7600_2_NETIVIM_2_KANAFIM_RESHET = 'חלון הזזה 7600 – 2 נתיבים, 2 כנפיים + רשת קלה (מסילה תחתונה 45 מ"מ זיגוג 8 מ"מ)';
const PRODUCT_NAME_7600_2_KAVUA_TACHTON_RESHET = 'חלון הזזה 7600 - 2 נתיבים, 2 כנפיים עם קבוע תחתון + רשת קלה ( זיגוג 6 מ"מ )';
// סדר עמודות למוצר 7600 – 2 נתיבים, 2 כנפיים עם קבוע תחתון + רשת קלה
const TABLE_ORDER_7600_2_KAVUA_TACHTON_RESHET = [
  'מסילה עליונה',
  'מזוזה',
  'מסילה תחתונה',
  'מסילת מעבר לקבוע – 2 נתיבים',
  'מכסה לכנף/תחתון (מאולגן)',
  'כנף עליון/תחתון',
  'כנף – צד',
  'שולב',
  'מכסה לשולב',
  'שתל למזוזה',
  'צד לקבוע',
  'חציץ',
  'סרגל זיגוג לקבוע רוחב',
  'סרגל זיגוג לקבוע גובה',
  'מכסה למסילה תחתונה',
  'כנף רשת – עליון/תחתון',
  'כנף רשת – צד',
  'מעצור לרשת',
  'הלבשה חיצונית – רוחב',
  'הלבשה חיצונית – גובה',
  'רוחב זיגוג',
  'גובה זיגוג',
  'רוחב זיגוג לקבוע',
  'גובה זיגוג לקבוע',
];
// סדר עמודות למוצר 7600 – 2 נתיבים, 2 כנפיים + רשת באוהאוס (3 חציצים בכל כנף)
const PRODUCT_NAME_7600_2_BAUHAUS = 'דלת הזזה 7600 - 2 נתיבים, 2 כנפיים + רשת באוהאוס (3 חציצים בכל כנף, זיגוג 28 מ"מ )';
const TABLE_ORDER_7600_2_BAUHAUS = [
  'מסילה עליונה',
  'מזוזה',
  'מסילה תחתונה',
  'מכסה לכנף/תחתון (מאולגן)',
  'כנף עליון/תחתון',
  'כנף – צד',
  'שולב',
  'שולב מחוזק',
  'מכסה לשולב',
  'חציץ כנף',
  'חציץ לרשת באוהאוס',
  'כנף לרשת באוהאוס רוחב',
  'כנף לרשת באוהאוס גובה',
  'כנף רשת מקצועית גובה',
  'מעצור לרשת',
  'הלבשה חיצונית – רוחב',
  'הלבשה חיצונית – גובה',
  'רוחב זיגוג',
  'גובה זיגוג פאנל 1',
  'גובה זיגוג פאנל 2',
  'גובה זיגוג פאנל 3',
  'גובה זיגוג פאנל 4',
];
// שדות זיגוג למוצר באוהאוס – רוחב + 4 פאנלים (כל פאנל מוצג עם רוחב זיגוג לידו)
const BAUHAUS_GLAZING_LABELS = ['רוחב זיגוג', 'גובה זיגוג פאנל 1', 'גובה זיגוג פאנל 2', 'גובה זיגוג פאנל 3', 'גובה זיגוג פאנל 4'];
const BAUHAUS_PANEL_LABELS = BAUHAUS_GLAZING_LABELS.slice(1); // רק 4 הפאנלים
// סדר עמודות למוצר 7600 – 2 נתיבים, 2 כנפיים + רשת קלה
const TABLE_ORDER_7600_2_NETIVIM_2_KANAFIM_RESHET = [
  'מסילה עליונה',
  'מזוזה',
  'מסילה תחתונה',
  'מכסה לכנף/תחתון (מאולגן)',
  'כנף עליון/תחתון',
  'כנף – צד',
  'שולב',
  'מכסה לשולב',
  'מכסה למסילה תחתונה',
  'כנף רשת – עליון/תחתון',
  'כנף רשת – צד',
  'מעצור לרשת',
  'הלבשה חיצונית – רוחב',
  'הלבשה חיצונית – גובה',
  'רוחב זיגוג',
  'גובה זיגוג',
];
// דלת הזזה 7600 - 3 נתיבים - 2 כנפיים זכוכית, כנף אחת רשת (זיגוג 5+0.76+5 מ"מ)
const PRODUCT_NAME_7600_3_2GLASS_1RESHET = 'דלת הזזה 7600 - 3 נתיבים - 2 כנפיים זכוכית, כנף אחת רשת (זיגוג 5+0.76+5 מ"מ)';
const TABLE_ORDER_7600_3_2GLASS_1RESHET = [
  'מסילה עליונה',
  'מזוזה',
  'שתל למזוזה',
  'מסילה תחתונה',
  'מכסה לכנף/תחתון (מאולגן)',
  'כנף עליון/תחתון',
  'כנף – צד',
  'שולב',
  'מכסה לשולב',
  'שולב מחוזק',
  'כנף רשת – עליון/תחתון',
  'כנף רשת – צד',
  'הלבשה חיצונית רוחב',
  'הלבשה חיצונית גובה',
  'רוחב זיגוג',
  'גובה זיגוג',
];
// דלת הזזה 7600 - 3 נתיבים, 3 כנפיים (זיגוג 8 מ"מ)
const PRODUCT_NAME_7600_3_3KANAFIM = 'דלת הזזה 7600 - 3 נתיבים, 3 כנפיים (זיגוג 8 מ"מ)';
const TABLE_ORDER_7600_3_3KANAFIM = [
  'מסילה עליונה',
  'מזוזה',
  'מסילה תחתונה',
  'מכסה לנתיב-תחתון (מאולגן)',
  'כנף עליון/תחתון',
  'כנף – צד',
  'כנף אמצעית – עליון/תחתון',
  'שולב',
  'מכסה לשולב',
  'שולב מחוזק',
  'הלבשה חיצונית רוחב',
  'הלבשה חיצונית גובה',
  'רוחב זיגוג',
  'גובה זיגוג',
];
// חלון הזזה 7600 - 3 נתיבים, 3 כנפיים (מסילה תחתונה 45 מ"מ, זיגוג 24 מ"מ)
const PRODUCT_NAME_7600_3_3KANAFIM_45MM = 'חלון הזזה 7600 - 3 נתיבים, 3 כנפיים (מסילה תחתונה 45 מ"מ, זיגוג 24 מ"מ )';
const TABLE_ORDER_7600_3_3KANAFIM_45MM = [
  'מסילה עליונה',
  'מזוזה',
  'מסילה תחתונה',
  'תומך למסילה תחתונה',
  'מכסה לנתיב-תחתון (מאולגן)',
  'כנף עליון/תחתון',
  'כנף – צד',
  'כנף אמצעית – עליון/תחתון',
  'שולב',
  'מכסה לשולב',
  'מכסה למסילה תחתונה',
  'הלבשה חיצונית רוחב',
  'הלבשה חיצונית גובה',
  'רוחב זיגוג',
  'גובה זיגוג',
];
const PRODUCT_NAME_5_3GLASS_2RESHET = 'חלון הזזה 1700 - 5 נתיבים - 3 כנפיים זכוכית 6 מ"מ, 2 כנפיים רשת';
// סדר עמודות למוצר 5 נתיבים 3 זכוכית 2 רשת. זיגוג כמות 3.
const TABLE_ORDER_1700_5_3GLASS_2RESHET = [
  'מסילה עליונה/תחתונה',
  'מזוזה',
  'שתל למזוזה',
  'מתאם בין מסילה לאטם פרצים',
  'כנף – עליון/תחתון',
  'כנף – צד',
  'כנף – שולב',
  'כנף צד לרשת',
  'מעבר לרשת – רוחב',
  'מעבר לרשת – גובה',
  'מברשת לכנף רשת',
  'הלבשה – רוחב',
  'הלבשה – גובה',
  'זווית 25×10×2',
  'רוחב זיגוג',
  'גובה זיגוג',
];
// סדר עמודות למוצר 5 נתיבים 2 זכוכית רשת 2 תריס 1200. n=(H−157.5)/45.5, שלב תריס 2n, מוט מוביל 45.5(n1−1)+20. זיגוג כמות 2.
const TABLE_ORDER_1700_5_2GLASS_RESHET_2TRIS = [
  'מסילה עליונה/תחתונה',
  'מזוזה',
  'שתל למזוזה',
  'כנף – עליון/תחתון',
  'כנף – צד',
  'כנף – צד ללא ידית',
  'כנף – שולב',
  'כנף רשת – שולב / כנף תריס – שולב',
  'מעבר לרשת – רוחב',
  'מעבר לרשת – גובה',
  'מתאם לתריס – צד',
  'פי לתריס',
  'מתאם לתריס – עליון',
  'מתאם לתריס – תחתון',
  'שלב תריס',
  'מוט מוביל מנוקב (1 לכל כנף)',
  'הלבשה פנימית – רוחב',
  'הלבשה פנימית – גובה',
  'זווית 25×10×2',
  'זווית 10×10×1',
  'רוחב זיגוג',
  'גובה זיגוג',
];
// סדר עמודות בטבלת PDF למוצר חלון הזזה 1700 - 3 נתיבים עם קבוע תחתון ומונובלוק 30 (זיגוג 14 מ"מ)
const TABLE_ORDER_1700_3_KAVUA_TACHTON_MONOBLOK30_14MM = [
  'מסילה עליונה',
  'חציץ – מעבר לקבוע',
  'מזוזה',
  'כנף - עליון/תחתון',
  'כנף צד',
  'שולב',
  'איש קטן וגדול',
  'קבוע – תחתון',
  'קבוע – צד',
  'חציץ',
  'סרגל זיגוג לקבוע – רוחב',
  'סרגל זיגוג לקבוע – גובה',
  'ארגז תריס – רוחב',
  'ארגז תריס – גובה',
  'מכסה לארגז תריס',
  'ארגז תריס חיצוני',
  'ווסת לארגז תריס',
  'מחבר',
  'מסילה לתריס',
  'שלב גלילה',
  'שלב תחתון לנעילה',
  'הלבשה פנימית – רוחב',
  'הלבשה פנימית – גובה',
  'רוחב זיגוג',
  'גובה זיגוג',
  'זווית לחיבור ארגז תריס',
];
// סדר עמודות בטבלת PDF למוצר חלון הזזה 1700 - 3 נתיבים עם מונובלוק 30 (זיגוג 6 מ"מ)
const TABLE_ORDER_1700_3_MONOBLOK_30_6MM = [
  'מסילה עליונה',
  'מסילה תחתונה',
  'מזוזה מורחקת',
  'תפס למרחקיה במזוזה מורחקת  (1 לכל 500 מ"מ)',
  'כנף – עליון/תחתון',
  'כנף – צד',
  'שולב',
  'איש קטן וגדול',
  'ארגז תריס – רוחב',
  'ארגז תריס – גובה',
  'מכסה לארגז תריס',
  'סגר עליון לארגז תריס',
  'ארגז תריס חיצוני',
  'מחבר',
  'מסילה לתריס',
  'שלב גלילה',
  'שלב תחתון לנעילה',
  'הלבשה פנימית – רוחב',
  'הלבשה פנימית – גובה',
  'הלבשה חיצונית',
  'רוחב זיגוג',
  'גובה זיגוג',
  'זווית לחיבור ארגז תריס',
];
// מוצרי רשת+קבוע תחתון+מונובלוק 30: תצוגת L/H/H1/H2 ב-PDF (עם או בלי "זיגוג 6 מ"מ")
const isReshetKavuaTrisProduct = (name: string) => typeof name === 'string' && name.includes('נתיב לרשת בינונית, קבוע תחתון ומונובלוק 30');
const PDF_NOTE_PROFILE_ASTERISK = '*** : בהתאם לעובי הזיגוג (ראה קטלוג קליל 4300)';
const PDF_NOTE_TRIS_STEPS = 'n = מספר השלבים, כמות שלב גלילה = n-1';
const PDF_NOTE_4_2GLASS_2TRIS = 'n = מספר השלבים בכנף = (H-157.5/45.5)\n ----------   n1 = מספר שלבים שלמים המופעלים ע"י ידית מנוף אחת (כמות מקסימאלית - 22 שלבים)';

/** נרמול תווית: רווחים, לוכסן, מקף, תווים נסתרים (BOM, zero-width). "כנף - עליון/תחתון" → "כנף עליון/תחתון" */
function normalizeLabelForCutting(l: string): string {
  return String(l ?? '')
    .replace(/\uFEFF/g, '')
    .replace(/\u200B/g, '')
    .replace(/\s*-\s*/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\s*\/\s*/g, '/')
    .trim();
}

/** תוויות שבמוצר באוהאוס (7600) מקבלות spike-both */
const BAUHAUS_SPIKE_BOTH_LABELS = ['כנף – צד', 'כנף לרשת באוהאוס רוחב', 'כנף לרשת באוהאוס גובה', 'כנף רשת מקצועית גובה'];

/** צורת חיתוך לפי תווית (להדפסה/PDF). "כנף עליון/תחתון" (7600) → spike-right-up מהמיפוי; שאר צורות מ-SVG */
function getCuttingShapeHtmlForLabel(label: string, productName?: string, productNum?: string): string {
  const labelNorm = normalizeLabelForCutting(label);
  const isBauhaus = productNum === '7600-2-netivim-2-kanafim-reshet-bauhaus' || (typeof productName === 'string' && productName.includes('7600') && productName.includes('באוהאוס'));
  let shape: 'no-spike' | 'spike-both' | 'spike-left' | 'spike-right' | 'spike-right-up' =
    (isBauhaus && BAUHAUS_SPIKE_BOTH_LABELS.includes(label)) ? 'spike-both'
    : (CUTTING_SHAPE_BY_LABEL[label] ?? CUTTING_SHAPE_BY_LABEL[labelNorm] ?? 'no-spike');
  if (shape === 'spike-right-up') return cuttingSpikeRightUpImgHtml(); // PNG ל-PDF
  const svg = shape === 'spike-both' ? CUTTING_SPIKE_BOTH_SVG
    : shape === 'spike-left' ? CUTTING_SPIKE_LEFT_SVG
    : shape === 'spike-right' ? CUTTING_SPIKE_RIGHT_SVG
    : CUTTING_NO_SPIKE_SVG;
  return cuttingSvgToImgDataUrl(svg);
}

export default function MeasurementsScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { t, language } = useLanguage();
  const { customers, orders, measurements, products, addMeasurement, updateMeasurement, deleteMeasurement, getOrderById, getCustomerById, isLoading: dataLoading, refreshData } = useData();
  const { catalog: profileCatalog } = useProfileCatalog();
  const [isLoading, setIsLoading] = useState(false);
  const [expandedMeasurements, setExpandedMeasurements] = useState<Set<string>>(new Set());
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [selectedOrderId, setSelectedOrderId] = useState<string>('');
  const [modalVisible, setModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [customerPickerVisible, setCustomerPickerVisible] = useState(false);
  const [customerSearchQuery, setCustomerSearchQuery] = useState('');
  const [orderPickerVisible, setOrderPickerVisible] = useState(false);
  const [deleteConfirmModalVisible, setDeleteConfirmModalVisible] = useState(false);
  const [measurementToDelete, setMeasurementToDelete] = useState<string | null>(null);
  const [printOptionsModalVisible, setPrintOptionsModalVisible] = useState(false);
  /** ב-Expo Go: HTML של דוח להצגה במודל תצוגה לפני הדפסה */
  const [printPreviewHtml, setPrintPreviewHtml] = useState<string | null>(null);
  const [printPreviewVisible, setPrintPreviewVisible] = useState(false);
  const [advancedWindowModalVisible, setAdvancedWindowModalVisible] = useState(false);
  /** תמונת חלון בהגדלה – בסיס base64 או null כשהמודל סגור */
  const [imagePreviewBase64, setImagePreviewBase64] = useState<string | null>(null);
  // אילו עמודות/שורות להציג בטבלת ה-PDF (ברירת מחדל: הכל)
  const [pdfShowDimensions, setPdfShowDimensions] = useState(true);
  const [pdfShowQuantity, setPdfShowQuantity] = useState(true);
  const [pdfShowProfile, setPdfShowProfile] = useState(true);
  const [pdfShowCuttingShape, setPdfShowCuttingShape] = useState(true);
  const [pdfShowCuttingDim, setPdfShowCuttingDim] = useState(true);
  const [pdfShowValues, setPdfShowValues] = useState(true);

  // Map calculation keys to predefined Hebrew labels
  // Helper function to get calculated values for a measurement
  // Only calculates values for formulas that have actual values (not empty)
  // productOverride: optional product to use (e.g. with merged formulas for PDF)
  const getCalculatedValues = (measurement: any, productOverride?: { customFormulas?: { label?: string; formula?: string; quantity?: number; profileNumber?: string }[]; productNum?: string; productName?: string }) => {
    const product = productOverride ?? products.find(p => p.productName === measurement.productName);
    const length = parseFloat(measurement.length);
    const width = parseFloat(measurement.width);
    let fixedLength: number | undefined;
    if (measurement.fixedLength !== undefined && measurement.fixedLength !== null && measurement.fixedLength !== '') {
      const parsed = parseFloat(measurement.fixedLength);
      fixedLength = Number.isFinite(parsed) ? parsed : undefined;
    }
    if (isNaN(length) || isNaN(width) || !product) {
      return { values: {}, quantities: {} };
    }
    
    let calculatedValues: Record<string, number | string> = {};
    let quantities: Record<string, number> = {};
    
    // Only calculate values for formulas that are defined and have values
    if (product.customFormulas && product.customFormulas.length > 0) {
      product.customFormulas.forEach(formula => {
        if (!formula.label) return;
        
        const formulaStr = formula.formula || '';
        const isFormulaEmpty = !formulaStr.trim() || formulaStr.trim() === 'no';
        
        if (formula.label === 'תריס הזזה' || formula.label === 'תריס') return;
        
        if (!isFormulaEmpty) {
          try {
            // H / H1: עבור מוצר תריס – H=גובה כולל, H1=גובה כולל−280 (productNum נדרש לחישוב)
            const isTrisForEval = measurement.productName === PRODUCT_NAME_TRIS || measurement.productName === PRODUCT_NAME_TRIS_MASILA || measurement.productName === PRODUCT_NAME_MONOBLOK_30_6MM || (typeof measurement.productName === 'string' && measurement.productName.includes('עם תריס') && measurement.productName.includes('1700'));
            const productNumForEval = (product?.productNum && String(product.productNum).trim()) || (measurement.productName === PRODUCT_NAME_MONOBLOK_30_6MM ? '1700-3-monoblok30-6mm' : isTrisForEval ? '1700-2-reshet-monoblok30-tris' : undefined);
            let result = evaluateFormula(formulaStr, length, width, fixedLength, productNumForEval);
            let qty = typeof (formula as any).quantity === 'number' && isFinite((formula as any).quantity)
              ? Math.max(1, (formula as any).quantity)
              : 1;
            // 4 נתיבים 2 זכוכית 2 תריס / 5 נתיבים 2 זכוכית רשת 2 תריס: n=(H−157.5)/45.5, שלב תריס כמות 2n, מוט מוביל 45.5(n1−1)+20
            const is4_2glass_2tris = measurement.productName === PRODUCT_NAME_4_2GLASS_2TRIS_1200 || (product?.productNum && String(product.productNum).trim() === '1700-4-2glass-2tris-1200');
            const is5_2glass_reshet_2tris = measurement.productName === PRODUCT_NAME_5_2GLASS_RESHET_2TRIS_1200 || (product?.productNum && String(product.productNum).trim() === '1700-5-2glass-reshet-2tris-1200');
            if (is4_2glass_2tris || is5_2glass_reshet_2tris) {
              if (formula.label === 'שלב תריס') {
                // כמות מה-DB אם קיימת (מספר או מחרוזת); אחרת חישוב 2n מגובה. מאפשרים 0.
                const raw = (formula as any).quantity;
                const numFromDb = typeof raw === 'number' && isFinite(raw) ? raw : (typeof raw === 'string' ? parseInt(raw, 10) : NaN);
                const fromDb = !isNaN(numFromDb) && numFromDb >= 0;
                if (fromDb) {
                  qty = Math.max(0, Math.floor(numFromDb));
                  quantities[formula.label] = qty;
                } else {
                  const n = Math.max(0, Math.floor((length - 157.5) / 45.5));
                  qty = 2 * n;
                  quantities[formula.label] = qty;
                }
              } else if (formula.label === 'מוט מוביל מנוקב (1 לכל כנף)') {
                const n1 = Math.min(22, Math.max(1, Math.floor((length - 157.5) / 45.5)));
                result = 45.5 * (n1 - 1) + 20;
                const rawMot = (formula as any).quantity;
                const numMotFromDb = typeof rawMot === 'number' && isFinite(rawMot) ? rawMot : (typeof rawMot === 'string' ? parseInt(rawMot, 10) : NaN);
                if (!isNaN(numMotFromDb) && numMotFromDb >= 0) {
                  qty = Math.max(0, Math.floor(numMotFromDb));
                  quantities[formula.label] = qty;
                } else {
                  qty = 2;
                  quantities[formula.label] = 2;
                }
              }
            }
            // חלון כיס 2 נתיבים כנפיים זהות: n=(H−157.5)/45.5, שלב תריס כמות n (לא 2n), מוט מוביל 45.5(n1−1)+20
            const isKis2Tris = measurement.productName === PRODUCT_NAME_KIS_2_IDENTICAL_TRIS_1200 || (product?.productNum && String(product.productNum).trim() === 'kis-2-netivim-zchuchit-tris-1200');
            const isKisDouble2Tris = measurement.productName === PRODUCT_NAME_KIS_DOUBLE_2_IDENTICAL_TRIS_1200 || (product?.productNum && String(product.productNum).trim() === 'kis-double-2-netivim-zchuchit-tris-1200');
            const isKis3ReshetTris = measurement.productName === PRODUCT_NAME_KIS_3_IDENTICAL_RESHET_TRIS_1200 || (product?.productNum && String(product.productNum).trim() === 'kis-3-netivim-zchuchit-reshet-tris-1200');
            const isKisDouble3ReshetTris = measurement.productName === PRODUCT_NAME_KIS_DOUBLE_3_IDENTICAL_RESHET_TRIS_1200 || (product?.productNum && String(product.productNum).trim() === 'kis-double-3-netivim-zchuchit-reshet-tris-1200');
            if (isKis2Tris || isKisDouble2Tris || isKis3ReshetTris || isKisDouble3ReshetTris) {
              if (formula.label === 'שלב תריס') {
                const raw = (formula as any).quantity;
                const numFromDb = typeof raw === 'number' && isFinite(raw) ? raw : (typeof raw === 'string' ? parseInt(raw, 10) : NaN);
                const fromDb = !isNaN(numFromDb) && numFromDb >= 0;
                if (fromDb) {
                  qty = Math.max(0, Math.floor(numFromDb));
                  quantities[formula.label] = qty;
                } else {
                  const n = Math.max(0, Math.floor((length - 157.5) / 45.5));
                  qty = n;
                  quantities[formula.label] = qty;
                }
              } else if (formula.label === 'מוט מוביל מנוקב (1 לכל כנף)') {
                const n1 = Math.min(22, Math.max(1, Math.floor((length - 157.5) / 45.5)));
                result = 45.5 * (n1 - 1) + 20;
                const rawMot = (formula as any).quantity;
                const numMotFromDb = typeof rawMot === 'number' && isFinite(rawMot) ? rawMot : (typeof rawMot === 'string' ? parseInt(rawMot, 10) : NaN);
                if (!isNaN(numMotFromDb) && numMotFromDb >= 0) {
                  qty = Math.max(0, Math.floor(numMotFromDb));
                  quantities[formula.label] = qty;
                } else {
                  qty = 2;
                  quantities[formula.label] = 2;
                }
              }
            }
            if (typeof result === 'number' && !isNaN(result) && isFinite(result)) {
              calculatedValues[formula.label] = result;
              quantities[formula.label] = qty;
            }
          } catch {
            // If evaluation fails, don't add value (will show '-' in table)
          }
        }
      });
    }
    
    return { values: calculatedValues, quantities };
  };

  const productNeedsFixedLength = (productName: string): boolean => {
    if (productName === PRODUCT_NAME_TRIS || productName === PRODUCT_NAME_TRIS_MASILA || productName === PRODUCT_NAME_MONOBLOK_30_6MM) return false; // תריס / מונובלוק 30: רק רוחב + גובה
    const product = products.find(p => p.productName === productName);
    if (!product?.customFormulas?.length) return false;
    return product.customFormulas.some((f: { formula?: string }) =>
      /fixedLength|hight2/i.test(String(f.formula || ''))
    );
  };

  const handlePrint = () => setPrintOptionsModalVisible(true);

  // ביצוע ההדפסה בפועל (משתמש ב-state של בחירת עמודות)
  const executePrint = async () => {
    setPrintOptionsModalVisible(false);
    try {
      // Group measurements by product category
      const measurementsByCategory: Record<string, typeof finalFilteredMeasurements> = {};
      
      finalFilteredMeasurements.forEach(measurement => {
        const product = products.find(p => p.productName === measurement.productName);
        const category = product?.category || 'אחר';
        
        if (!measurementsByCategory[category]) {
          measurementsByCategory[category] = [];
        }
        measurementsByCategory[category].push(measurement);
      });

      // PDF/Print page – A4 landscape (297×210mm), margin 15mm ≈ 267mm usable width, table fits
      const printTableCss = `
            @page { size: A4 landscape; margin: 15mm; }
            * { box-sizing: border-box; }
            html, body { margin: 0; padding: 0; font-family: Arial, sans-serif; direction: rtl; color: #000; font-size: 11px; background: #fff; }
            .print-page { padding: 16px; max-width: 100%; border: 2px solid #b0b8c0; border-radius: 10px; box-shadow: 0 2px 12px rgba(0,0,0,0.08); background: #fff; }
            h1 { text-align: center; margin: 0 0 6px 0; font-size: 16px; font-weight: bold; page-break-after: avoid; }
            .page-header { text-align: center; margin-bottom: 12px; padding-bottom: 10px; border-bottom: 2px solid #333; page-break-after: avoid; }
            .page-header p { margin: 2px 0; font-weight: bold; color: #000; }
            h2 { text-align: center; margin: 14px 0 8px 0; font-size: 14px; font-weight: bold; color: #000; page-break-after: avoid; }
            .product-block { page-break-inside: auto; margin-bottom: 14px; clear: both; }
            .product-title-bar { background: #e8e8e8; padding: 6px 10px; margin: 0; font-size: 12px; font-weight: bold; color: #000; border: 1px solid #999; border-bottom: none; page-break-after: avoid; }
            .table-wrap { width: 100%; direction: rtl; margin-bottom: 12px; }
            table { width: 100%; border-collapse: collapse; table-layout: fixed; margin: 0; font-size: 10px; border: 1px solid #000; direction: rtl; empty-cells: show; page-break-inside: auto; word-wrap: break-word; overflow-wrap: break-word; }
            thead { display: table-header-group; }
            thead tr { background: #fff; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            tbody tr { page-break-inside: avoid; }
            table, th, td { font-size: 10px; padding: 4px 3px; }
            th, td { border: 1px solid #000; color: #000; font-weight: bold; line-height: 1.3; vertical-align: middle; }
            th { background-color: #fff; color: #333; text-align: center; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            th .th-qty { font-size: 1em; font-weight: bold; display: block; margin-bottom: 2px; white-space: nowrap; }
            th .th-label { display: block; word-break: break-word; overflow-wrap: break-word; white-space: normal; line-height: 1.25; color: #333; font-weight: bold; }
            th.th-profile { font-size: 0.95em; color: #555; vertical-align: middle; min-height: 40px; padding: 4px 3px; }
            th.th-profile .profile-cross-img { max-width: 36px; max-height: 30px; width: auto; height: auto; object-fit: contain; display: block; margin: 0 auto 2px auto; }
            th.th-profile .profile-num { display: block; font-weight: bold; font-size: 11px; }
            th.th-profile-label { font-size: 0.95em; color: #333; text-align: right; }
            .print-note { margin-top: 10px; padding: 8px 12px; font-size: 13px; font-weight: bold; color: #333; background: #f0f0f0; border-right: 3px solid #555; direction: rtl; text-align: right; }
            .print-legend { margin-top: 6px; padding: 4px 8px; font-size: 12px; color: #555; direction: rtl; text-align: right; }
            th.th-cutting { text-align: center; vertical-align: middle; padding: 2px 2px; }
            .th-cutting .cutting-svg { display: inline-block; vertical-align: middle; max-width: 32px; max-height: 16px; }
            .th-cutting .cutting-svg svg { max-width: 32px; max-height: 16px; width: auto; height: auto; }
            th.th-cutting-dim { font-size: 0.95em; color: #333; text-align: center; vertical-align: middle; padding: 4px 3px; }
            td { background-color: #fff; text-align: center; font-weight: bold; }
            img.pdf-thumb { max-width: 56px; max-height: 42px; object-fit: contain; display: block; margin: 0 auto; }
            .print-window-preview { margin-top: 14px; padding: 14px; border: 1px solid #b0b8c0; border-radius: 10px; background: #fff; text-align: center; box-shadow: 0 1px 6px rgba(0,0,0,0.06); page-break-inside: avoid; }
            .print-window-preview-title { font-size: 11px; font-weight: bold; margin-bottom: 10px; color: #333; direction: rtl; }
            .print-window-preview-img { max-width: 240px; max-height: 200px; object-fit: contain; display: block; margin: 0 auto; border-radius: 8px; border: 1px solid #ddd; }
            tbody tr:nth-child(even) td { background-color: #fff; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            .value-cell { font-weight: bold; }
            th.dimension-cell, td.dimension-cell { width: 1%; white-space: nowrap; direction: ltr; unicode-bidi: isolate; font-weight: bold; }
            td.glass-type-cell, th.glass-type-cell { white-space: normal; word-break: break-word; overflow-wrap: break-word; min-width: 3em; }
            .cell-inner { display: block; text-align: center; padding: 4px 3px; line-height: 1.3; box-sizing: border-box; width: 100%; font-weight: bold; }
            td.num-cell { direction: ltr; unicode-bidi: isolate; }
            td .value-cell { white-space: nowrap; direction: ltr; unicode-bidi: isolate; }
            @media print {
              html, body { margin: 0; padding: 0; background: #fff; }
              .print-page { padding: 10px; border: 1px solid #999; border-radius: 6px; background: #fff; box-shadow: none; }
              table, th, td { font-size: 12px !important; padding: 4px 3px !important; font-weight: bold !important; }
              .cell-inner { padding: 4px 3px !important; font-weight: bold !important; }
            }
          `;

      const categoryKeys = Object.keys(measurementsByCategory);
      const htmlParts: string[] = [];

      try {
          // Build HTML per category; on web open print window, on native collect for preview
          categoryKeys.forEach((category, categoryIndex) => {
        const categoryMeasurements = measurementsByCategory[category];
            const byProduct: Record<string, typeof categoryMeasurements> = {};
            categoryMeasurements.forEach(m => {
              if (!byProduct[m.productName]) byProduct[m.productName] = [];
              byProduct[m.productName].push(m);
            });

            let tablesHtml = `<h2>${category}</h2>`;
            Object.keys(byProduct).forEach(productName => {
              const productMeasurements = byProduct[productName];
              const product = products.find(p => p.productName === productName);
              // מוצר 3 נתיבים מונובלוק 30 / 4 נתיבים: אם ה-API לא החזיר רוחב/גובה זיגוג – מוסיפים כדי שיופיעו ב-PDF
              const glazingDefaults = productName === PRODUCT_NAME_MONOBLOK_30_6MM ? [
                { id: 'glazing-width', label: 'רוחב זיגוג', formula: 'width/3-54', quantity: 3, profileNumber: undefined as string | undefined },
                { id: 'glazing-height', label: 'גובה זיגוג', formula: 'hight1-137', quantity: 3, profileNumber: undefined as string | undefined },
              ] : productName === PRODUCT_NAME_4_NETIVIM_14MM ? [
                { id: 'glazing-width-4', label: 'רוחב זיגוג', formula: 'width/4-31', quantity: 4, profileNumber: undefined as string | undefined },
                { id: 'glazing-height-4', label: 'גובה זיגוג', formula: 'length-137', quantity: 4, profileNumber: undefined as string | undefined },
              ] : productName === PRODUCT_NAME_4_2GLASS_2TRIS_1200 ? [
                { id: 'glazing-4-2', label: 'רוחב זיגוג', formula: 'width/2-53', quantity: 2, profileNumber: undefined as string | undefined },
                { id: 'glazing-h-4-2', label: 'גובה זיגוג', formula: 'length-124', quantity: 2, profileNumber: undefined as string | undefined },
              ] : productName === PRODUCT_NAME_5_2GLASS_RESHET_2TRIS_1200 ? [
                { id: 'glazing-5-2', label: 'רוחב זיגוג', formula: 'width/2-53', quantity: 2, profileNumber: undefined as string | undefined },
                { id: 'glazing-h-5-2', label: 'גובה זיגוג', formula: 'length-124', quantity: 2, profileNumber: undefined as string | undefined },
              ] : productName === PRODUCT_NAME_5_3GLASS_2RESHET ? [
                { id: 'glazing-5-3', label: 'רוחב זיגוג', formula: 'width/3-39', quantity: 3, profileNumber: undefined as string | undefined },
                { id: 'glazing-h-5-3', label: 'גובה זיגוג', formula: 'length-124', quantity: 3, profileNumber: undefined as string | undefined },
              ] : productName === PRODUCT_NAME_KIS_2_IDENTICAL_TRIS_1200 ? [
                { id: 'glazing-kis-2', label: 'רוחב זיגוג', formula: 'width-132', quantity: 1, profileNumber: undefined as string | undefined },
                { id: 'glazing-h-kis-2', label: 'גובה זיגוג', formula: 'length-134', quantity: 1, profileNumber: undefined as string | undefined },
              ] : productName === PRODUCT_NAME_KIS_DOUBLE_2_IDENTICAL_TRIS_1200 ? [
                { id: 'glazing-kis-double', label: 'רוחב זיגוג', formula: 'width/2-63', quantity: 1, profileNumber: undefined as string | undefined },
                { id: 'glazing-h-kis-double', label: 'גובה זיגוג', formula: 'length-134', quantity: 1, profileNumber: undefined as string | undefined },
              ] : productName === PRODUCT_NAME_KIS_3_IDENTICAL_RESHET_TRIS_1200 ? [
                { id: 'glazing-kis-3', label: 'רוחב זיגוג', formula: 'width/2-63', quantity: 2, profileNumber: undefined as string | undefined },
                { id: 'glazing-h-kis-3', label: 'גובה זיגוג', formula: 'length-134', quantity: 2, profileNumber: undefined as string | undefined },
              ] : productName === PRODUCT_NAME_KIS_DOUBLE_3_IDENTICAL_RESHET_TRIS_1200 ? [
                { id: 'glazing-kis-double-3', label: 'רוחב זיגוג', formula: 'width/2-63', quantity: 2, profileNumber: undefined as string | undefined },
                { id: 'glazing-h-kis-double-3', label: 'גובה זיגוג', formula: 'length-134', quantity: 2, profileNumber: undefined as string | undefined },
              ] : productName === PRODUCT_NAME_7600_2_NETIVIM_2_KANAFIM_RESHET ? [
                { id: 'glazing-7600-2', label: 'רוחב זיגוג', formula: 'width/2-67', quantity: 2, profileNumber: undefined as string | undefined },
                { id: 'glazing-h-7600-2', label: 'גובה זיגוג', formula: 'length-162', quantity: 2, profileNumber: undefined as string | undefined },
              ] : productName === PRODUCT_NAME_7600_2_KAVUA_TACHTON_RESHET ? [
                { id: 'glazing-7600-kavua-w', label: 'רוחב זיגוג', formula: 'width/2-67', quantity: 1, profileNumber: undefined as string | undefined },
                { id: 'glazing-7600-kavua-h', label: 'גובה זיגוג', formula: 'hight1-163', quantity: 1, profileNumber: undefined as string | undefined },
                { id: 'glazing-7600-kavua-fw', label: 'רוחב זיגוג לקבוע', formula: 'width/2-37', quantity: 1, profileNumber: undefined as string | undefined },
                { id: 'glazing-7600-kavua-fh', label: 'גובה זיגוג לקבוע', formula: 'hight2-28.5', quantity: 1, profileNumber: undefined as string | undefined },
              ] : productName === PRODUCT_NAME_7600_3_2GLASS_1RESHET ? [
                { id: 'glazing-7600-3-2-1-w', label: 'רוחב זיגוג', formula: 'width/2-67', quantity: 1, profileNumber: undefined as string | undefined },
                { id: 'glazing-7600-3-2-1-h', label: 'גובה זיגוג', formula: 'length-146', quantity: 1, profileNumber: undefined as string | undefined },
              ] : productName === PRODUCT_NAME_7600_3_3KANAFIM ? [
                { id: 'glazing-7600-3-3-w', label: 'רוחב זיגוג', formula: 'width/3-45', quantity: 1, profileNumber: undefined as string | undefined },
                { id: 'glazing-7600-3-3-h', label: 'גובה זיגוג', formula: 'length-146', quantity: 1, profileNumber: undefined as string | undefined },
              ] : productName === PRODUCT_NAME_7600_3_3KANAFIM_45MM ? [
                { id: 'glazing-7600-3-3-45-w', label: 'רוחב זיגוג', formula: 'width/3-45', quantity: 1, profileNumber: undefined as string | undefined },
                { id: 'glazing-7600-3-3-45-h', label: 'גובה זיגוג', formula: 'length-162', quantity: 1, profileNumber: undefined as string | undefined },
              ] : [];
              const hasGlazingFromApi = product?.customFormulas?.some((f: { label?: string }) => f.label === 'רוחב זיגוג' || f.label === 'גובה זיגוג');
              const productForPdf = ((productName === PRODUCT_NAME_MONOBLOK_30_6MM || productName === PRODUCT_NAME_4_NETIVIM_14MM || productName === PRODUCT_NAME_4_2GLASS_2TRIS_1200 || productName === PRODUCT_NAME_5_2GLASS_RESHET_2TRIS_1200 || productName === PRODUCT_NAME_5_3GLASS_2RESHET || productName === PRODUCT_NAME_KIS_2_IDENTICAL_TRIS_1200 || productName === PRODUCT_NAME_KIS_DOUBLE_2_IDENTICAL_TRIS_1200 || productName === PRODUCT_NAME_KIS_3_IDENTICAL_RESHET_TRIS_1200 || productName === PRODUCT_NAME_KIS_DOUBLE_3_IDENTICAL_RESHET_TRIS_1200 || productName === PRODUCT_NAME_7600_2_NETIVIM_2_KANAFIM_RESHET || productName === PRODUCT_NAME_7600_2_KAVUA_TACHTON_RESHET || productName === PRODUCT_NAME_7600_3_2GLASS_1RESHET || productName === PRODUCT_NAME_7600_3_3KANAFIM || productName === PRODUCT_NAME_7600_3_3KANAFIM_45MM) && product && !hasGlazingFromApi && glazingDefaults.length > 0)
                ? { ...product, customFormulas: [...(product.customFormulas || []), ...glazingDefaults] }
                : product;
              const productCategory = product?.category || category;
              // Labels for this product only (category base + this product's custom formulas)
              const categoryLabels = getFormulaLabelsByCategory(productCategory as any);
              const productLabels = new Set<string>();
              categoryLabels.forEach(l => productLabels.add(l));
              productForPdf?.customFormulas?.forEach((formula: { label?: string }) => {
                // Skip only UI-only options (not table columns): תריס הזזה, סוג תריס. Do NOT skip labels that contain "תריס" (e.g. ארגז תריס – רוחב, מסילה לתריס).
                if (!formula.label || formula.label === 'תריס הזזה' || formula.label === 'סוג תריס') return;
                productLabels.add(formula.label);
              });
              let formulaLabels = Array.from(productLabels).filter(l => l !== 'תחת זיגוג');
              if (productName === PRODUCT_NAME_KAVUA_3_TACHTON) {
                formulaLabels = TABLE_ORDER_1700_3_KAVUA_TACHTON.filter(l => formulaLabels.includes(l)).concat(formulaLabels.filter(l => !TABLE_ORDER_1700_3_KAVUA_TACHTON.includes(l)));
              }
              if (productName === PRODUCT_NAME_KAVUA_3_ELYON) {
                formulaLabels = TABLE_ORDER_1700_3_KAVUA_ELYON.filter(l => formulaLabels.includes(l)).concat(formulaLabels.filter(l => !TABLE_ORDER_1700_3_KAVUA_ELYON.includes(l)));
              }
              if (productName === PRODUCT_NAME_MONOBLOK_30_6MM) {
                formulaLabels = TABLE_ORDER_1700_3_MONOBLOK_30_6MM.filter(l => formulaLabels.includes(l)).concat(formulaLabels.filter(l => !TABLE_ORDER_1700_3_MONOBLOK_30_6MM.includes(l)));
              }
              if (productName === PRODUCT_NAME_KAVUA_3_TACHTON_MONOBLOK30_14MM) {
                formulaLabels = TABLE_ORDER_1700_3_KAVUA_TACHTON_MONOBLOK30_14MM.filter(l => formulaLabels.includes(l)).concat(formulaLabels.filter(l => !TABLE_ORDER_1700_3_KAVUA_TACHTON_MONOBLOK30_14MM.includes(l)));
              }
              if (productName === PRODUCT_NAME_4_NETIVIM_14MM) {
                formulaLabels = TABLE_ORDER_1700_4_14MM.filter(l => formulaLabels.includes(l)).concat(formulaLabels.filter(l => !TABLE_ORDER_1700_4_14MM.includes(l)));
              }
              if (productName === PRODUCT_NAME_4_2GLASS_2TRIS_1200) {
                formulaLabels = TABLE_ORDER_1700_4_2GLASS_2TRIS.filter(l => formulaLabels.includes(l)).concat(formulaLabels.filter(l => !TABLE_ORDER_1700_4_2GLASS_2TRIS.includes(l)));
              }
              if (productName === PRODUCT_NAME_5_2GLASS_RESHET_2TRIS_1200) {
                formulaLabels = TABLE_ORDER_1700_5_2GLASS_RESHET_2TRIS.filter(l => formulaLabels.includes(l)).concat(formulaLabels.filter(l => !TABLE_ORDER_1700_5_2GLASS_RESHET_2TRIS.includes(l)));
              }
              if (productName === PRODUCT_NAME_5_3GLASS_2RESHET) {
                formulaLabels = TABLE_ORDER_1700_5_3GLASS_2RESHET.filter(l => formulaLabels.includes(l)).concat(formulaLabels.filter(l => !TABLE_ORDER_1700_5_3GLASS_2RESHET.includes(l)));
              }
              if (productName === PRODUCT_NAME_KIS_2_IDENTICAL_TRIS_1200) {
                formulaLabels = TABLE_ORDER_KIS_2_IDENTICAL_TRIS.filter(l => formulaLabels.includes(l)).concat(formulaLabels.filter(l => !TABLE_ORDER_KIS_2_IDENTICAL_TRIS.includes(l)));
              }
              if (productName === PRODUCT_NAME_KIS_DOUBLE_2_IDENTICAL_TRIS_1200 || productName === PRODUCT_NAME_KIS_3_IDENTICAL_RESHET_TRIS_1200) {
                formulaLabels = TABLE_ORDER_KIS_DOUBLE_2_IDENTICAL_TRIS.filter(l => formulaLabels.includes(l)).concat(formulaLabels.filter(l => !TABLE_ORDER_KIS_DOUBLE_2_IDENTICAL_TRIS.includes(l)));
              }
              if (productName === PRODUCT_NAME_KIS_DOUBLE_3_IDENTICAL_RESHET_TRIS_1200) {
                formulaLabels = TABLE_ORDER_KIS_DOUBLE_3_IDENTICAL_RESHET_TRIS.filter(l => formulaLabels.includes(l)).concat(formulaLabels.filter(l => !TABLE_ORDER_KIS_DOUBLE_3_IDENTICAL_RESHET_TRIS.includes(l)));
              }
              if (productName === PRODUCT_NAME_7600_2_NETIVIM_2_KANAFIM_RESHET) {
                formulaLabels = TABLE_ORDER_7600_2_NETIVIM_2_KANAFIM_RESHET.filter(l => formulaLabels.includes(l)).concat(formulaLabels.filter(l => !TABLE_ORDER_7600_2_NETIVIM_2_KANAFIM_RESHET.includes(l)));
              }
              if (productName === PRODUCT_NAME_7600_2_KAVUA_TACHTON_RESHET) {
                formulaLabels = TABLE_ORDER_7600_2_KAVUA_TACHTON_RESHET.filter(l => formulaLabels.includes(l)).concat(formulaLabels.filter(l => !TABLE_ORDER_7600_2_KAVUA_TACHTON_RESHET.includes(l)));
              }
              if (productName === PRODUCT_NAME_7600_3_2GLASS_1RESHET) {
                formulaLabels = TABLE_ORDER_7600_3_2GLASS_1RESHET.filter(l => formulaLabels.includes(l)).concat(formulaLabels.filter(l => !TABLE_ORDER_7600_3_2GLASS_1RESHET.includes(l)));
              }
              if (productName === PRODUCT_NAME_7600_3_3KANAFIM) {
                formulaLabels = TABLE_ORDER_7600_3_3KANAFIM.filter(l => formulaLabels.includes(l)).concat(formulaLabels.filter(l => !TABLE_ORDER_7600_3_3KANAFIM.includes(l)));
              }
              if (productName === PRODUCT_NAME_7600_3_3KANAFIM_45MM) {
                formulaLabels = TABLE_ORDER_7600_3_3KANAFIM_45MM.filter(l => formulaLabels.includes(l)).concat(formulaLabels.filter(l => !TABLE_ORDER_7600_3_3KANAFIM_45MM.includes(l)));
              }
              const hasBauhausGlazingLabels = formulaLabels.includes('רוחב זיגוג') && ['גובה זיגוג פאנל 1', 'גובה זיגוג פאנל 2', 'גובה זיגוג פאנל 3', 'גובה זיגוג פאנל 4'].every(p => formulaLabels.includes(p));
              if (productName === PRODUCT_NAME_7600_2_BAUHAUS || (typeof productName === 'string' && productName.includes('7600') && productName.includes('באוהאוס')) || product?.productNum === '7600-2-netivim-2-kanafim-reshet-bauhaus' || hasBauhausGlazingLabels) {
                formulaLabels = TABLE_ORDER_7600_2_BAUHAUS.filter(l => formulaLabels.includes(l)).concat(formulaLabels.filter(l => !TABLE_ORDER_7600_2_BAUHAUS.includes(l)));
              }
              // באוהאוס (לפי תוכן התוויות): רוחב זיגוג ליד כל גובה פאנל – 8 עמודות; לא תלוי בשם מוצר
              const idxR = formulaLabels.indexOf('רוחב זיגוג');
              const panelLabels = ['גובה זיגוג פאנל 1', 'גובה זיגוג פאנל 2', 'גובה זיגוג פאנל 3', 'גובה זיגוג פאנל 4'];
              if (idxR >= 0 && formulaLabels[idxR + 1] === 'גובה זיגוג פאנל 1' && formulaLabels[idxR + 2] === 'גובה זיגוג פאנל 2' && formulaLabels[idxR + 3] === 'גובה זיגוג פאנל 3' && formulaLabels[idxR + 4] === 'גובה זיגוג פאנל 4') {
                const before = formulaLabels.slice(0, idxR);
                const after = formulaLabels.slice(idxR + 5);
                const expanded = panelLabels.flatMap(p => ['רוחב זיגוג', p]);
                formulaLabels = [...before, ...expanded, ...after];
              }
              // רוחב זיגוג וגובה זיגוג – תמיד זה ליד זה (רוחב ואז גובה)
              if (formulaLabels.includes('רוחב זיגוג') && formulaLabels.includes('גובה זיגוג')) {
                const withoutG = formulaLabels.filter(l => l !== 'גובה זיגוג');
                const idxR = withoutG.indexOf('רוחב זיגוג');
                if (idxR >= 0) formulaLabels = [...withoutG.slice(0, idxR + 1), 'גובה זיגוג', ...withoutG.slice(idxR + 1)];
              }
              const firstQuantities = productMeasurements.length ? getCalculatedValues(productMeasurements[0], productForPdf).quantities : {};
              // זיהוי באוהאוס: לפי שם/מזהה או לפי הרחבה (8 עמודות רוחב+פאנל) שכבר בוצעה
              const hasBauhausExpandedColumns = formulaLabels.filter(l => l === 'רוחב זיגוג').length >= 4 && formulaLabels.some(l => l === 'גובה זיגוג פאנל 1');
              const isBauhausProduct = hasBauhausExpandedColumns || productName === PRODUCT_NAME_7600_2_BAUHAUS || (typeof productName === 'string' && productName.includes('7600') && productName.includes('באוהאוס')) || product?.productNum === '7600-2-netivim-2-kanafim-reshet-bauhaus';
              const BAUHAUS_GLAZING_QTY = 2;
              const is4or5Tris = productName === PRODUCT_NAME_4_2GLASS_2TRIS_1200 || productName === PRODUCT_NAME_5_2GLASS_RESHET_2TRIS_1200 || productName === PRODUCT_NAME_KIS_2_IDENTICAL_TRIS_1200 || productName === PRODUCT_NAME_KIS_DOUBLE_2_IDENTICAL_TRIS_1200 || productName === PRODUCT_NAME_KIS_3_IDENTICAL_RESHET_TRIS_1200 || productName === PRODUCT_NAME_KIS_DOUBLE_3_IDENTICAL_RESHET_TRIS_1200;
              // שלב תריס: כמות מ־firstQuantities (מה-DB או חישוב 2n) – לא מחשבים שוב כאן
              const isKavua3Product = productName === PRODUCT_NAME_KAVUA_3_TACHTON || productName === PRODUCT_NAME_KAVUA_3_ELYON;
              const is5_3glass_2reshet = productName === PRODUCT_NAME_5_3GLASS_2RESHET || (product?.productNum && String(product.productNum).trim() === '1700-5-3glass-2reshet');
              const isKis2Tris = productName === PRODUCT_NAME_KIS_2_IDENTICAL_TRIS_1200 || (product?.productNum && String(product.productNum).trim() === 'kis-2-netivim-zchuchit-tris-1200');
              const isKisDouble2Tris = productName === PRODUCT_NAME_KIS_DOUBLE_2_IDENTICAL_TRIS_1200 || (product?.productNum && String(product.productNum).trim() === 'kis-double-2-netivim-zchuchit-tris-1200');
              const isKis3ReshetTris = productName === PRODUCT_NAME_KIS_3_IDENTICAL_RESHET_TRIS_1200 || (product?.productNum && String(product.productNum).trim() === 'kis-3-netivim-zchuchit-reshet-tris-1200');
              const isKisDouble3ReshetTris = productName === PRODUCT_NAME_KIS_DOUBLE_3_IDENTICAL_RESHET_TRIS_1200 || (product?.productNum && String(product.productNum).trim() === 'kis-double-3-netivim-zchuchit-reshet-tris-1200');
              const kisGlazingQty = (isKis2Tris || isKisDouble2Tris) ? 1 : (isKis3ReshetTris || isKisDouble3ReshetTris) ? 2 : undefined;
              const combinedGlazingQty = (() => {
                if (isKavua3Product || productName === PRODUCT_NAME_MONOBLOK_30_6MM || productName === PRODUCT_NAME_KAVUA_3_TACHTON_MONOBLOK30_14MM) return 3;
                if (productName === PRODUCT_NAME_4_NETIVIM_14MM) return 4;
                if (kisGlazingQty !== undefined) return kisGlazingQty;
                if (is5_3glass_2reshet) return 3;
                if (productName === PRODUCT_NAME_4_2GLASS_2TRIS_1200 || productName === PRODUCT_NAME_5_2GLASS_RESHET_2TRIS_1200 || productName === PRODUCT_NAME_7600_3_2GLASS_1RESHET) return 2;
                if (productName === PRODUCT_NAME_7600_3_3KANAFIM || productName === PRODUCT_NAME_7600_3_3KANAFIM_45MM) return 3;
                return Math.max(1, (firstQuantities['רוחב זיגוג'] ?? 0) + (firstQuantities['גובה זיגוג'] ?? 0));
              })();
              const combinedFixedGlazingQty = isKavua3Product ? 3 : Math.max(1, (firstQuantities['רוחב זיגוג לקבוע'] ?? 0) + (firstQuantities['גובה זיגוג לקבוע'] ?? 0));
              const profileByLabel: Record<string, string> = {};
              productForPdf?.customFormulas?.forEach((f: { label: string; profileNumber?: string }) => {
                if (f.label) profileByLabel[f.label] = (f.profileNumber != null && String(f.profileNumber).trim() !== '') ? String(f.profileNumber).trim() : '';
              });
              // For shared labels across tables: use product value or default so same label shows same מס פרופיל when not overridden (7600: שולב → 07465)
              const defaultProfiles = (productName?.includes('7600') || product?.productNum?.includes('7600')) ? { ...DEFAULT_PROFILE_NUMBERS, ...DEFAULT_PROFILE_NUMBERS_7600 } : DEFAULT_PROFILE_NUMBERS;
              formulaLabels.forEach(l => {
                if (profileByLabel[l] === undefined && defaultProfiles[l]) profileByLabel[l] = defaultProfiles[l];
              });
              // מוצר תריס: רק רוחב + גובה, בלי עמודת "גובה כולל"
              const isTrisProductName = productName === PRODUCT_NAME_TRIS || productName === PRODUCT_NAME_TRIS_MASILA || productName === PRODUCT_NAME_MONOBLOK_30_6MM || (typeof productName === 'string' && productName.includes('עם תריס') && productName.includes('1700'));
              const showFixedCol = productNeedsFixedLength(productName) && !isTrisProductName;
              const dimCols = showFixedCol ? 3 : 2;
              const effectiveDimCols = pdfShowDimensions ? dimCols : 0;
              const showAdvancedCols = productMeasurements.some((m: { glassType?: string; imageBase64?: string }) => (m.glassType != null && m.glassType.trim() !== '') || (m.imageBase64 != null && m.imageBase64.trim() !== ''));
              // רוחב עמודת סוג זכוכית לפי השם הארוך ביותר (קטן → צר, ארוך → רחב)
              const maxGlassTypeLen = productMeasurements.reduce((max, m) => {
                const g = (m as { glassType?: string }).glassType;
                return Math.max(max, (g && String(g).trim()) ? String(g).length : 0);
              }, 0);
              const glassImageColPct = 10;
              const glassTypeColPct = !showAdvancedCols ? 0 : Math.min(14, Math.max(9, 8 + Math.ceil(maxGlassTypeLen / 4)));
              const formulaByLabel: Record<string, string> = {};
              productForPdf?.customFormulas?.forEach((f: { label?: string; formula?: string }) => { if (f.label) formulaByLabel[f.label] = (f.formula || '').trim(); });
              // מוצרים עם H / H1 / H2 (H1=גובה−אורך קבוע=אורך חלון, H2=גובה−אורך חלון=אורך קבוע): תצוגת מידת חיתוך כמו בטבלה
              const isKavuaProduct = productName === PRODUCT_NAME_KAVUA_TACHTON || productName === PRODUCT_NAME_KAVUA_ELYON || productName === PRODUCT_NAME_KAVUA_3_TACHTON || productName === PRODUCT_NAME_KAVUA_3_ELYON || productName === PRODUCT_NAME_KAVUA_3_TACHTON_MONOBLOK30_14MM || productName === PRODUCT_NAME_7600_2_KAVUA_TACHTON_RESHET || isReshetKavuaTrisProduct(productName);
              const formulaForDisplayKavua = (s: string) => s ? s.replace(/\bwidth\b/gi, 'L').replace(/\bhight1\b/gi, 'H1').replace(/\bhight2\b/gi, 'H2').replace(/\blength\b/gi, 'H').replace(/\bfixedLength\b/gi, 'H2').replace(/\bhight\b/gi, 'H').replace(/\bh\b/gi, 'H1') : '-';
              const formulaForDisplayRegular = (s: string) => s ? s.replace(/\bwidth\b/gi, 'L').replace(/\bhight1\b/gi, 'H').replace(/\bhight2\b/gi, 'H').replace(/\blength\b/gi, 'H').replace(/\bfixedLength\b/gi, 'H').replace(/\bhight\b/gi, 'H').replace(/\bh\b/gi, 'H') : '-';
              const isTrisProduct = isTrisProductName;
              // תריס: מידת חיתוך להלבשה – גובה = H+50, להלבשה חיצונית = H-300 (לא H1). override מפורש לפי תווית.
              const normLabel = (l: string) => (l || '').replace(/\u2013/g, '-').replace(/\s+/g, ' ').trim();
              const isTrisDressingHeight = (l: string) => { const n = normLabel(l); return n === 'הלבשה - גובה' || n === 'הלבשה – גובה' || (n.includes('הלבשה') && n.includes('גובה') && !n.includes('רוחב')); };
              const isTrisDressingExternal = (l: string) => { const n = normLabel(l); return n === 'הלבשה חיצונית' || n.includes('הלבשה חיצונית'); };
              const formulaForDisplayTris = (s: string, _label?: string) => {
                if (!s) return '-';
                const f = s.trim();
                const fNorm = f.replace(/\s+/g, '');
                const isDressing = /^(hight|height)1?(\+50|-300)$/i.test(fNorm);
                let g = f;
                if (isDressing) g = g.replace(/\bhight1\b/gi, 'hight').replace(/\bheight1\b/gi, 'height');
                return g.replace(/\bwidth\b/gi, 'L').replace(/\bhight1\b/gi, 'H1').replace(/\bheight1\b/gi, 'H1').replace(/\bfixedLength\b/gi, 'H').replace(/\bhight\b/gi, 'H').replace(/\bheight\b/gi, 'H').replace(/\blength\b/gi, 'H').replace(/\bhight2\b/gi, 'H').replace(/\bh\b/gi, 'H1');
              };
              const formulaForDisplay = isKavuaProduct ? formulaForDisplayKavua : isTrisProduct ? (s: string, label?: string) => formulaForDisplayTris(s, label) : (s: string) => formulaForDisplayRegular(s);
              // override: במוצר תריס – הלבשה גובה והלבשה חיצונית: רוב המוצרים H+50 / H-300; מוצר 3 נתיבים מונובלוק 30 משתמש בנוסחה מהמסד (H1+40)
              const cuttingDimForTris = (label: string, formula: string): string | null => {
                if (!isTrisProduct) return null;
                if (isTrisDressingHeight(label)) return 'H+50';
                if (isTrisDressingExternal(label)) {
                  if (product?.productNum === '1700-3-monoblok30-6mm') return null; // הנוסחה מהמסד: H1+40
                  return 'H-300';
                }
                return null;
              };
              // 7600 עם קבוע תחתון + רשת: מזוזה = H (גובה מלא)
              const is7600KavuaReshet = productName === PRODUCT_NAME_7600_2_KAVUA_TACHTON_RESHET || product?.productNum === '7600-2-kavua-tachton-reshet';
              const cuttingDim7600KavuaMzoza = (l: string): string | null => {
                if (!is7600KavuaReshet) return null;
                if (l === 'מזוזה') return 'H';
                return null;
              };
              // מוצרי 3 נתיבים עם קבוע (עליון/תחתון) + קבוע תחתון מונובלוק 14mm: הלבשה פנימית (L+50 / H+50); מזוזה H−280
              const is14mmProduct = productName === PRODUCT_NAME_KAVUA_3_TACHTON_MONOBLOK30_14MM || product?.productNum === '1700-3-kavua-tachton-monoblok30-14mm';
              const cuttingDimKavua3Dressing = (l: string): string | null => {
                if (!isKavua3Product && !is14mmProduct) return null;
                if (is14mmProduct && l === 'מזוזה') return 'H−280';
                if (l === 'הלבשה פנימית רוחב' || l === 'הלבשה פנימית – רוחב') return 'L+50';
                if (l === 'הלבשה פנימית גובה' || l === 'הלבשה פנימית – גובה') return 'H+50';
                return null;
              };
              const cuttingDim4_2glass2tris = (l: string): string | null => {
                const is4 = productName === PRODUCT_NAME_4_2GLASS_2TRIS_1200 || product?.productNum === '1700-4-2glass-2tris-1200';
                const is5 = productName === PRODUCT_NAME_5_2GLASS_RESHET_2TRIS_1200 || product?.productNum === '1700-5-2glass-reshet-2tris-1200';
                const isKis = productName === PRODUCT_NAME_KIS_2_IDENTICAL_TRIS_1200 || product?.productNum === 'kis-2-netivim-zchuchit-tris-1200';
                const isKisDouble = productName === PRODUCT_NAME_KIS_DOUBLE_2_IDENTICAL_TRIS_1200 || product?.productNum === 'kis-double-2-netivim-zchuchit-tris-1200';
                if (isKis) {
                  if (l === 'מסילה עליונה/תחתונה') return '2L−170';
                  if (l === 'מוט מוביל מנוקב (1 לכל כנף)') return '45.5(n1−1)+20';
                  if (l === 'שלב תריס') return 'L−181.5';
                  return null;
                }
                const isKis3 = productName === PRODUCT_NAME_KIS_3_IDENTICAL_RESHET_TRIS_1200 || product?.productNum === 'kis-3-netivim-zchuchit-reshet-tris-1200';
                const isKisDouble3 = productName === PRODUCT_NAME_KIS_DOUBLE_3_IDENTICAL_RESHET_TRIS_1200 || product?.productNum === 'kis-double-3-netivim-zchuchit-reshet-tris-1200';
                if (isKisDouble || isKis3 || isKisDouble3) {
                  if (l === 'מסילה עליונה/תחתונה') return '2L−60';
                  if (l === 'מוט מוביל מנוקב (1 לכל כנף)') return '45.5(n1−1)+20';
                  if (l === 'שלב תריס') return 'L/2−112.5';
                  return null;
                }
                if (!is4 && !is5) return null;
                if (l === 'מוט מוביל מנוקב (1 לכל כנף)') return '45.5(n1−1)+20';
                if (l === 'שלב תריס') return 'L/2−103';
                return null;
              };
              const formatDim = (v: string | number) => {
                const num = typeof v === 'number' ? v : parseFloat(String(v));
                return isNaN(num) ? String(v) : String(parseFloat(num.toFixed(2)));
              };
              // איחוד תאים בשורת מס פרופיל: עמודות רצופות עם אותו מס פרופיל → th אחד עם colspan. ריק → —. תמונת חתך מקטלוג אם קיימת.
              const profileDisplay = (p: string) => (p != null && String(p).trim() !== '') ? String(p).trim() : '—';
              const profileCellContent = (profile: string) => {
                if (profile === '—') return profile;
                const imgB64 = profileCatalog[profile]?.imageBase64;
                if (imgB64) return `<img src="${imgB64}" class="profile-cross-img" alt="" /><span class="profile-num">${profile}</span>`;
                return profile;
              };
              const profileRowCellsHtml = (labels: string[]) => {
                const parts: string[] = [];
                let i = 0;
                while (i < labels.length) {
                  const profile = profileDisplay(profileByLabel[labels[i]] ?? '');
                  let span = 1;
                  while (i + span < labels.length && profileDisplay(profileByLabel[labels[i + span]] ?? '') === profile) span++;
                  const content = profileCellContent(profile);
                  if (span > 1) parts.push(`<th colspan="${span}" class="th-profile">${content}</th>`);
                  else parts.push(`<th class="th-profile">${content}</th>`);
                  i += span;
                }
                return parts.join('');
              };
              // מיזוג תאי כמות: רוחב זיגוג + גובה זיגוג → תא אחד; באוהאוס: כל זוג (רוחב+פאנל N) → תא אחד "כמות 2" (לפי תוכן העמודות בלבד)
              const isBauhausPanelLabel = (l: string) => l === 'גובה זיגוג פאנל 1' || l === 'גובה זיגוג פאנל 2' || l === 'גובה זיגוג פאנל 3' || l === 'גובה זיגוג פאנל 4';
              const quantityRowCellsHtml = (labels: string[], getQty: (label: string, idx: number) => number): string => {
                const chunkHasBauhausPanels = labels.some(l => isBauhausPanelLabel(l));
                const useBauhausQty = isBauhausProduct || chunkHasBauhausPanels || (labels.includes('רוחב זיגוג') && (chunkHasBauhausPanels || (typeof productName === 'string' && productName.includes('7600') && productName.includes('באוהאוס'))));
                const qtyPerColumn = labels.map((l, idx) => {
                  if (useBauhausQty && (l === 'רוחב זיגוג' || isBauhausPanelLabel(l))) return BAUHAUS_GLAZING_QTY;
                  if (l === 'רוחב זיגוג') return combinedGlazingQty;
                  if (l === 'גובה זיגוג') return combinedGlazingQty;
                  if (l === 'רוחב זיגוג לקבוע') return combinedFixedGlazingQty;
                  if (l === 'גובה זיגוג לקבוע') return combinedFixedGlazingQty;
                  if (l === 'מוט מוביל מנוקב (1 לכל כנף)' && is4or5Tris) return firstQuantities['מוט מוביל מנוקב (1 לכל כנף)'] ?? 1;
                  if (l === 'שלב תריס' && is4or5Tris) return firstQuantities['שלב תריס'] ?? 1;
                  return getQty(l, idx);
                });
                const parts: string[] = [];
                let i = 0;
                while (i < qtyPerColumn.length) {
                  const l = labels[i];
                  const qty = qtyPerColumn[i];
                  let span = 1;
                  if (l === 'רוחב זיגוג' && i + 1 < labels.length && labels[i + 1] === 'גובה זיגוג') {
                    span = 2;
                    parts.push(`<th colspan="2" class="th-qty"><span class="th-qty">כמות: ${combinedGlazingQty}</span></th>`);
                  } else if (l === 'רוחב זיגוג' && i + 1 < labels.length && isBauhausPanelLabel(labels[i + 1])) {
                    // באוהאוס: זוג רוחב+פאנל → תא אחד "כמות 2" (תלוי רק בתוויות)
                    span = 2;
                    parts.push(`<th colspan="2" class="th-qty"><span class="th-qty">כמות 2</span></th>`);
                  } else if (isBauhausPanelLabel(l)) {
                    span = 1;
                    parts.push(`<th class="th-qty"><span class="th-qty">כמות 2</span></th>`);
                  } else {
                    while (i + span < qtyPerColumn.length && qtyPerColumn[i + span] === qty) span++;
                    const content = ((isKis2Tris || isKisDouble2Tris || isKis3ReshetTris || isKisDouble3ReshetTris) && l === 'שלב תריס') ? 'n' : `כמות: ${qty}`;
                    if (span > 1) parts.push(`<th colspan="${span}" class="th-qty"><span class="th-qty">${content}</span></th>`);
                    else parts.push(`<th class="th-qty"><span class="th-qty">${content}</span></th>`);
                  }
                  i += span;
                }
                return parts.join('');
              };
              // Split into chunks of max 15 formula columns; אל לפצל בין רוחב זיגוג לגובה זיגוג
              const formulaLabelChunks: string[][] = [];
              for (let i = 0; i < formulaLabels.length; i += MAX_FORMULA_COLUMNS_PER_TABLE) {
                formulaLabelChunks.push(formulaLabels.slice(i, i + MAX_FORMULA_COLUMNS_PER_TABLE));
              }
              for (let c = 0; c < formulaLabelChunks.length - 1; c++) {
                const chunk = formulaLabelChunks[c];
                const next = formulaLabelChunks[c + 1];
                if (chunk[chunk.length - 1] === 'רוחב זיגוג' && next[0] === 'גובה זיגוג') {
                  chunk.push('גובה זיגוג');
                  const rest = next.slice(1);
                  if (rest.length > 0) formulaLabelChunks[c + 1] = rest;
                  else formulaLabelChunks.splice(c + 1, 1);
                }
                // 7600 באוהאוס: אל לפצל בין רוחב זיגוג לגובה זיגוג פאנל 1–4 (או בין זוגות רוחב+פאנל)
                const isBauhausForChunkMerge = isBauhausProduct || (productName === PRODUCT_NAME_7600_2_BAUHAUS || (typeof productName === 'string' && productName.includes('7600') && productName.includes('באוהאוס')));
                if (isBauhausForChunkMerge && chunk[chunk.length - 1] === 'רוחב זיגוג' && next[0] === 'גובה זיגוג פאנל 1') {
                  const toMove = next.slice(0, 4);
                  chunk.push(...toMove);
                  const rest = next.slice(4);
                  if (rest.length > 0) formulaLabelChunks[c + 1] = rest;
                  else formulaLabelChunks.splice(c + 1, 1);
                }
              }
              tablesHtml += `<div class="product-block"><div class="product-title-bar">${productName}</div>`;
              if (productName === PRODUCT_NAME_KAVUA_3_TACHTON || productName === PRODUCT_NAME_KAVUA_3_ELYON || productName === PRODUCT_NAME_KAVUA_3_TACHTON_MONOBLOK30_14MM || productName === PRODUCT_NAME_7600_2_KAVUA_TACHTON_RESHET) {
                tablesHtml += '<div class="print-legend" style="margin-bottom: 6px;">H = גובה &nbsp; | &nbsp; H1 = אורך חלון (גובה − אורך קבוע) &nbsp; | &nbsp; H2 = אורך קבוע</div>';
              }
              const fixedColLabel = (productName === PRODUCT_NAME_TRIS || productName === PRODUCT_NAME_TRIS_MASILA || productName === PRODUCT_NAME_MONOBLOK_30_6MM) ? 'גובה ארגז' : 'אורך קבוע';
              formulaLabelChunks.forEach((chunkLabels, chunkIndex) => {
                const showGlassImageInThisTable = showAdvancedCols && chunkIndex === 0;
                const n = chunkLabels.length;
                const dimPct = pdfShowDimensions ? (showFixedCol ? 12 : 10) : 0;
                const glassTotalPct = showGlassImageInThisTable ? (glassTypeColPct + glassImageColPct) : 0;
                const formulaTotalPct = 100 - dimPct - glassTotalPct;
                const formulaPct = n > 0 ? (formulaTotalPct / n).toFixed(2) : 0;
                const colgroup = `<colgroup>${pdfShowDimensions ? (showFixedCol ? '<col style="width: 4%" /><col style="width: 4%" /><col style="width: 4%" />' : '<col style="width: 5%" /><col style="width: 5%" />') : ''}${Array(n).fill(`<col style="width: ${formulaPct}%" />`).join('')}${showGlassImageInThisTable ? `<col style="width: ${glassTypeColPct}%" /><col style="width: ${glassImageColPct}%" />` : ''}</colgroup>`;
                const hasGlazingChunk = chunkLabels.includes('רוחב זיגוג') && chunkLabels.includes('גובה זיגוג');
                const glassImageHeader1 = showGlassImageInThisTable ? '<th class="dimension-cell"></th><th class="dimension-cell"></th>' : '';
                const glassImageHeader2 = showGlassImageInThisTable ? '<th class="dimension-cell glass-type-cell">סוג זכוכית</th><th class="dimension-cell">תמונה</th>' : '';
                const dimCellsRow1 = pdfShowDimensions ? (showFixedCol ? `<th class="dimension-cell"></th><th class="dimension-cell"></th><th class="dimension-cell"></th>` : `<th class="dimension-cell"></th><th class="dimension-cell"></th>`) : '';
                const dimCellsRow2 = pdfShowDimensions ? (showFixedCol ? `<th class="dimension-cell">רוחב</th><th class="dimension-cell">גובה</th><th class="dimension-cell">${fixedColLabel}</th>` : `<th class="dimension-cell">רוחב</th><th class="dimension-cell">גובה</th>`) : '';
                let tableHeader: string;
                if (hasGlazingChunk) {
                  const row2Cells: string[] = [];
                  let skipNext = false;
                  for (const l of chunkLabels) {
                    if (skipNext) { skipNext = false; continue; }
                    if (l === 'רוחב זיגוג') {
                      row2Cells.push(`<th><span class="th-label">רוחב זיגוג</span></th><th><span class="th-label">גובה זיגוג</span></th>`);
                      skipNext = true;
                      continue;
                    }
                    if (l === 'גובה זיגוג') continue;
                    const idx = chunkLabels.indexOf(l);
                    if (l === 'רוחב זיגוג לקבוע' && chunkLabels[idx + 1] === 'גובה זיגוג לקבוע') {
                      row2Cells.push(`<th><span class="th-label">רוחב זיגוג לקבוע</span></th><th><span class="th-label">גובה זיגוג לקבוע</span></th>`);
                      skipNext = true;
                      continue;
                    }
                    if (l === 'גובה זיגוג לקבוע') continue;
                    row2Cells.push(`<th><span class="th-label">${l}</span></th>`);
                  }
                  const row1CellsHtml = quantityRowCellsHtml(chunkLabels, (l) => (firstQuantities[l] ?? 1));
                  const row3Part = effectiveDimCols > 0 ? `<tr><th colspan="${effectiveDimCols}" class="th-profile-label">מס פרופיל</th>${profileRowCellsHtml(chunkLabels)}${showGlassImageInThisTable ? '<th class="th-profile"></th><th class="th-profile"></th>' : ''}</tr>` : `<tr>${profileRowCellsHtml(chunkLabels)}${showGlassImageInThisTable ? '<th class="th-profile"></th><th class="th-profile"></th>' : ''}</tr>`;
                  const getCuttingCell = (label: string) => {
                    if (GLAZING_LABELS.includes(label)) return '<th class="th-cutting"></th>';
                    return `<th class="th-cutting">${getCuttingShapeHtmlForLabel(label, productName, product?.productNum)}</th>`;
                  };
                  const cuttingRowPart = effectiveDimCols > 0 ? `<tr><th colspan="${effectiveDimCols}" class="th-profile-label">צורת חיתוך</th>${chunkLabels.map(getCuttingCell).join('')}${showGlassImageInThisTable ? '<th class="th-cutting"></th><th class="th-cutting"></th>' : ''}</tr>` : `<tr>${chunkLabels.map(getCuttingCell).join('')}${showGlassImageInThisTable ? '<th class="th-cutting"></th><th class="th-cutting"></th>' : ''}</tr>`;
                  const cuttingDimRowPart = effectiveDimCols > 0 ? `<tr><th colspan="${effectiveDimCols}" class="th-profile-label">מידת חיתוך</th>${chunkLabels.map(l => {
                    if (GLAZING_LABELS.includes(l)) return '<th class="th-cutting-dim"></th>';
                    if (l === 'זווית לחיבור ארגז תריס') { const d = formulaByLabel[l] ? formulaForDisplay(formulaByLabel[l], l) : '1 (3/4)'; return `<th class="th-cutting-dim">${d}</th>`; }
                    const override = cuttingDimForTris(l, formulaByLabel[l] || '');
                    const display = cuttingDim7600KavuaMzoza(l) ?? cuttingDim4_2glass2tris(l) ?? cuttingDimKavua3Dressing(l) ?? override ?? (isKavuaProduct && (l === 'מזוזה לכנף חיצונית' || l === 'מזוזה לכנף פנימית' || l === 'הלבשה חיצונית גובה') ? 'H' : formulaForDisplay(formulaByLabel[l] || '', l));
                    return `<th class="th-cutting-dim">${display}</th>`;
                  }).join('')}${showGlassImageInThisTable ? '<th class="th-cutting-dim"></th><th class="th-cutting-dim"></th>' : ''}</tr>` : `<tr>${chunkLabels.map(l => {
                    if (GLAZING_LABELS.includes(l)) return '<th class="th-cutting-dim"></th>';
                    if (l === 'זווית לחיבור ארגז תריס') { const d = formulaByLabel[l] ? formulaForDisplay(formulaByLabel[l], l) : '1 (3/4)'; return `<th class="th-cutting-dim">${d}</th>`; }
                    const override = cuttingDimForTris(l, formulaByLabel[l] || '');
                    const display = cuttingDim7600KavuaMzoza(l) ?? cuttingDim4_2glass2tris(l) ?? cuttingDimKavua3Dressing(l) ?? override ?? (isKavuaProduct && (l === 'מזוזה לכנף חיצונית' || l === 'מזוזה לכנף פנימית' || l === 'הלבשה חיצונית גובה') ? 'H' : formulaForDisplay(formulaByLabel[l] || '', l));
                    return `<th class="th-cutting-dim">${display}</th>`;
                  }).join('')}${showGlassImageInThisTable ? '<th class="th-cutting-dim"></th><th class="th-cutting-dim"></th>' : ''}</tr>`;
                  tableHeader = (pdfShowQuantity ? `<tr>${dimCellsRow1}${row1CellsHtml}${glassImageHeader1}</tr>` : '') + `<tr>${dimCellsRow2}${row2Cells.join('')}${glassImageHeader2}</tr>` + (pdfShowProfile ? row3Part : '') + (pdfShowCuttingShape ? cuttingRowPart : '') + (pdfShowCuttingDim ? cuttingDimRowPart : '');
                } else {
                  const mainRow1 = `<tr>${dimCellsRow1}${quantityRowCellsHtml(chunkLabels, (l) => (firstQuantities[l] ?? 1))}${glassImageHeader1}</tr>`;
                  const mainRow2 = `<tr>${dimCellsRow2}${chunkLabels.map(l => `<th><span class="th-label">${l}</span></th>`).join('')}${glassImageHeader2}</tr>`;
                  const profileRow = effectiveDimCols > 0 ? `<tr><th colspan="${effectiveDimCols}" class="th-profile-label">מס פרופיל</th>${profileRowCellsHtml(chunkLabels)}${showAdvancedCols ? '<th class="th-profile"></th><th class="th-profile"></th>' : ''}</tr>` : `<tr>${profileRowCellsHtml(chunkLabels)}${showAdvancedCols ? '<th class="th-profile"></th><th class="th-profile"></th>' : ''}</tr>`;
                  const getCuttingCellElse = (label: string) => {
                    if (GLAZING_LABELS.includes(label)) return '<th class="th-cutting"></th>';
                    return `<th class="th-cutting">${getCuttingShapeHtmlForLabel(label, productName, product?.productNum)}</th>`;
                  };
                  const cuttingRowPartElse = effectiveDimCols > 0 ? `<tr><th colspan="${effectiveDimCols}" class="th-profile-label">צורת חיתוך</th>${chunkLabels.map(getCuttingCellElse).join('')}${showAdvancedCols ? '<th class="th-cutting"></th><th class="th-cutting"></th>' : ''}</tr>` : `<tr>${chunkLabels.map(getCuttingCellElse).join('')}${showAdvancedCols ? '<th class="th-cutting"></th><th class="th-cutting"></th>' : ''}</tr>`;
                  const cuttingDimRowPartElse = effectiveDimCols > 0 ? `<tr><th colspan="${effectiveDimCols}" class="th-profile-label">מידת חיתוך</th>${chunkLabels.map(l => {
                    if (GLAZING_LABELS.includes(l)) return '<th class="th-cutting-dim"></th>';
                    if (l === 'זווית לחיבור ארגז תריס') { const d = formulaByLabel[l] ? formulaForDisplay(formulaByLabel[l], l) : '1 (3/4)'; return `<th class="th-cutting-dim">${d}</th>`; }
                    const override = cuttingDimForTris(l, formulaByLabel[l] || '');
                    const display = cuttingDim7600KavuaMzoza(l) ?? cuttingDim4_2glass2tris(l) ?? cuttingDimKavua3Dressing(l) ?? override ?? (isKavuaProduct && (l === 'מזוזה לכנף חיצונית' || l === 'מזוזה לכנף פנימית' || l === 'הלבשה חיצונית גובה') ? 'H' : formulaForDisplay(formulaByLabel[l] || '', l));
                    return `<th class="th-cutting-dim">${display}</th>`;
                  }).join('')}${showAdvancedCols ? '<th class="th-cutting-dim"></th><th class="th-cutting-dim"></th>' : ''}</tr>` : `<tr>${chunkLabels.map(l => {
                    if (GLAZING_LABELS.includes(l)) return '<th class="th-cutting-dim"></th>';
                    if (l === 'זווית לחיבור ארגז תריס') { const d = formulaByLabel[l] ? formulaForDisplay(formulaByLabel[l], l) : '1 (3/4)'; return `<th class="th-cutting-dim">${d}</th>`; }
                    const override = cuttingDimForTris(l, formulaByLabel[l] || '');
                    const display = cuttingDim7600KavuaMzoza(l) ?? cuttingDim4_2glass2tris(l) ?? cuttingDimKavua3Dressing(l) ?? override ?? (isKavuaProduct && (l === 'מזוזה לכנף חיצונית' || l === 'מזוזה לכנף פנימית' || l === 'הלבשה חיצונית גובה') ? 'H' : formulaForDisplay(formulaByLabel[l] || '', l));
                    return `<th class="th-cutting-dim">${display}</th>`;
                  }).join('')}${showAdvancedCols ? '<th class="th-cutting-dim"></th><th class="th-cutting-dim"></th>' : ''}</tr>`;
                  tableHeader = (pdfShowQuantity ? mainRow1 : '') + mainRow2 + (pdfShowProfile ? profileRow : '') + (pdfShowCuttingShape ? cuttingRowPartElse : '') + (pdfShowCuttingDim ? cuttingDimRowPartElse : '');
                }
                tablesHtml += `<div class="table-wrap"><table>${colgroup}<thead>${tableHeader}</thead><tbody>`;
                productMeasurements.forEach((measurement) => {
                  const { values: calculatedValues } = getCalculatedValues(measurement, productForPdf);
                  const valueCells = pdfShowValues ? chunkLabels.map(label => {
                    const value = calculatedValues[label];
                    const valuePart = (value !== undefined && typeof value === 'number') ? String(parseFloat(value.toFixed(2))) : '-';
                    return `<td class="num-cell"><div class="cell-inner"><span class="value-cell">${valuePart}</span></div></td>`;
                  }).join('') : '';
                  const w = formatDim(measurement.width);
                  const h = formatDim(measurement.length);
                  const fixedVal = measurement.fixedLength != null && measurement.fixedLength !== '' ? formatDim(measurement.fixedLength) : '-';
                  const fixedCell = showFixedCol ? `<td class="dimension-cell"><div class="cell-inner">${fixedVal}</div></td>` : '';
                  const dimCells = pdfShowDimensions ? `<td class="dimension-cell"><div class="cell-inner">${w}</div></td><td class="dimension-cell"><div class="cell-inner">${h}</div></td>${fixedCell}` : '';
                  const adv = measurement as unknown as { glassType?: string; imageBase64?: string };
                  const glassVal = adv.glassType != null && adv.glassType.trim() !== '' ? adv.glassType.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;') : '—';
                  const imgVal = adv.imageBase64 && adv.imageBase64.trim() !== '' ? `<img src="data:image/png;base64,${adv.imageBase64}" alt="תצוגה" class="pdf-thumb" />` : '—';
                  const glassImageCells = showGlassImageInThisTable ? `<td class="dimension-cell glass-type-cell"><div class="cell-inner">${glassVal}</div></td><td class="dimension-cell"><div class="cell-inner">${imgVal}</div></td>` : '';
                  tablesHtml += `<tr>${dimCells}${valueCells}${glassImageCells}</tr>`;
                });
                tablesHtml += '</tbody></table></div>';
              });
              if ((productName === PRODUCT_NAME_KAVUA_TACHTON || productName === PRODUCT_NAME_KAVUA_ELYON || productName === PRODUCT_NAME_KAVUA_3_TACHTON || productName === PRODUCT_NAME_KAVUA_3_ELYON || productName === PRODUCT_NAME_KAVUA_3_TACHTON_MONOBLOK30_14MM || isReshetKavuaTrisProduct(productName)) && formulaLabels.some(l => profileByLabel[l] === '***')) {
                tablesHtml += `<div class="print-note">${PDF_NOTE_PROFILE_ASTERISK}</div>`;
              }
              if (productName === PRODUCT_NAME_KAVUA_TACHTON || productName === PRODUCT_NAME_KAVUA_ELYON || productName === PRODUCT_NAME_KAVUA_3_TACHTON || productName === PRODUCT_NAME_KAVUA_3_ELYON || isReshetKavuaTrisProduct(productName)) {
                tablesHtml += '<div class="print-legend">L = רוחב &nbsp; | &nbsp; H = גובה &nbsp; | &nbsp; H1 = גובה − אורך קבוע (אורך חלון) &nbsp; | &nbsp; H2 = גובה − אורך חלון (אורך קבוע)</div>';
              }
              if (isTrisProductName) {
                tablesHtml += '<div class="print-legend">H = גובה כולל &nbsp; | &nbsp; H1 = גובה חלון (גובה כולל − 280) &nbsp; | &nbsp; גובה ארגז = 280 (קבוע)</div>';
                if (formulaLabels.includes('שלב גלילה')) {
                  tablesHtml += `<div class="print-note">${PDF_NOTE_TRIS_STEPS}</div>`;
                }
              }
              if (productName === PRODUCT_NAME_KAVUA_3_TACHTON_MONOBLOK30_14MM && formulaLabels.includes('שלב גלילה')) {
                tablesHtml += `<div class="print-note">${PDF_NOTE_TRIS_STEPS}</div>`;
              }
              if ((productName === PRODUCT_NAME_4_2GLASS_2TRIS_1200 || productName === PRODUCT_NAME_5_2GLASS_RESHET_2TRIS_1200 || productName === PRODUCT_NAME_KIS_2_IDENTICAL_TRIS_1200 || productName === PRODUCT_NAME_KIS_DOUBLE_2_IDENTICAL_TRIS_1200 || productName === PRODUCT_NAME_KIS_3_IDENTICAL_RESHET_TRIS_1200 || productName === PRODUCT_NAME_KIS_DOUBLE_3_IDENTICAL_RESHET_TRIS_1200) && formulaLabels.some(l => l === 'שלב תריס' || l === 'מוט מוביל מנוקב (1 לכל כנף)')) {
                tablesHtml += `<div class="print-note">${PDF_NOTE_4_2GLASS_2TRIS}</div>`;
              }
              if (productName === PRODUCT_NAME_MONOBLOK_30_6MM) {
                tablesHtml += '<div class="print-legend">L = רוחב &nbsp; | &nbsp; H = גובה כולל &nbsp; | &nbsp; H1 = גובה חלון (גובה כולל − 280)</div>';
              }
              const advancedWithImage = productMeasurements.filter((m: { imageBase64?: string }) => m.imageBase64 && String(m.imageBase64).trim() !== '');
              if (advancedWithImage.length > 0) {
                advancedWithImage.forEach((m: { width: string; length: string; fixedLength?: string; ralColorCode?: string; ralColorName?: string; imageBase64?: string }) => {
                  const parts: string[] = [];
                  parts.push('רוחב ' + formatDim(m.width) + ' × גובה ' + formatDim(m.length));
                  if (m.fixedLength != null && m.fixedLength !== '') parts.push('אורך קבוע ' + formatDim(m.fixedLength));
                  if (m.ralColorCode || m.ralColorName) parts.push('צבע ' + [m.ralColorCode, m.ralColorName].filter(Boolean).join(' – '));
                  tablesHtml += '<div class="print-window-preview">';
                  tablesHtml += '<div class="print-window-preview-title">תצוגת חלון – ' + parts.join(' | ') + '</div>';
                  tablesHtml += '<img src="data:image/png;base64,' + m.imageBase64 + '" alt="תצוגה" class="print-window-preview-img" />';
                  tablesHtml += '</div>';
                });
              }
              tablesHtml += '</div>';
            });

            const htmlContent = `<!DOCTYPE html><html dir="rtl" lang="he"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>דוח מדידות - ${category}</title><style>${printTableCss}</style></head><body>
          <div class="print-page">
            <h1>דוח מדידות - ${category}</h1>
            <div class="page-header">
              <p><strong>תאריך יצירה:</strong> ${new Date().toLocaleString('he-IL')}</p>
              ${selectedCustomer ? `<p><strong>לקוח:</strong> ${selectedCustomer.name}</p>` : ''}
              ${selectedOrder ? `<p><strong>הזמנה:</strong> ${selectedOrder.orderName}</p>` : ''}
              <p><strong>סה"כ מדידות:</strong> ${categoryMeasurements.length}</p>
            </div>
            ${tablesHtml}
          </div>
        </body></html>`;

            if (Platform.OS === 'web') {
              setTimeout(() => {
                const printWindow = typeof window !== 'undefined' ? window.open('', '_blank') : null;
                if (printWindow) {
                  printWindow.document.write(htmlContent);
                  printWindow.document.close();
                  setTimeout(() => {
                    try { printWindow.print(); } catch (e) { console.warn('Print error:', e); }
                  }, 250);
                }
              }, categoryIndex * 2000);
            } else {
              htmlParts.push(htmlContent);
            }
          });
        if (Platform.OS !== 'web' && htmlParts.length > 0) {
          const combinedBody = htmlParts.map((h) => {
            const m = h.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
            return m ? m[1].trim() : h;
          }).join('\n');
          const fullHtml = `<!DOCTYPE html><html dir="rtl" lang="he"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>דוח מדידות</title><style>${printTableCss}</style></head><body>${combinedBody}</body></html>`;
          setPrintPreviewHtml(fullHtml);
          setPrintPreviewVisible(true);
        }
      } catch (windowError) {
        console.warn('Print/Preview error:', windowError);
        Alert.alert(t('measurements.alertInfo'), Platform.OS === 'web' ? t('measurements.infoPopups') : t('measurements.errorReport'));
      }
    } catch {
      Alert.alert(t('measurements.alertError'), t('measurements.errorReport'));
    }
  };
  const [productPickerVisible, setProductPickerVisible] = useState(false);
  const [selectedProductCategory, setSelectedProductCategory] = useState<ProductCategory | ''>('');
  const [selectedWindowType, setSelectedWindowType] = useState<string>('');
  const [editingMeasurement, setEditingMeasurement] = useState<string | null>(null);

  // Derive product "type" (e.g. 1700, 7000) from product_number or product name - for חלון sub-filter
  const getProductType = (p: { productNum?: string; productName: string }) => {
    if (p.productNum && /^\d+/.test(p.productNum)) {
      const match = p.productNum.match(/^(\d+)/);
      return match ? match[1] : (p.productName.split(' - ')[0]?.trim() || '');
    }
    const first = p.productName.split(' - ')[0]?.trim();
    return first || '';
  };
  const [formData, setFormData] = useState({
    productName: '',
    width: '',
    length: '',
    fixedLength: '',
    glassType: '' as string,
    ralColorCode: '' as string,
    ralColorName: '' as string,
  });
  const [glassPickerVisible, setGlassPickerVisible] = useState(false);
  const [ralPickerVisible, setRalPickerVisible] = useState(false);

  const resetForm = () => {
    setFormData({
      productName: '',
      width: '',
      length: '',
      fixedLength: '',
      glassType: '',
      ralColorCode: '',
      ralColorName: '',
    });
    setEditingMeasurement(null);
  };

  const openAddModal = () => {
    if (!selectedCustomerId) {
      Alert.alert('Error', 'Please select a customer first');
      return;
    }
    if (!selectedOrderId) {
      Alert.alert(t('measurements.alertError'), t('measurements.errorSelectOrder'));
      return;
    }
    resetForm();
    setModalVisible(true);
  };

  const openEditModal = (measurementId: string) => {
    console.log('Edit button clicked for measurement:', measurementId);
    const measurement = measurements.find(m => m.id === measurementId);
    console.log('Found measurement:', measurement);
    if (measurement) {
      setFormData({
        productName: measurement.productName,
        width: measurement.width,
        length: measurement.length,
        fixedLength: measurement.fixedLength ?? '',
        glassType: (measurement as { glassType?: string }).glassType ?? '',
        ralColorCode: (measurement as { ralColorCode?: string }).ralColorCode ?? '',
        ralColorName: (measurement as { ralColorName?: string }).ralColorName ?? '',
      });
      setEditingMeasurement(measurementId);
      setModalVisible(true);
      console.log('Edit modal opened');
    } else {
      console.error('Measurement not found:', measurementId);
      Alert.alert(t('measurements.alertError'), t('measurements.errorNotFound'));
    }
  };

  const closeModal = () => {
    setModalVisible(false);
    resetForm();
    setCustomerPickerVisible(false);
    setCustomerSearchQuery('');
    setOrderPickerVisible(false);
    setProductPickerVisible(false);
    setGlassPickerVisible(false);
    setRalPickerVisible(false);
    setSelectedWindowType('');
  };

  const handleSave = async () => {
    if (!formData.productName.trim() || !formData.width.trim() || 
        !formData.length.trim()) {
      Alert.alert(t('measurements.alertError'), t('measurements.errorFillFields'));
      return;
    }

    if (!selectedCustomerId) {
      Alert.alert(t('measurements.alertError'), t('measurements.errorSelectCustomer'));
      return;
    }

    if (!selectedOrderId) {
      Alert.alert(t('measurements.alertError'), t('measurements.errorSelectOrder'));
      return;
    }

    if (isNaN(parseFloat(formData.width)) || isNaN(parseFloat(formData.length))) {
      Alert.alert('שגיאה', 'רוחב וגובה חייבים להיות מספרים תקינים');
      return;
    }

    if (productNeedsFixedLength(formData.productName) && (!formData.fixedLength?.trim() || isNaN(parseFloat(formData.fixedLength)))) {
      Alert.alert('Error', (formData.productName === PRODUCT_NAME_TRIS || formData.productName === PRODUCT_NAME_TRIS_MASILA || formData.productName === PRODUCT_NAME_MONOBLOK_30_6MM) ? 'מודד זה דורש גובה כולל' : 'מודד זה דורש אורך קבוע (גובה הקבוע)');
      return;
    }

    if (productNeedsFixedLength(formData.productName) && formData.fixedLength?.trim() && formData.length?.trim() && formData.productName !== PRODUCT_NAME_TRIS && formData.productName !== PRODUCT_NAME_TRIS_MASILA && formData.productName !== PRODUCT_NAME_MONOBLOK_30_6MM) {
      const len = parseFloat(formData.length);
      const fixedLen = parseFloat(formData.fixedLength);
      if (!isNaN(len) && !isNaN(fixedLen) && fixedLen >= len) {
        Alert.alert(t('measurements.alertError'), t('measurements.errorFixedTooLong'));
        return;
      }
    }

    if (products.length === 0) {
      Alert.alert('שגיאה', 'נא להוסיף לפחות מוצר אחד קודם');
      return;
    }

    setIsLoading(true);
    try {
      // Prepare measurement data
      const measurementData: any = {
        productName: formData.productName,
        width: formData.width,
        length: formData.length,
        notes: (formData as any).notes || '',
      };
      if (productNeedsFixedLength(formData.productName) && formData.fixedLength !== undefined) {
        measurementData.fixedLength = formData.fixedLength.trim() || undefined;
      }
      if (formData.glassType?.trim()) measurementData.glassType = formData.glassType.trim();
      if (formData.ralColorCode?.trim()) measurementData.ralColorCode = formData.ralColorCode.trim();
      if (formData.ralColorName?.trim()) measurementData.ralColorName = formData.ralColorName.trim();

      // Remove shutter fields from measurements (requested: no תריס הזזה / תריס in Add Measurement)
        measurementData.tarisHazaza = null;
        measurementData.taris = null;
        measurementData.tarisType = null;

      console.log('Saving measurement data:', measurementData);

    if (editingMeasurement) {
      const measurement = measurements.find(m => m.id === editingMeasurement);
      if (measurement) {
        console.log('Updating measurement:', editingMeasurement);
        console.log('Measurement data to update:', measurementData);
        await updateMeasurement(editingMeasurement, {
          ...measurementData,
          orderId: measurement.orderId,
          glassType: formData.glassType?.trim() || undefined,
          ralColorCode: formData.ralColorCode?.trim() || undefined,
          ralColorName: formData.ralColorName?.trim() || undefined,
        });
      } else {
        console.error('Measurement not found for editing:', editingMeasurement);
        Alert.alert('שגיאה', 'המדידה לא נמצאה');
        return;
      }
      Alert.alert('הצלחה', 'המדידה עודכנה בהצלחה');
    } else {
      const newMeasurement = {
        id: Date.now().toString(),
        ...measurementData,
        orderId: selectedOrderId,
      };
      console.log('Adding new measurement:', newMeasurement);
      await addMeasurement(newMeasurement);
      Alert.alert(t('measurements.alertSuccess'), t('measurements.successAdded'));
    }
    closeModal();
    } catch (error: any) {
      Alert.alert('שגיאה', error?.message || 'שמירת המדידה נכשלה. נא לנסות שוב.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = (measurementId: string) => {
    console.log('Delete button clicked for measurement:', measurementId);
    setMeasurementToDelete(measurementId);
    setDeleteConfirmModalVisible(true);
  };

  const confirmDelete = async () => {
    if (!measurementToDelete) return;
    
    try {
      console.log('=== DELETE CONFIRMED ===');
      console.log('Measurement ID to delete:', measurementToDelete);
      console.log('ID type:', typeof measurementToDelete);
      setIsLoading(true);
      setDeleteConfirmModalVisible(false);
      
      await deleteMeasurement(measurementToDelete);
      console.log('✅ DeleteMeasurement completed, refreshing data...');
      
      // Refresh data to ensure UI is updated
      await refreshData();
      console.log('✅ Data refreshed');
      
      setMeasurementToDelete(null);
      Alert.alert(t('measurements.alertSuccess'), t('measurements.successDeleted'));
    } catch (error: any) {
      console.error('❌ Error in delete handler:', error);
      console.error('Error message:', error?.message);
      console.error('Error stack:', error?.stack);
      Alert.alert(t('measurements.alertError'), error?.message || t('measurements.errorDelete'));
    } finally {
      setIsLoading(false);
      console.log('Loading state set to false');
    }
  };

  const cancelDelete = () => {
    console.log('Delete cancelled');
    setDeleteConfirmModalVisible(false);
    setMeasurementToDelete(null);
  };

  const selectedCustomer = selectedCustomerId ? getCustomerById(selectedCustomerId) : null;
  const selectedOrder = selectedOrderId ? getOrderById(selectedOrderId) : null;
  
  // Filter orders by selected customer
  const customerOrders = selectedCustomerId 
    ? orders.filter(o => o.customerId === selectedCustomerId)
    : [];
  
  // Filter measurements by selected order (which must belong to selected customer)
  // Only show measurements when an order is selected
  let customerFilteredMeasurements: typeof measurements = [];
  
  if (selectedOrderId && selectedCustomerId) {
    // Verify that the selected order belongs to the selected customer
    const orderBelongsToCustomer = customerOrders.some(o => o.id === selectedOrderId);
    
    if (orderBelongsToCustomer) {
      // Filter measurements by the selected order
      customerFilteredMeasurements = measurements.filter(m => m.orderId === selectedOrderId);
    }
  }
  
  // Apply search filter
  const finalFilteredMeasurements = searchQuery
    ? customerFilteredMeasurements.filter((m) => {
        const query = searchQuery.toLowerCase();
        return (
          m.productName.toLowerCase().includes(query) ||
          m.width.toLowerCase().includes(query) ||
          m.length.toLowerCase().includes(query)
        );
      })
    : customerFilteredMeasurements;

  return (
    <ThemedView style={[styles.container, viewDirection(language === 'he' ? 'rtl' : 'ltr')]}>
      <ThemedView style={styles.header}>
        <ThemedText type="title" style={styles.title}>{t('measurements.title')}</ThemedText>
        <ThemedView style={styles.headerButtons}>
          <TouchableOpacity
            style={[
              styles.addButtonSecondary,
              {
                borderColor: (selectedCustomerId && selectedOrderId) ? colors.tint : colors.icon + '60',
                backgroundColor: (selectedCustomerId && selectedOrderId) ? colors.tint + '18' : colors.icon + '15',
                opacity: (selectedCustomerId && selectedOrderId) ? 1 : 0.6,
              },
            ]}
            onPress={() => (selectedCustomerId && selectedOrderId) && setAdvancedWindowModalVisible(true)}
            activeOpacity={0.8}
            disabled={!selectedCustomerId || !selectedOrderId}
          >
            <IconSymbol name="square.on.square" size={20} color={(selectedCustomerId && selectedOrderId) ? colors.tint : colors.icon} />
            <ThemedText style={[styles.addButtonTextSecondary, { color: (selectedCustomerId && selectedOrderId) ? colors.tint : colors.icon }]}>
              {t('measurements.advancedAddWindow')}
            </ThemedText>
          </TouchableOpacity>
        <TouchableOpacity
            style={[
            styles.addButton, 
            { 
              backgroundColor: (selectedCustomerId && selectedOrderId) ? colors.tint : '#ccc',
              opacity: (selectedCustomerId && selectedOrderId) ? 1 : 0.6,
              },
          ]}
          onPress={openAddModal}
          activeOpacity={0.8}
        >
          <IconSymbol name="plus" size={22} color="#fff" />
            <ThemedText style={styles.addButtonText}>{t('measurements.addMeasurement')}</ThemedText>
        </TouchableOpacity>
        </ThemedView>
      </ThemedView>

      <DashboardToolbar />

      {(dataLoading || isLoading) && (
        <ThemedView style={styles.loadingContainer}>
          <ThemedText style={styles.loadingText}>{t('measurements.loading')}</ThemedText>
        </ThemedView>
      )}

      {/* בחירת לקוח */}
      <ThemedView style={[styles.orderSelectionSection, { borderBottomColor: colors.icon + '40' }]}>
        <ThemedText style={styles.orderSelectionLabel}>{t('measurements.selectCustomer')}:</ThemedText>
        <TouchableOpacity
          style={[styles.orderSelector, { 
            borderColor: colors.icon,
            backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f5f5f5'
          }]}
          onPress={() => setCustomerPickerVisible(true)}
        >
          <ThemedText style={[styles.orderSelectorText, { color: selectedCustomerId ? colors.text : colors.icon }]}>
            {selectedCustomer ? selectedCustomer.name : t('measurements.chooseCustomer')}
          </ThemedText>
          <IconSymbol name="chevron.left" size={20} color={colors.icon} />
        </TouchableOpacity>
      </ThemedView>

      {/* בחירת הזמנה */}
      {selectedCustomerId && (
        <ThemedView style={[styles.orderSelectionSection, { borderBottomColor: colors.icon + '40' }]}>
          <ThemedText style={styles.orderSelectionLabel}>{t('measurements.selectOrder')}:</ThemedText>
          <TouchableOpacity
            style={[styles.orderSelector, { 
              borderColor: colors.icon,
              backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f5f5f5'
            }]}
            onPress={() => {
              if (customerOrders.length > 0) {
                setOrderPickerVisible(true);
              } else {
                Alert.alert(t('measurements.alertError'), t('measurements.noOrdersForCustomer'));
              }
            }}
          >
            <ThemedText style={[styles.orderSelectorText, { color: selectedOrderId ? colors.text : colors.icon }]}>
              {selectedOrder ? `${selectedOrder.orderName} (${t('measurements.orderId')}: ${selectedOrder.id})` : t('measurements.chooseOrder')}
            </ThemedText>
            <IconSymbol name="chevron.left" size={20} color={colors.icon} />
          </TouchableOpacity>
          {selectedOrder && (
            <ThemedView style={styles.orderInfo}>
              <ThemedText style={styles.orderInfoText}>
                {t('measurements.date')}: {selectedOrder.date} | {t('measurements.price')}: ₪{parseFloat(selectedOrder.price).toFixed(2)} | {t('measurements.status')}: {selectedOrder.status}
              </ThemedText>
              <ThemedText style={[styles.orderInfoSubtext, { color: colors.textSecondary || colors.icon }]}>
                {language === 'he' ? 'מחיר ההזמנה = סכום מדידות (מחיר מוצר למטר רבוע × שטח כל מדידה)' : 'Order total = sum of measurements (product price per m² × area per measurement)'}
              </ThemedText>
            </ThemedView>
          )}
        </ThemedView>
      )}

      {selectedOrderId && (
        <ThemedView style={styles.searchContainer}>
          <ThemedView style={[styles.searchInputContainer, { borderColor: colors.icon + '40' }]}>
            <IconSymbol name="magnifyingglass" size={20} color={colors.icon} style={styles.searchIcon} />
            <TextInput
              style={[styles.searchInput, { color: colors.text, textAlign: 'right' }]}
              placeholder={t('measurements.searchPlaceholder')}
              placeholderTextColor={colors.icon}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearButton}>
                <IconSymbol name="xmark.circle.fill" size={20} color={colors.icon} />
              </TouchableOpacity>
            )}
          </ThemedView>
          <TouchableOpacity
            style={[styles.printButton, { backgroundColor: colors.tint }]}
            onPress={handlePrint}
          >
            <IconSymbol name="printer" size={20} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.printButton, { backgroundColor: colors.tint, marginStart: 8 }]}
            onPress={refreshData}
            disabled={dataLoading || isLoading}
          >
            <IconSymbol name="arrow.triangle.2.circlepath" size={20} color="#fff" />
          </TouchableOpacity>
        </ThemedView>
      )}

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} scrollEnabled={!modalVisible}>
        {!selectedCustomerId ? (
          <ThemedView style={styles.emptyContainer}>
            <IconSymbol name="person" size={64} color={colors.icon} />
            <ThemedText style={styles.emptyText}>{t('measurements.emptySelectCustomer')}</ThemedText>
            <ThemedText style={styles.emptySubtext}>
              {customers.length === 0 
                ? t('measurements.emptyAddCustomer')
                : t('measurements.emptyChooseCustomer')}
            </ThemedText>
          </ThemedView>
        ) : !selectedOrderId ? (
          <ThemedView style={styles.emptyContainer}>
            <IconSymbol name="list.bullet" size={64} color={colors.icon} />
            <ThemedText style={styles.emptyText}>{t('measurements.emptySelectOrder')}</ThemedText>
            <ThemedText style={styles.emptySubtext}>
              {customerOrders.length === 0
                ? t('measurements.emptyNoOrders')
                : t('measurements.emptyChooseOrder')}
            </ThemedText>
          </ThemedView>
        ) : finalFilteredMeasurements.length === 0 ? (
          <ThemedView style={styles.emptyContainer}>
            <IconSymbol name="ruler" size={64} color={colors.icon} />
            <ThemedText style={styles.emptyText}>{t('measurements.noMeasurements')}</ThemedText>
            <ThemedText style={styles.emptySubtext}>
              {t('measurements.emptyAddFirst')}
            </ThemedText>
          </ThemedView>
        ) : (
          <ThemedView style={styles.measurementsTableWrap}>
            {/* כותרת טבלה */}
            <ThemedView style={[styles.measurementTableHeader, { borderColor: colors.icon + '25', backgroundColor: colors.tint + '18' }]}>
              <ThemedText style={[styles.measurementTableHeaderText, { color: colors.tint }]}>{t('measurements.productName')}</ThemedText>
            </ThemedView>
            {finalFilteredMeasurements.map((measurement, index) => {
            const product = products.find(p => p.productName === measurement.productName)
              || (typeof measurement.productName === 'string' && measurement.productName.includes('7600') && measurement.productName.includes('באוהאוס')
                ? products.find(p => p.productNum === '7600-2-netivim-2-kanafim-reshet-bauhaus')
                : undefined);
            const glazingForCard = measurement.productName === PRODUCT_NAME_MONOBLOK_30_6MM && product ? [
              { id: 'glazing-w', label: 'רוחב זיגוג', formula: 'width/3-54', quantity: 3, profileNumber: undefined as string | undefined },
              { id: 'glazing-h', label: 'גובה זיגוג', formula: 'hight1-137', quantity: 3, profileNumber: undefined as string | undefined },
            ] : measurement.productName === PRODUCT_NAME_4_NETIVIM_14MM && product ? [
              { id: 'glazing-w-4', label: 'רוחב זיגוג', formula: 'width/4-31', quantity: 4, profileNumber: undefined as string | undefined },
              { id: 'glazing-h-4', label: 'גובה זיגוג', formula: 'length-137', quantity: 4, profileNumber: undefined as string | undefined },
            ] : measurement.productName === PRODUCT_NAME_4_2GLASS_2TRIS_1200 && product ? [
              { id: 'glazing-4-2', label: 'רוחב זיגוג', formula: 'width/2-53', quantity: 2, profileNumber: undefined as string | undefined },
              { id: 'glazing-h-4-2', label: 'גובה זיגוג', formula: 'length-124', quantity: 2, profileNumber: undefined as string | undefined },
            ] : measurement.productName === PRODUCT_NAME_5_2GLASS_RESHET_2TRIS_1200 && product ? [
              { id: 'glazing-5-2', label: 'רוחב זיגוג', formula: 'width/2-53', quantity: 2, profileNumber: undefined as string | undefined },
              { id: 'glazing-h-5-2', label: 'גובה זיגוג', formula: 'length-124', quantity: 2, profileNumber: undefined as string | undefined },
            ] : measurement.productName === PRODUCT_NAME_5_3GLASS_2RESHET && product ? [
              { id: 'glazing-5-3', label: 'רוחב זיגוג', formula: 'width/3-39', quantity: 3, profileNumber: undefined as string | undefined },
              { id: 'glazing-h-5-3', label: 'גובה זיגוג', formula: 'length-124', quantity: 3, profileNumber: undefined as string | undefined },
            ] : measurement.productName === PRODUCT_NAME_KIS_2_IDENTICAL_TRIS_1200 && product ? [
              { id: 'glazing-kis-2', label: 'רוחב זיגוג', formula: 'width-132', quantity: 1, profileNumber: undefined as string | undefined },
              { id: 'glazing-h-kis-2', label: 'גובה זיגוג', formula: 'length-134', quantity: 1, profileNumber: undefined as string | undefined },
            ] : measurement.productName === PRODUCT_NAME_KIS_DOUBLE_2_IDENTICAL_TRIS_1200 && product ? [
              { id: 'glazing-kis-double', label: 'רוחב זיגוג', formula: 'width/2-63', quantity: 1, profileNumber: undefined as string | undefined },
              { id: 'glazing-h-kis-double', label: 'גובה זיגוג', formula: 'length-134', quantity: 1, profileNumber: undefined as string | undefined },
            ] : measurement.productName === PRODUCT_NAME_KIS_3_IDENTICAL_RESHET_TRIS_1200 && product ? [
              { id: 'glazing-kis-3', label: 'רוחב זיגוג', formula: 'width/2-63', quantity: 2, profileNumber: undefined as string | undefined },
              { id: 'glazing-h-kis-3', label: 'גובה זיגוג', formula: 'length-134', quantity: 2, profileNumber: undefined as string | undefined },
            ] : measurement.productName === PRODUCT_NAME_KIS_DOUBLE_3_IDENTICAL_RESHET_TRIS_1200 && product ? [
              { id: 'glazing-kis-double-3', label: 'רוחב זיגוג', formula: 'width/2-63', quantity: 2, profileNumber: undefined as string | undefined },
              { id: 'glazing-h-kis-double-3', label: 'גובה זיגוג', formula: 'length-134', quantity: 2, profileNumber: undefined as string | undefined },
            ] : measurement.productName === PRODUCT_NAME_7600_2_NETIVIM_2_KANAFIM_RESHET && product ? [
              { id: 'glazing-7600-2', label: 'רוחב זיגוג', formula: 'width/2-67', quantity: 2, profileNumber: undefined as string | undefined },
              { id: 'glazing-h-7600-2', label: 'גובה זיגוג', formula: 'length-162', quantity: 2, profileNumber: undefined as string | undefined },
            ] : measurement.productName === PRODUCT_NAME_7600_3_2GLASS_1RESHET && product ? [
              { id: 'glazing-7600-3-2-1-w', label: 'רוחב זיגוג', formula: 'width/2-67', quantity: 1, profileNumber: undefined as string | undefined },
              { id: 'glazing-7600-3-2-1-h', label: 'גובה זיגוג', formula: 'length-146', quantity: 1, profileNumber: undefined as string | undefined },
            ] : measurement.productName === PRODUCT_NAME_7600_3_3KANAFIM && product ? [
              { id: 'glazing-7600-3-3-w', label: 'רוחב זיגוג', formula: 'width/3-45', quantity: 1, profileNumber: undefined as string | undefined },
              { id: 'glazing-7600-3-3-h', label: 'גובה זיגוג', formula: 'length-146', quantity: 1, profileNumber: undefined as string | undefined },
            ] : measurement.productName === PRODUCT_NAME_7600_3_3KANAFIM_45MM && product ? [
              { id: 'glazing-7600-3-3-45-w', label: 'רוחב זיגוג', formula: 'width/3-45', quantity: 1, profileNumber: undefined as string | undefined },
              { id: 'glazing-7600-3-3-45-h', label: 'גובה זיגוג', formula: 'length-162', quantity: 1, profileNumber: undefined as string | undefined },
            ] : (measurement.productName === PRODUCT_NAME_7600_2_BAUHAUS || product?.productNum === '7600-2-netivim-2-kanafim-reshet-bauhaus') && product ? [
              { id: 'glazing-bauhaus-w', label: 'רוחב זיגוג', formula: 'width/2-67', quantity: 1, profileNumber: undefined as string | undefined },
              { id: 'glazing-bauhaus-p1', label: 'גובה זיגוג פאנל 1', formula: 'length-84', quantity: 1, profileNumber: undefined as string | undefined },
              { id: 'glazing-bauhaus-p2', label: 'גובה זיגוג פאנל 2', formula: 'length-11', quantity: 1, profileNumber: undefined as string | undefined },
              { id: 'glazing-bauhaus-p3', label: 'גובה זיגוג פאנל 3', formula: 'length-11', quantity: 1, profileNumber: undefined as string | undefined },
              { id: 'glazing-bauhaus-p4', label: 'גובה זיגוג פאנל 4', formula: 'length-73', quantity: 1, profileNumber: undefined as string | undefined },
            ] : [];
            const hasGlazing = product?.customFormulas?.some((f: { label?: string }) => f.label === 'רוחב זיגוג' || f.label === 'גובה זיגוג' || f.label === 'גובה זיגוג פאנל 1');
            const productForCard = ((measurement.productName === PRODUCT_NAME_MONOBLOK_30_6MM || measurement.productName === PRODUCT_NAME_4_NETIVIM_14MM || measurement.productName === PRODUCT_NAME_4_2GLASS_2TRIS_1200 || measurement.productName === PRODUCT_NAME_5_2GLASS_RESHET_2TRIS_1200 || measurement.productName === PRODUCT_NAME_5_3GLASS_2RESHET || measurement.productName === PRODUCT_NAME_KIS_2_IDENTICAL_TRIS_1200 || measurement.productName === PRODUCT_NAME_KIS_DOUBLE_2_IDENTICAL_TRIS_1200 || measurement.productName === PRODUCT_NAME_KIS_3_IDENTICAL_RESHET_TRIS_1200 || measurement.productName === PRODUCT_NAME_KIS_DOUBLE_3_IDENTICAL_RESHET_TRIS_1200 || measurement.productName === PRODUCT_NAME_7600_2_NETIVIM_2_KANAFIM_RESHET || measurement.productName === PRODUCT_NAME_7600_3_2GLASS_1RESHET || measurement.productName === PRODUCT_NAME_7600_3_3KANAFIM || measurement.productName === PRODUCT_NAME_7600_3_3KANAFIM_45MM || measurement.productName === PRODUCT_NAME_7600_2_BAUHAUS || product?.productNum === '7600-2-netivim-2-kanafim-reshet-bauhaus') && product && !hasGlazing && glazingForCard.length > 0)
              ? { ...product, customFormulas: [...(product.customFormulas || []), ...glazingForCard] }
              : product;
            const isExpanded = expandedMeasurements.has(measurement.id);
              const { values: calculatedValues } = getCalculatedValues(measurement, productForCard);
              const calcKeys = Object.keys(calculatedValues);
              let sortedCalcLabels = measurement.productName === PRODUCT_NAME_KAVUA_3_TACHTON
                ? TABLE_ORDER_1700_3_KAVUA_TACHTON.filter(l => calcKeys.includes(l)).concat(calcKeys.filter(l => !TABLE_ORDER_1700_3_KAVUA_TACHTON.includes(l)))
                : measurement.productName === PRODUCT_NAME_KAVUA_3_ELYON
                ? TABLE_ORDER_1700_3_KAVUA_ELYON.filter(l => calcKeys.includes(l)).concat(calcKeys.filter(l => !TABLE_ORDER_1700_3_KAVUA_ELYON.includes(l)))
                : measurement.productName === PRODUCT_NAME_MONOBLOK_30_6MM
                ? TABLE_ORDER_1700_3_MONOBLOK_30_6MM.filter(l => calcKeys.includes(l)).concat(calcKeys.filter(l => !TABLE_ORDER_1700_3_MONOBLOK_30_6MM.includes(l)))
                : measurement.productName === PRODUCT_NAME_KAVUA_3_TACHTON_MONOBLOK30_14MM
                ? TABLE_ORDER_1700_3_KAVUA_TACHTON_MONOBLOK30_14MM.filter(l => calcKeys.includes(l)).concat(calcKeys.filter(l => !TABLE_ORDER_1700_3_KAVUA_TACHTON_MONOBLOK30_14MM.includes(l)))
                : measurement.productName === PRODUCT_NAME_4_NETIVIM_14MM
                ? TABLE_ORDER_1700_4_14MM.filter(l => calcKeys.includes(l)).concat(calcKeys.filter(l => !TABLE_ORDER_1700_4_14MM.includes(l)))
                : measurement.productName === PRODUCT_NAME_4_2GLASS_2TRIS_1200
                ? TABLE_ORDER_1700_4_2GLASS_2TRIS.filter(l => calcKeys.includes(l)).concat(calcKeys.filter(l => !TABLE_ORDER_1700_4_2GLASS_2TRIS.includes(l)))
                : measurement.productName === PRODUCT_NAME_5_2GLASS_RESHET_2TRIS_1200
                ? TABLE_ORDER_1700_5_2GLASS_RESHET_2TRIS.filter(l => calcKeys.includes(l)).concat(calcKeys.filter(l => !TABLE_ORDER_1700_5_2GLASS_RESHET_2TRIS.includes(l)))
                : measurement.productName === PRODUCT_NAME_5_3GLASS_2RESHET
                ? TABLE_ORDER_1700_5_3GLASS_2RESHET.filter(l => calcKeys.includes(l)).concat(calcKeys.filter(l => !TABLE_ORDER_1700_5_3GLASS_2RESHET.includes(l)))
                : measurement.productName === PRODUCT_NAME_KIS_2_IDENTICAL_TRIS_1200
                ? TABLE_ORDER_KIS_2_IDENTICAL_TRIS.filter(l => calcKeys.includes(l)).concat(calcKeys.filter(l => !TABLE_ORDER_KIS_2_IDENTICAL_TRIS.includes(l)))
                : measurement.productName === PRODUCT_NAME_KIS_DOUBLE_2_IDENTICAL_TRIS_1200 || measurement.productName === PRODUCT_NAME_KIS_3_IDENTICAL_RESHET_TRIS_1200
                ? TABLE_ORDER_KIS_DOUBLE_2_IDENTICAL_TRIS.filter(l => calcKeys.includes(l)).concat(calcKeys.filter(l => !TABLE_ORDER_KIS_DOUBLE_2_IDENTICAL_TRIS.includes(l)))
                : measurement.productName === PRODUCT_NAME_KIS_DOUBLE_3_IDENTICAL_RESHET_TRIS_1200
                ? TABLE_ORDER_KIS_DOUBLE_3_IDENTICAL_RESHET_TRIS.filter(l => calcKeys.includes(l)).concat(calcKeys.filter(l => !TABLE_ORDER_KIS_DOUBLE_3_IDENTICAL_RESHET_TRIS.includes(l)))
                : measurement.productName === PRODUCT_NAME_7600_2_NETIVIM_2_KANAFIM_RESHET
                ? TABLE_ORDER_7600_2_NETIVIM_2_KANAFIM_RESHET.filter(l => calcKeys.includes(l)).concat(calcKeys.filter(l => !TABLE_ORDER_7600_2_NETIVIM_2_KANAFIM_RESHET.includes(l)))
                : measurement.productName === PRODUCT_NAME_7600_2_KAVUA_TACHTON_RESHET
                ? TABLE_ORDER_7600_2_KAVUA_TACHTON_RESHET.filter(l => calcKeys.includes(l)).concat(calcKeys.filter(l => !TABLE_ORDER_7600_2_KAVUA_TACHTON_RESHET.includes(l)))
                : measurement.productName === PRODUCT_NAME_7600_3_2GLASS_1RESHET
                ? TABLE_ORDER_7600_3_2GLASS_1RESHET.filter(l => calcKeys.includes(l)).concat(calcKeys.filter(l => !TABLE_ORDER_7600_3_2GLASS_1RESHET.includes(l)))
                : measurement.productName === PRODUCT_NAME_7600_3_3KANAFIM
                ? TABLE_ORDER_7600_3_3KANAFIM.filter(l => calcKeys.includes(l)).concat(calcKeys.filter(l => !TABLE_ORDER_7600_3_3KANAFIM.includes(l)))
                : measurement.productName === PRODUCT_NAME_7600_3_3KANAFIM_45MM
                ? TABLE_ORDER_7600_3_3KANAFIM_45MM.filter(l => calcKeys.includes(l)).concat(calcKeys.filter(l => !TABLE_ORDER_7600_3_3KANAFIM_45MM.includes(l)))
                : measurement.productName === PRODUCT_NAME_7600_2_BAUHAUS || product?.productNum === '7600-2-netivim-2-kanafim-reshet-bauhaus'
                ? TABLE_ORDER_7600_2_BAUHAUS.filter(l => calcKeys.includes(l)).concat(calcKeys.filter(l => !TABLE_ORDER_7600_2_BAUHAUS.includes(l)))
                : calcKeys;
              if (sortedCalcLabels.includes('רוחב זיגוג') && sortedCalcLabels.includes('גובה זיגוג')) {
                const withoutG = sortedCalcLabels.filter(l => l !== 'גובה זיגוג');
                const idxR = withoutG.indexOf('רוחב זיגוג');
                if (idxR >= 0) sortedCalcLabels = [...withoutG.slice(0, idxR + 1), 'גובה זיגוג', ...withoutG.slice(idxR + 1)];
              }

            return (
                <ThemedView key={measurement.id} style={[styles.measurementTableRowWrap, index === finalFilteredMeasurements.length - 1 && !isExpanded && styles.measurementTableRowWrapLast]}>
                  {/* שורת שם – לחיצה פותחת/סוגרת פרטים; כפתורי עריכה ומחיקה תמיד גלויים */}
                  <ThemedView
                    style={[
                      styles.measurementTableRow,
                      { borderColor: colors.icon + '22', backgroundColor: isExpanded ? colors.tint + '08' : (index % 2 === 1 ? colors.icon + '06' : 'transparent') },
                      isExpanded && styles.measurementTableRowExpanded,
                    ]}
                  >
                    <TouchableOpacity
                      style={styles.measurementTableRowNameTouch}
                      onPress={() => {
                        const newExpanded = new Set(expandedMeasurements);
                        if (isExpanded) newExpanded.delete(measurement.id);
                        else newExpanded.add(measurement.id);
                        setExpandedMeasurements(newExpanded);
                      }}
                      activeOpacity={0.6}
                    >
                      <ThemedText style={[styles.measurementTableRowName, { color: colors.text }]} numberOfLines={2}>
                        {measurement.productName}
                      </ThemedText>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.measurementTableRowAction, { backgroundColor: colors.tint + '20' }]}
                      onPress={() => openEditModal(measurement.id)}
                      activeOpacity={0.7}
                    >
                      <IconSymbol name="pencil" size={18} color={colors.tint} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.measurementTableRowAction, { backgroundColor: '#d32f2f20' }]}
                      onPress={() => handleDelete(measurement.id)}
                      activeOpacity={0.7}
                    >
                      <IconSymbol name="trash" size={18} color="#d32f2f" />
                    </TouchableOpacity>
                    <ThemedView style={[styles.measurementTableRowChevron, { backgroundColor: colors.tint + '20' }]}>
                      <ThemedText style={[styles.measurementTableRowChevronText, { color: colors.tint }]}>{isExpanded ? '▼' : '◀'}</ThemedText>
                    </ThemedView>
                  </ThemedView>

                  {/* פרטים – מוצגים רק כשהשורה פתוחה */}
                  {isExpanded && (
                    <ThemedView style={[styles.measurementCardDetails, { borderColor: colors.icon + '22', backgroundColor: colorScheme === 'dark' ? colors.background : '#f8f9fa' }]}>
                      <ThemedView style={[styles.measurementBlock, { backgroundColor: colors.tint + '0c', borderColor: colors.icon + '18' }]}>
                        <ThemedView style={[styles.measurementBlockTitleRow, { borderColor: colors.tint }]}>
                          <ThemedText style={[styles.measurementBlockTitle, { color: colors.tint }]}>{t('measurements.dimensions')}</ThemedText>
                  </ThemedView>
                  <ThemedView style={styles.measurementRow}>
                          <ThemedText style={styles.label}>{t('measurements.width')}</ThemedText>
                          <ThemedText style={[styles.value, styles.dimensionText, { color: colors.tint }]}>{measurement.width}</ThemedText>
                  </ThemedView>
                  <ThemedView style={styles.measurementRow}>
                          <ThemedText style={styles.label}>{t('measurements.height')}</ThemedText>
                          <ThemedText style={[styles.value, styles.dimensionText, { color: colors.tint }]}>{measurement.length}</ThemedText>
                  </ThemedView>
                        {(measurement.fixedLength != null && measurement.fixedLength !== '') && (
                    <ThemedView style={styles.measurementRow}>
                            <ThemedText style={styles.label}>{t('measurements.fixedLength')}</ThemedText>
                            <ThemedText style={[styles.value, styles.dimensionText, { color: colors.tint }]}>{measurement.fixedLength}</ThemedText>
                    </ThemedView>
                  )}
                      </ThemedView>
                      <ThemedView style={styles.measurementInfo}>
                        <ThemedView style={styles.measurementRow}>
                          <ThemedText style={styles.label}>{t('measurements.productNameLabel')}</ThemedText>
                          <ThemedText style={[styles.value, styles.productNameValue]} numberOfLines={2}>{measurement.productName}</ThemedText>
                        </ThemedView>
                  {product?.category && (
                    <ThemedView style={styles.measurementRow}>
                            <ThemedText style={styles.label}>{t('measurements.category')}</ThemedText>
                            <ThemedText style={[styles.value, styles.productTypeText]}>{product.category}</ThemedText>
                    </ThemedView>
                  )}
                        {measurement.price && (
                    <ThemedView style={styles.measurementRow}>
                            <ThemedText style={styles.label}>{t('measurements.price')}</ThemedText>
                            <ThemedText style={[styles.value, { color: colors.tint, fontWeight: '600' }]}>₪{parseFloat(measurement.price).toFixed(2)}</ThemedText>
                    </ThemedView>
                  )}
                </ThemedView>
                      {sortedCalcLabels.length > 0 && (
                        <ThemedView style={[styles.calculationsContainer, { borderColor: colors.icon + '18' }]}>
                          <ThemedView style={[styles.calculationsTitleRow, { borderColor: colors.tint }]}>
                            <ThemedText style={[styles.calculationsTitle, { color: colors.tint }]}>{t('measurements.calculatedValues')}</ThemedText>
                          </ThemedView>
                          {(() => {
                            const isBauhaus = measurement.productName === PRODUCT_NAME_7600_2_BAUHAUS
                              || (typeof measurement.productName === 'string' && measurement.productName.includes('7600') && measurement.productName.includes('באוהאוס'))
                              || product?.productNum === '7600-2-netivim-2-kanafim-reshet-bauhaus';
                            const bauhausHasGlazing = isBauhaus && sortedCalcLabels.includes('רוחב זיגוג') && BAUHAUS_PANEL_LABELS.some(p => sortedCalcLabels.includes(p));
                            const restKeys = isBauhaus ? sortedCalcLabels.filter(k => k !== 'רוחב זיגוג' && !BAUHAUS_PANEL_LABELS.includes(k)) : sortedCalcLabels;
                            const glazingWidthVal = calculatedValues['רוחב זיגוג'];
                            const formatVal = (v: unknown): React.ReactNode => (typeof v === 'number' ? v.toFixed(2) : String(v ?? ''));
                            return (
                              <>
                                {bauhausHasGlazing && (
                                  <>
                                    {BAUHAUS_PANEL_LABELS.filter(p => sortedCalcLabels.includes(p)).map((panelKey) => {
                                      const panelVal = calculatedValues[panelKey];
                                      return (
                                        <ThemedView key={panelKey} style={[styles.calculationRow, { flexDirection: 'row', flexWrap: 'nowrap', gap: 16, alignItems: 'center' }]}>
                                          <ThemedView style={{ flex: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <ThemedText style={[styles.calculationLabel, { fontSize: 12, flex: 0 }]}>רוחב זיגוג</ThemedText>
                                            <ThemedText style={[styles.calculationValue, { color: colors.tint, fontSize: 14 }]}>{formatVal(glazingWidthVal)}</ThemedText>
                                          </ThemedView>
                                          <ThemedView style={{ flex: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <ThemedText style={[styles.calculationLabel, { fontSize: 12, flex: 0 }]}>{panelKey}</ThemedText>
                                            <ThemedText style={[styles.calculationValue, { color: colors.tint, fontSize: 14 }]}>{formatVal(panelVal)}</ThemedText>
                                          </ThemedView>
                                        </ThemedView>
                                      );
                                    })}
                                  </>
                                )}
                                {restKeys.map((key) => {
                                  const value = calculatedValues[key];
                                  return (
                                    <ThemedView key={key} style={styles.calculationRow}>
                                      <ThemedText style={styles.calculationLabel}>{key}</ThemedText>
                                      <ThemedText style={[styles.calculationValue, { color: colors.tint }]}>
                                        {typeof value === 'number' ? value.toFixed(2) : value}
                                      </ThemedText>
                                    </ThemedView>
                                  );
                                })}
                              </>
                            );
                          })()}
                  </ThemedView>
                )}
                {(() => {
                  const profileByLabel: Record<string, string> = {};
                  product?.customFormulas?.forEach((f: { label?: string; profileNumber?: string }) => {
                    if (f.label) profileByLabel[f.label] = (f.profileNumber != null && String(f.profileNumber).trim() !== '') ? String(f.profileNumber).trim() : '';
                  });
                  const formulaLabels = product?.customFormulas?.map((f: { label?: string }) => f.label).filter(Boolean) as string[] ?? [];
                  const defaultProfiles = (product?.productNum?.includes('7600')) ? { ...DEFAULT_PROFILE_NUMBERS, ...DEFAULT_PROFILE_NUMBERS_7600 } : DEFAULT_PROFILE_NUMBERS;
                  formulaLabels.forEach((l: string) => {
                    if (profileByLabel[l] === undefined && defaultProfiles[l]) profileByLabel[l] = defaultProfiles[l];
                  });
                  const profileEntries = formulaLabels.filter((l: string) => profileByLabel[l] != null && String(profileByLabel[l]).trim() !== '');
                  if (profileEntries.length === 0) return null;
                  return (
                    <ThemedView style={[styles.measurementBlock, { backgroundColor: colors.tint + '0c', borderColor: colors.icon + '18', marginTop: 8 }]}>
                      <ThemedView style={[styles.measurementBlockTitleRow, { borderColor: colors.tint }]}>
                        <ThemedText style={[styles.measurementBlockTitle, { color: colors.tint }]}>צורות פרופילים</ThemedText>
                      </ThemedView>
                      <ThemedView style={styles.profileShapesTable}>
                        <ThemedView style={[styles.profileShapesRow, { borderBottomColor: colors.icon + '30' }]}>
                          <ThemedText style={[styles.profileShapesCellLabel, { color: colors.text }]}>{language === 'he' ? 'תווית' : 'Label'}</ThemedText>
                          <ThemedText style={[styles.profileShapesCellLabel, { color: colors.text }]}>{language === 'he' ? 'מס פרופיל' : 'Profile #'}</ThemedText>
                          <ThemedText style={[styles.profileShapesCellLabel, { color: colors.text }]}>{language === 'he' ? 'חתך' : 'Cross-section'}</ThemedText>
                        </ThemedView>
                        {profileEntries.map((label) => {
                          const profileNum = profileByLabel[label] ?? '';
                          const imgB64 = profileCatalog[profileNum]?.imageBase64;
                          return (
                            <ThemedView key={label} style={[styles.profileShapesRow, { borderBottomColor: colors.icon + '18' }]}>
                              <ThemedText style={[styles.profileShapesCell, { color: colors.text }]} numberOfLines={2}>{label}</ThemedText>
                              <ThemedText style={[styles.profileShapesCell, { color: colors.tint, fontWeight: '600' }]}>{profileNum}</ThemedText>
                              <ThemedView style={styles.profileShapesImageCell}>
                                {imgB64 ? (
                                  <Image source={{ uri: imgB64 }} style={styles.profileShapeImage} resizeMode="contain" />
                                ) : (
                                  <ThemedText style={[styles.profileShapePlaceholder, { color: colors.icon }]}>{language === 'he' ? '—' : '—'}</ThemedText>
                                )}
                              </ThemedView>
                            </ThemedView>
                          );
                        })}
                      </ThemedView>
                    </ThemedView>
                  );
                })()}
                {(measurement as { imageBase64?: string }).imageBase64 && String((measurement as { imageBase64?: string }).imageBase64).trim() !== '' && (
                  <ThemedView style={[styles.measurementBlock, { backgroundColor: colors.tint + '0c', borderColor: colors.icon + '18', marginTop: 8 }]}>
                    <ThemedText style={[styles.measurementBlockTitle, { color: colors.tint }]}>תצוגת חלון</ThemedText>
                    <TouchableOpacity
                      onPress={() => setImagePreviewBase64((measurement as { imageBase64?: string }).imageBase64 ?? null)}
                      activeOpacity={0.8}
                      style={styles.windowImageThumbWrap}
                    >
                      <Image
                        source={{ uri: 'data:image/png;base64,' + (measurement as { imageBase64?: string }).imageBase64 }}
                        style={styles.windowImageThumb}
                        resizeMode="contain"
                      />
                      <ThemedText style={[styles.windowImageTapHint, { color: colors.icon }]}>לחיצה להגדלה</ThemedText>
                    </TouchableOpacity>
                  </ThemedView>
                )}
                <ThemedView style={styles.actions}>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.editButton]}
                          onPress={() => openEditModal(measurement.id)}
                    activeOpacity={0.7}
                  >
                          <IconSymbol name="pencil" size={18} color="#fff" />
                          <ThemedText style={styles.actionButtonText}>{t('measurements.edit')}</ThemedText>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.deleteButton]}
                          onPress={() => handleDelete(measurement.id)}
                          activeOpacity={0.75}
                        >
                          <IconSymbol name="trash" size={18} color="#fff" />
                          <ThemedText style={styles.actionButtonText}>{t('measurements.delete')}</ThemedText>
                  </TouchableOpacity>
                </ThemedView>
                    </ThemedView>
                  )}
              </ThemedView>
            );
            })}
          </ThemedView>
        )}
      </ScrollView>

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        statusBarTranslucent
        onRequestClose={closeModal}
      >
        <ThemedView style={[styles.advancedWindowModalOverlay, { width: SCREEN_WIDTH, height: SCREEN_HEIGHT }]}>
          <ThemedView lightColor="#fff" darkColor={Colors.dark.background} style={[styles.addMeasurementModalContent, viewDirection('rtl')]}>
            <View style={[styles.advancedWindowModalHeader, { backgroundColor: colors.tint + '22', borderBottomColor: colors.tint + '40', paddingVertical: 12, paddingHorizontal: 16 }]}>
              <ThemedText type="subtitle" style={[styles.advancedWindowModalTitle, { color: colors.tint }]}>
                {editingMeasurement ? t('measurements.editMeasurement') : t('measurements.addMeasurementModal')}
              </ThemedText>
              <TouchableOpacity onPress={closeModal} style={[styles.advancedWindowModalCloseBtn, { backgroundColor: colors.background }]}>
                <IconSymbol name="xmark.circle.fill" size={26} color={colors.icon} />
              </TouchableOpacity>
            </View>
            <View style={[styles.addMeasurementModalBody, { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16 }]} collapsable={false}>
            <ThemedView style={[styles.form, styles.addMeasurementFormCompact]}>
              {selectedOrder && (
                <ThemedView style={[styles.selectedOrderInfo, { backgroundColor: colors.tint + '15', paddingVertical: 6, paddingHorizontal: 10, marginBottom: 4 }]}>
                  <ThemedText style={[styles.selectedOrderInfoText, { color: colors.tint, fontSize: 13 }]}>
                    {t('measurements.order')}: {selectedOrder.orderName} ({t('measurements.orderId')}: {selectedOrder.id})
                  </ThemedText>
                </ThemedView>
              )}

              <ThemedView style={[styles.inputGroup, styles.addMeasurementInputGroupCompact]}>
                <ThemedText style={[styles.inputLabel, { fontSize: 14 }]}>{t('measurements.productNameLabel')} *</ThemedText>
                <TouchableOpacity
                  style={[styles.input, styles.addMeasurementInputCompact, styles.pickerButton, { 
                    borderColor: colors.icon,
                    backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f5f5f5'
                  }]}
                  onPress={() => setProductPickerVisible(true)}
                >
                  <ThemedText style={[styles.pickerText, { color: formData.productName ? colors.text : colors.icon, fontSize: 15 }]}>
                    {formData.productName || t('measurements.selectProduct')}
                  </ThemedText>
                  <IconSymbol name="chevron.right" size={18} color={colors.icon} />
                </TouchableOpacity>
              </ThemedView>

              <ThemedView style={[styles.inputGroup, styles.addMeasurementInputGroupCompact]}>
                <ThemedText style={[styles.inputLabel, { fontSize: 14 }]}>{t('measurements.widthLabel')} *</ThemedText>
                <TextInput
                  style={[styles.input, styles.addMeasurementInputCompact, { 
                    color: colors.text, 
                    borderColor: colors.icon,
                    backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f5f5f5'
                  }]}
                  placeholder={t('measurements.enterWidth')}
                  placeholderTextColor={colors.icon}
                  value={formData.width}
                  onChangeText={(text) => setFormData({ ...formData, width: text })}
                  keyboardType="decimal-pad"
                />
              </ThemedView>

              <ThemedView style={[styles.inputGroup, styles.addMeasurementInputGroupCompact]}>
                <ThemedText style={[styles.inputLabel, { fontSize: 14 }]}>{t('measurements.lengthLabel')} *</ThemedText>
                <TextInput
                  style={[styles.input, styles.addMeasurementInputCompact, { 
                    color: colors.text, 
                    borderColor: colors.icon,
                    backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f5f5f5'
                  }]}
                  placeholder="Enter length"
                  placeholderTextColor={colors.icon}
                  value={formData.length}
                  onChangeText={(text) => setFormData({ ...formData, length: text })}
                  keyboardType="decimal-pad"
                />
              </ThemedView>

              {productNeedsFixedLength(formData.productName) && (
                      <ThemedView style={[styles.inputGroup, styles.addMeasurementInputGroupCompact]}>
                  <ThemedText style={[styles.inputLabel, { fontSize: 14 }]}>
                    {(formData.productName === PRODUCT_NAME_TRIS || formData.productName === PRODUCT_NAME_TRIS_MASILA) ? t('measurements.totalHeight') + ' *' : t('measurements.fixedLengthLabel') + ' *'}
                            </ThemedText>
                  <TextInput
                    style={[styles.input, styles.addMeasurementInputCompact, { 
                      color: colors.text, 
                      borderColor: colors.icon,
                      backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f5f5f5'
                    }]}
                    placeholder={(formData.productName === PRODUCT_NAME_TRIS || formData.productName === PRODUCT_NAME_TRIS_MASILA || formData.productName === PRODUCT_NAME_MONOBLOK_30_6MM) ? t('measurements.enterTotalHeight') : t('measurements.enterFixedLength')}
                    placeholderTextColor={colors.icon}
                    value={formData.fixedLength}
                    onChangeText={(text) => setFormData({ ...formData, fixedLength: text })}
                    keyboardType="decimal-pad"
                  />
                        </ThemedView>
                      )}

              <ThemedView style={[styles.inputGroup, styles.addMeasurementInputGroupCompact]}>
                <ThemedText style={[styles.inputLabel, { fontSize: 14 }]}>סוג זכוכית</ThemedText>
                <TouchableOpacity
                  style={[styles.input, styles.addMeasurementInputCompact, styles.pickerButton, { borderColor: colors.icon, backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f5f5f5' }]}
                  onPress={() => setGlassPickerVisible(true)}
                >
                  <ThemedText style={[styles.pickerText, { color: formData.glassType ? colors.text : colors.icon, fontSize: 15 }]} numberOfLines={1}>
                    {formData.glassType || '— בחר סוג זכוכית —'}
                  </ThemedText>
                  <IconSymbol name="chevron.right" size={18} color={colors.icon} />
                </TouchableOpacity>
              </ThemedView>

              <ThemedView style={[styles.inputGroup, styles.addMeasurementInputGroupCompact]}>
                <ThemedText style={[styles.inputLabel, { fontSize: 14 }]}>צבע RAL</ThemedText>
                <TouchableOpacity
                  style={[styles.input, styles.addMeasurementInputCompact, styles.pickerButton, { borderColor: colors.icon, backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f5f5f5' }]}
                  onPress={() => setRalPickerVisible(true)}
                >
                  <ThemedText style={[styles.pickerText, { color: formData.ralColorName ? colors.text : colors.icon, fontSize: 15 }]} numberOfLines={1}>
                    {formData.ralColorName ? `${formData.ralColorCode || ''} – ${formData.ralColorName}` : '— בחר צבע RAL —'}
                  </ThemedText>
                  <IconSymbol name="chevron.right" size={18} color={colors.icon} />
                </TouchableOpacity>
              </ThemedView>

              <ThemedView style={[styles.modalActions, { marginTop: 12, paddingTop: 12 }]}>
                <TouchableOpacity
                  style={[
                    styles.modalButton, 
                    { backgroundColor: colorScheme === 'dark' ? '#3a3a3a' : '#fff' }
                  ]}
                  onPress={closeModal}
                >
                  <ThemedText style={styles.modalButtonText}>{t('measurements.cancel')}</ThemedText>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, { backgroundColor: colors.tint }]}
                  onPress={handleSave}
                >
                  <ThemedText style={[styles.modalButtonText, { color: '#fff' }]}>
                    {editingMeasurement ? 'Update' : 'Add'}
                  </ThemedText>
                </TouchableOpacity>
              </ThemedView>
            </ThemedView>
            </View>
          </ThemedView>
        </ThemedView>
      </Modal>

      {/* Customer Picker Modal */}
      <Modal
        visible={customerPickerVisible}
        animationType="fade"
        transparent={true}
        statusBarTranslucent
        onRequestClose={() => { setCustomerPickerVisible(false); setCustomerSearchQuery(''); }}
      >
        <ThemedView style={styles.modalOverlay}>
          <ThemedView lightColor="#fff" darkColor={Colors.dark.background} style={[styles.pickerModalContent, viewDirection(language === 'he' ? 'rtl' : 'ltr')]}>
            <ThemedView style={styles.modalHeader}>
              <ThemedText type="subtitle">{t('measurements.selectCustomerModal')}</ThemedText>
              <TouchableOpacity onPress={() => { setCustomerPickerVisible(false); setCustomerSearchQuery(''); }}>
                <IconSymbol name="xmark.circle.fill" size={28} color={colors.icon} />
              </TouchableOpacity>
            </ThemedView>
            <ThemedView style={[styles.pickerSearchRow, { borderColor: colors.icon + '40', backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f5f5f5' }]}>
              <IconSymbol name="magnifyingglass" size={18} color={colors.icon} style={styles.pickerSearchIcon} />
              <TextInput
                style={[styles.pickerSearchInput, { color: colors.text }]}
                placeholder="חיפוש לפי שם, טלפון..."
                placeholderTextColor={colors.icon}
                value={customerSearchQuery}
                onChangeText={setCustomerSearchQuery}
                autoCorrect={false}
              />
              {customerSearchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setCustomerSearchQuery('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                  <IconSymbol name="xmark.circle.fill" size={18} color={colors.icon} />
                </TouchableOpacity>
              )}
            </ThemedView>
            {(() => {
              const availableCustomers = customers.filter(c => c.availability === 'Available');
              const q = customerSearchQuery.trim().toLowerCase();
              const filteredCustomers = q
                ? availableCustomers.filter((c) =>
                    c.name.toLowerCase().includes(q) ||
                    (c.phone && c.phone.toLowerCase().includes(q)) ||
                    (c.address && c.address.toLowerCase().includes(q))
                  )
                : availableCustomers;
              return availableCustomers.length === 0 ? (
                <ThemedView style={styles.emptyPickerContainer}>
                  <ThemedText style={styles.emptyPickerText}>אין לקוחות זמינים</ThemedText>
                  <ThemedText style={styles.emptyPickerSubtext}>נא להוסיף לקוחות זמינים קודם</ThemedText>
                </ThemedView>
              ) : filteredCustomers.length === 0 ? (
                <ThemedView style={styles.emptyPickerContainer}>
                  <ThemedText style={styles.emptyPickerText}>אין תוצאות</ThemedText>
                  <ThemedText style={styles.emptyPickerSubtext}>נסה חיפוש אחר</ThemedText>
                </ThemedView>
              ) : (
                <FlatList
                  data={filteredCustomers}
                  keyExtractor={(item) => item.id}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={[
                        styles.orderOption,
                        selectedCustomerId === item.id && { backgroundColor: colors.tint + '20' }
                      ]}
                      onPress={() => {
                        setSelectedCustomerId(item.id);
                        setSelectedOrderId('');
                        setCustomerPickerVisible(false);
                      }}
                    >
                      <ThemedView>
                        <ThemedText style={styles.orderOptionText}>{item.name}</ThemedText>
                        <ThemedText style={styles.orderOptionSubtext}>{t('measurements.phone')}: {item.phone}</ThemedText>
                      </ThemedView>
                      {selectedCustomerId === item.id && (
                        <IconSymbol name="chevron.right" size={20} color={colors.tint} />
                      )}
                    </TouchableOpacity>
                  )}
                />
              );
            })()}
          </ThemedView>
        </ThemedView>
      </Modal>

      {/* Order Picker Modal */}
      <Modal
        visible={orderPickerVisible}
        animationType="fade"
        transparent={true}
        statusBarTranslucent
        onRequestClose={() => setOrderPickerVisible(false)}
      >
        <ThemedView style={styles.modalOverlay}>
          <ThemedView lightColor="#fff" darkColor={Colors.dark.background} style={[styles.pickerModalContent, viewDirection(language === 'he' ? 'rtl' : 'ltr')]}>
            <ThemedView style={styles.modalHeader}>
              <ThemedText type="subtitle">{t('measurements.selectOrderModal')}</ThemedText>
              <TouchableOpacity onPress={() => setOrderPickerVisible(false)}>
                <IconSymbol name="xmark.circle.fill" size={28} color={colors.icon} />
              </TouchableOpacity>
            </ThemedView>
            {(() => {
              const customerOrders = selectedCustomerId 
                ? orders.filter(o => o.customerId === selectedCustomerId)
                : [];
              
              return customerOrders.length === 0 ? (
                <ThemedView style={styles.emptyPickerContainer}>
                  <ThemedText style={styles.emptyPickerText}>אין הזמנות זמינות</ThemedText>
                  <ThemedText style={styles.emptyPickerSubtext}>
                    {selectedCustomerId 
                      ? 'ללקוח זה עדיין אין הזמנות. נא להוסיף הזמנות קודם.'
                      : 'נא לבחור לקוח קודם'}
                  </ThemedText>
                </ThemedView>
              ) : (
                <FlatList
                  data={customerOrders}
                  keyExtractor={(item) => item.id}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={[
                        styles.orderOption,
                        selectedOrderId === item.id && { backgroundColor: colors.tint + '20' }
                      ]}
                      onPress={() => {
                        setSelectedOrderId(item.id);
                        setOrderPickerVisible(false);
                      }}
                    >
                      <ThemedView>
                        <ThemedText style={styles.orderOptionText}>{item.orderName}</ThemedText>
                        <ThemedText style={styles.orderOptionSubtext}>ID: {item.id}</ThemedText>
                      </ThemedView>
                      {selectedOrderId === item.id && (
                        <IconSymbol name="chevron.right" size={20} color={colors.tint} />
                      )}
                    </TouchableOpacity>
                  )}
                />
              );
            })()}
          </ThemedView>
        </ThemedView>
      </Modal>

      {/* Product Picker Modal */}
      <Modal
        visible={productPickerVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => {
          setProductPickerVisible(false);
          setSelectedProductCategory('');
          setSelectedWindowType('');
        }}
      >
        <ThemedView style={styles.modalOverlay}>
          <ThemedView lightColor="#fff" darkColor={Colors.dark.background} style={styles.pickerModalContent}>
            <ThemedView style={styles.modalHeader}>
              <ThemedText type="subtitle">{t('measurements.selectProductModal')}</ThemedText>
              <TouchableOpacity onPress={() => {
                setProductPickerVisible(false);
                setSelectedProductCategory('');
                setSelectedWindowType('');
              }}>
                <IconSymbol name="xmark.circle.fill" size={28} color={colors.icon} />
              </TouchableOpacity>
            </ThemedView>
            
            {/* Category Selection */}
            <ThemedView style={styles.categoryFilterContainer}>
              <ThemedText style={styles.categoryFilterLabel}>{language === 'he' ? 'קטגוריה:' : 'Category:'}</ThemedText>
              <View style={styles.categoryFilterWrap}>
                <TouchableOpacity
                  style={[
                    styles.categoryFilterButton,
                    { 
                      backgroundColor: selectedProductCategory === '' ? colors.tint : (colorScheme === 'dark' ? '#3a3a3a' : '#fff'),
                      borderColor: colors.icon
                    }
                  ]}
                  onPress={() => setSelectedProductCategory('')}
                >
                  <ThemedText style={[
                    styles.categoryFilterButtonText,
                    { color: selectedProductCategory === '' ? '#fff' : colors.text }
                  ]}>
                    הכל (All)
                  </ThemedText>
                </TouchableOpacity>
                {PRODUCT_CATEGORIES.map((category) => (
                  <TouchableOpacity
                    key={category}
                    style={[
                      styles.categoryFilterButton,
                      { 
                        backgroundColor: selectedProductCategory === category ? colors.tint : (colorScheme === 'dark' ? '#3a3a3a' : '#fff'),
                        borderColor: colors.icon
                      }
                    ]}
                    onPress={() => {
                      setSelectedProductCategory(category);
                      setSelectedWindowType('');
                    }}
                  >
                    <ThemedText style={[
                      styles.categoryFilterButtonText,
                      { color: selectedProductCategory === category ? '#fff' : colors.text }
                    ]}>
                      {category}
                    </ThemedText>
                  </TouchableOpacity>
                ))}
              </View>
            </ThemedView>

            {/* When category is חלון: show "שם החלון" filter (1700, 7600, ...) */}
            {selectedProductCategory === 'חלון' && (
                <ThemedView style={styles.categoryFilterContainer}>
                  <ThemedText style={styles.categoryFilterLabel}>{language === 'he' ? 'שם החלון (סדרה):' : 'Window name (series):'}</ThemedText>
                  <View style={styles.categoryFilterWrap}>
                    <TouchableOpacity
                      style={[
                        styles.categoryFilterButton,
                        {
                          backgroundColor: selectedWindowType === '' ? colors.tint : (colorScheme === 'dark' ? '#3a3a3a' : '#fff'),
                          borderColor: colors.icon
                        }
                      ]}
                      onPress={() => setSelectedWindowType('')}
                    >
                      <ThemedText style={[
                        styles.categoryFilterButtonText,
                        { color: selectedWindowType === '' ? '#fff' : colors.text }
                      ]}>
                        {language === 'he' ? 'הכל' : 'All'}
                      </ThemedText>
                    </TouchableOpacity>
                    {WINDOW_SERIES.map((type) => (
                      <TouchableOpacity
                        key={type}
                        style={[
                          styles.categoryFilterButton,
                          {
                            backgroundColor: selectedWindowType === type ? colors.tint : (colorScheme === 'dark' ? '#3a3a3a' : '#fff'),
                            borderColor: colors.icon
                          }
                        ]}
                        onPress={() => setSelectedWindowType(type)}
                      >
                        <ThemedText style={[
                          styles.categoryFilterButtonText,
                          { color: selectedWindowType === type ? '#fff' : colors.text }
                        ]}>
                          {type}
                        </ThemedText>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ThemedView>
            )}

            {/* Filtered Products List */}
            {(() => {
              // Filter products by selected category
              let filteredProducts = selectedProductCategory
                ? products.filter(p => p.category === selectedProductCategory)
                : products;
              // When חלון and a type is selected, filter by product type (e.g. 1700)
              // Include product if type equals or starts with selected type (e.g. "1700 הזזה" → show when 1700 selected)
              if (selectedProductCategory === 'חלון' && selectedWindowType) {
                filteredProducts = filteredProducts.filter(p => {
                  const t = getProductType(p);
                  return t === selectedWindowType || t.startsWith(selectedWindowType + ' ');
                });
              }

              return filteredProducts.length === 0 ? (
                <ThemedView style={styles.emptyPickerContainer}>
                  <ThemedText style={styles.emptyPickerText}>
                    {products.length === 0 
                      ? 'No products available'
                      :                     selectedProductCategory === 'חלון' && selectedWindowType
                        ? (language === 'he' ? `אין מוצרים בסדרה ${selectedWindowType}` : `No products in series ${selectedWindowType}`)
                      : `No products in category "${selectedProductCategory}"`
                    }
                  </ThemedText>
                  <ThemedText style={styles.emptyPickerSubtext}>
                    {products.length === 0 
                      ? 'Please add products first'
                      : selectedProductCategory === 'חלון' && selectedWindowType
                        ? (language === 'he' ? 'נסה לבחור סדרה אחרת (1700 / 7600 וכו׳)' : 'Try selecting a different series')
                      : 'Try selecting a different category'
                    }
                  </ThemedText>
                </ThemedView>
              ) : (
                <FlatList
                  data={filteredProducts}
                  keyExtractor={(item) => item.id}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={[
                        styles.productOption,
                        formData.productName === item.productName && { backgroundColor: colors.tint + '20' }
                      ]}
                      onPress={() => {
                        setFormData({ ...formData, productName: item.productName });
                        setProductPickerVisible(false);
                        setSelectedProductCategory('');
                        setSelectedWindowType('');
                      }}
                    >
                      <ThemedView>
                        <ThemedText style={styles.productOptionText}>{item.productName}</ThemedText>
                        <ThemedText style={styles.productOptionSubtext}>
                          #{item.productNum} - ₪{parseFloat(item.price).toFixed(2)}
                          {item.category && ` - ${item.category}`}
                        </ThemedText>
                      </ThemedView>
                      {formData.productName === item.productName && (
                        <IconSymbol name="chevron.right" size={20} color={colors.tint} />
                      )}
                    </TouchableOpacity>
                  )}
                />
              );
            })()}
          </ThemedView>
        </ThemedView>
      </Modal>

      {/* Glass Type Picker Modal */}
      <Modal visible={glassPickerVisible} animationType="fade" transparent statusBarTranslucent onRequestClose={() => setGlassPickerVisible(false)}>
        <ThemedView style={styles.modalOverlay}>
          <ThemedView lightColor="#fff" darkColor={Colors.dark.background} style={[styles.pickerModalContent, styles.pickerModalContentTall, viewDirection('rtl')]}>
            <ThemedView style={styles.modalHeader}>
              <ThemedText type="subtitle">בחר סוג זכוכית</ThemedText>
              <TouchableOpacity onPress={() => setGlassPickerVisible(false)}>
                <IconSymbol name="xmark.circle.fill" size={28} color={colors.icon} />
              </TouchableOpacity>
            </ThemedView>
            <View style={styles.pickerOptionsList}>
                {GLASS_TYPES.map((name) => (
                  <TouchableOpacity
                    key={name}
                    style={[styles.orderOption, formData.glassType === name && { backgroundColor: colors.tint + '20' }]}
                    onPress={() => {
                      setFormData((prev) => ({ ...prev, glassType: name }));
                      setGlassPickerVisible(false);
                    }}
                  >
                    <ThemedText style={styles.orderOptionText}>{name}</ThemedText>
                    {formData.glassType === name && <IconSymbol name="chevron.right" size={20} color={colors.tint} />}
                  </TouchableOpacity>
                ))}
              </View>
          </ThemedView>
        </ThemedView>
      </Modal>

      {/* RAL Color Picker Modal */}
      <Modal visible={ralPickerVisible} animationType="fade" transparent statusBarTranslucent onRequestClose={() => setRalPickerVisible(false)}>
        <ThemedView style={styles.modalOverlay}>
          <ThemedView lightColor="#fff" darkColor={Colors.dark.background} style={[styles.pickerModalContent, styles.pickerModalContentTall, viewDirection('rtl')]}>
            <ThemedView style={styles.modalHeader}>
              <ThemedText type="subtitle">בחר צבע RAL</ThemedText>
              <TouchableOpacity onPress={() => setRalPickerVisible(false)}>
                <IconSymbol name="xmark.circle.fill" size={28} color={colors.icon} />
              </TouchableOpacity>
            </ThemedView>
            <View style={styles.ralColorsGrid}>
              {RAL_COLORS.map((ral: RALColor) => {
                const isSelected = formData.ralColorCode === ral.code;
                return (
                  <TouchableOpacity
                    key={ral.code}
                    onPress={() => {
                      setFormData((prev) => ({ ...prev, ralColorCode: ral.code, ralColorName: ral.name }));
                      setRalPickerVisible(false);
                    }}
                    style={[
                      styles.ralColorItem,
                      {
                        borderColor: isSelected ? colors.tint : colors.icon + '40',
                        backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f5f5f5',
                      }
                    ]}
                  >
                    <View style={[styles.ralColorSwatch, { backgroundColor: ral.hex }]} />
                    <ThemedText style={styles.ralColorName} numberOfLines={1}>{ral.name}</ThemedText>
                    <ThemedText style={styles.ralColorCode}>{ral.code}</ThemedText>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ThemedView>
        </ThemedView>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        visible={deleteConfirmModalVisible}
        animationType="fade"
        transparent={true}
        statusBarTranslucent
        onRequestClose={cancelDelete}
      >
        <ThemedView style={styles.modalOverlay}>
          <ThemedView lightColor="#fff" darkColor={Colors.dark.background} style={[styles.pickerModalContent, viewDirection(language === 'he' ? 'rtl' : 'ltr')]}>
            <ThemedView style={styles.modalHeader}>
              <ThemedText type="subtitle">{t('measurements.deleteMeasurement')}</ThemedText>
              <TouchableOpacity onPress={cancelDelete}>
                <IconSymbol name="xmark.circle.fill" size={28} color={colors.icon} />
              </TouchableOpacity>
            </ThemedView>
            
            <ThemedView style={{ padding: 20 }}>
              {(() => {
                const measurement = measurementToDelete ? measurements.find(m => m.id === measurementToDelete) : null;
                const measurementInfo = measurement 
                  ? `${measurement.productName} (${measurement.width} x ${measurement.length})`
                  : `ID: ${measurementToDelete}`;
                
                return (
                  <>
                    <ThemedText style={{ fontSize: 16, marginBottom: 16, textAlign: 'center' }}>
                      {t('measurements.deleteConfirm')}
                    </ThemedText>
                    <ThemedView style={{ 
                      backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f5f5f5', 
                      padding: 16, 
                      borderRadius: 8, 
                      marginBottom: 16 
                    }}>
                      <ThemedText style={{ fontSize: 16, fontWeight: '600', marginBottom: 8, textAlign: 'right' }}>
                        {t('measurements.details')}:
                      </ThemedText>
                      <ThemedText style={{ fontSize: 14, textAlign: 'right' }}>
                        {measurementInfo}
                      </ThemedText>
                    </ThemedView>
                    <ThemedText style={{ fontSize: 16, color: '#ff4444', textAlign: 'center', marginBottom: 20 }}>
                      {t('measurements.cannotUndo')}
                    </ThemedText>
                  </>
                );
              })()}
              
              <ThemedView style={styles.modalActions}>
                <TouchableOpacity
                  style={[
                    styles.modalButton, 
                    { backgroundColor: colorScheme === 'dark' ? '#3a3a3a' : '#fff' }
                  ]}
                  onPress={cancelDelete}
                >
                  <ThemedText style={styles.modalButtonText}>{t('measurements.cancel')}</ThemedText>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.modalButton, 
                    { backgroundColor: '#ff4444' }
                  ]}
                  onPress={confirmDelete}
                  disabled={isLoading}
                >
                  <ThemedText style={[styles.modalButtonText, { color: '#fff' }]}>
                    {isLoading ? t('measurements.deleting') : t('measurements.confirmDelete')}
                  </ThemedText>
                </TouchableOpacity>
              </ThemedView>
            </ThemedView>
          </ThemedView>
        </ThemedView>
      </Modal>

      {/* Advanced add window modal */}
      <Modal
        visible={advancedWindowModalVisible}
        animationType="slide"
        transparent={true}
        statusBarTranslucent
        onRequestClose={() => setAdvancedWindowModalVisible(false)}
      >
        <View style={styles.advancedWindowModalOverlay}>
          <ThemedView lightColor="#fff" darkColor={Colors.dark.background} style={[styles.advancedWindowModalContent, viewDirection('rtl')]}>
            <View style={[styles.advancedWindowModalHeader, { backgroundColor: colors.tint + '22', borderBottomColor: colors.tint + '40' }]}>
              <ThemedText type="subtitle" style={[styles.advancedWindowModalTitle, { color: colors.tint }]}>{t('measurements.advancedAddWindow')}</ThemedText>
              <TouchableOpacity onPress={() => setAdvancedWindowModalVisible(false)} style={[styles.advancedWindowModalCloseBtn, { backgroundColor: colors.background }]}>
                <IconSymbol name="xmark.circle.fill" size={26} color={colors.icon} />
              </TouchableOpacity>
            </View>
            <AdvancedWindowBuilder
              orderId={selectedOrderId || null}
              onSuccess={() => setAdvancedWindowModalVisible(false)}
            />
          </ThemedView>
        </View>
      </Modal>

      {/* תמונת חלון בהגדלה – לחיצה על תמונה בתצוגת מדידה */}
      <Modal
        visible={imagePreviewBase64 != null}
        transparent
        statusBarTranslucent
        animationType="fade"
        onRequestClose={() => setImagePreviewBase64(null)}
      >
        <TouchableOpacity
          style={styles.imagePreviewOverlay}
          activeOpacity={1}
          onPress={() => setImagePreviewBase64(null)}
        >
          <View style={styles.imagePreviewContent} onStartShouldSetResponder={() => true}>
            {imagePreviewBase64 && (
              <Image
                source={{ uri: 'data:image/png;base64,' + imagePreviewBase64 }}
                style={styles.imagePreviewImage}
                resizeMode="contain"
              />
            )}
            <TouchableOpacity
              style={[styles.imagePreviewCloseBtn, { backgroundColor: colors.tint }]}
              onPress={() => setImagePreviewBase64(null)}
            >
              <ThemedText style={styles.imagePreviewCloseText}>סגור</ThemedText>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Print options – אילו עמודות להציג בטבלת ה-PDF */}
      <Modal
        visible={printOptionsModalVisible}
        animationType="fade"
        transparent={true}
        statusBarTranslucent
        onRequestClose={() => setPrintOptionsModalVisible(false)}
      >
        <ThemedView style={styles.modalOverlay}>
          <ThemedView lightColor="#fff" darkColor={Colors.dark.background} style={styles.pickerModalContent}>
            <ThemedView style={styles.modalHeader}>
              <ThemedText type="subtitle">הגדרות הדפסה – עמודות בטבלה</ThemedText>
              <TouchableOpacity onPress={() => setPrintOptionsModalVisible(false)}>
                <IconSymbol name="xmark.circle.fill" size={28} color={colors.icon} />
              </TouchableOpacity>
            </ThemedView>
            <ThemedView style={{ padding: 20 }}>
              <ThemedText style={{ fontSize: 14, marginBottom: 16, textAlign: 'right' }}>
                בחר אילו עמודות/שורות להציג בטבלת ה-PDF:
              </ThemedText>
              <ThemedView style={{ gap: 12 }}>
                <ThemedView style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <ThemedText style={{ fontSize: 17 }}>מידות (רוחב, גובה, אורך קבוע)</ThemedText>
                  <Switch value={pdfShowDimensions} onValueChange={setPdfShowDimensions} />
                </ThemedView>
                <ThemedView style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <ThemedText style={{ fontSize: 17 }}>שורת כמות</ThemedText>
                  <Switch value={pdfShowQuantity} onValueChange={setPdfShowQuantity} />
                </ThemedView>
                <ThemedView style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <ThemedText style={{ fontSize: 15 }}>מס פרופיל</ThemedText>
                  <Switch value={pdfShowProfile} onValueChange={setPdfShowProfile} />
                </ThemedView>
                <ThemedView style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <ThemedText style={{ fontSize: 17 }}>צורת חיתוך</ThemedText>
                  <Switch value={pdfShowCuttingShape} onValueChange={setPdfShowCuttingShape} />
                </ThemedView>
                <ThemedView style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <ThemedText style={{ fontSize: 15 }}>מידת חיתוך</ThemedText>
                  <Switch value={pdfShowCuttingDim} onValueChange={setPdfShowCuttingDim} />
                </ThemedView>
                <ThemedView style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <ThemedText style={{ fontSize: 15 }}>ערכים מחושבים</ThemedText>
                  <Switch value={pdfShowValues} onValueChange={setPdfShowValues} />
                </ThemedView>
              </ThemedView>
              <ThemedView style={[styles.modalActions, { marginTop: 24 }]}>
                <TouchableOpacity
                  style={[styles.modalButton, { backgroundColor: colorScheme === 'dark' ? '#3a3a3a' : '#fff' }]}
                  onPress={() => setPrintOptionsModalVisible(false)}
                >
                  <ThemedText style={styles.modalButtonText}>{t('measurements.cancel')}</ThemedText>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, { backgroundColor: colors.tint }]}
                  onPress={executePrint}
                >
                  <ThemedText style={[styles.modalButtonText, { color: '#fff' }]}>הדפס</ThemedText>
                </TouchableOpacity>
              </ThemedView>
            </ThemedView>
          </ThemedView>
        </ThemedView>
      </Modal>

      {/* תצוגת PDF לפני הדפסה (Expo Go / native) */}
      <Modal
        visible={printPreviewVisible}
        animationType="slide"
        transparent
        statusBarTranslucent
        onRequestClose={() => { setPrintPreviewVisible(false); setPrintPreviewHtml(null); }}
      >
        <ThemedView style={styles.modalOverlay}>
          <ThemedView lightColor="#fff" darkColor={Colors.dark.background} style={[styles.printPreviewModal, viewDirection('rtl')]}>
            <ThemedView style={styles.modalHeader}>
              <ThemedText type="subtitle">תצוגת דוח – הדפסה</ThemedText>
              <TouchableOpacity onPress={() => { setPrintPreviewVisible(false); setPrintPreviewHtml(null); }}>
                <IconSymbol name="xmark.circle.fill" size={28} color={colors.icon} />
              </TouchableOpacity>
            </ThemedView>
            {printPreviewHtml ? (
              <View style={styles.printPreviewWebWrap}>
                <WebView
                  source={{ html: printPreviewHtml }}
                  style={styles.printPreviewWebView}
                  scrollEnabled
                  originWhitelist={['*']}
                />
              </View>
            ) : null}
            <ThemedView style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: colorScheme === 'dark' ? '#3a3a3a' : '#eee' }]}
                onPress={() => { setPrintPreviewVisible(false); setPrintPreviewHtml(null); }}
              >
                <ThemedText style={styles.modalButtonText}>סגור</ThemedText>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: colors.tint }]}
                onPress={async () => {
                  if (!printPreviewHtml) return;
                  try {
                    await Print.printAsync({ html: printPreviewHtml });
                  } catch (e) {
                    console.warn('Print error:', e);
                    Alert.alert(t('measurements.alertInfo'), t('measurements.errorReport'));
                  }
                }}
              >
                <ThemedText style={[styles.modalButtonText, { color: '#fff' }]}>הדפס</ThemedText>
              </TouchableOpacity>
            </ThemedView>
          </ThemedView>
        </ThemedView>
      </Modal>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
    gap: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  addButtonSecondary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 2,
    gap: 6,
  },
  addButtonTextSecondary: {
    fontSize: 14,
    fontWeight: '600',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    gap: 8,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 6,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  addButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  searchContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 12,
    alignItems: 'center',
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 16,
    minHeight: 48,
  },
  searchIcon: {
    marginStart: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 0,
  },
  clearButton: {
    padding: 4,
    marginStart: 8,
  },
  loadingContainer: {
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontSize: 16,
    opacity: 0.7,
  },
  printButton: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    gap: 12,
  },
  orderSelectionSection: {
    padding: 16,
    borderBottomWidth: 1,
    gap: 12,
  },
  orderSelectionLabel: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'right',
  },
  orderSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
  },
  orderSelectorText: {
    fontSize: 16,
    flex: 1,
    textAlign: 'right',
  },
  orderInfo: {
    marginTop: 8,
  },
  orderInfoText: {
    fontSize: 14,
    opacity: 0.7,
    textAlign: 'right',
  },
  orderInfoSubtext: {
    fontSize: 12,
    opacity: 0.8,
    textAlign: 'right',
    marginTop: 4,
  },
  selectedOrderInfo: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  selectedOrderInfoText: {
    fontSize: 16,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 16,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 16,
    marginTop: 8,
    opacity: 0.7,
    textAlign: 'center',
  },
  measurementCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
    gap: 12,
  },
  measurementsTableWrap: {
    flexDirection: 'column',
    width: '100%',
    marginBottom: 24,
    borderRadius: 12,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
      },
      android: { elevation: 3 },
      default: {},
    }),
  },
  measurementTableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
  },
  measurementTableHeaderText: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.4,
    textAlign: 'right',
  },
  measurementTableRowWrap: {
    width: '100%',
    marginBottom: 0,
  },
  measurementTableRowWrapLast: {
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    overflow: 'hidden',
  },
  measurementTableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  measurementTableRowExpanded: {
    borderBottomWidth: 0,
  },
  measurementTableRowName: {
    fontSize: 17,
    fontWeight: '500',
    letterSpacing: 0.2,
    textAlign: 'right',
  },
  measurementTableRowNameTouch: {
    flex: 1,
    justifyContent: 'center',
  },
  measurementTableRowAction: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 4,
  },
  measurementTableRowChevron: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginStart: 12,
  },
  measurementTableRowChevronText: {
    fontSize: 12,
    fontWeight: '600',
  },
  measurementCardDetails: {
    padding: 20,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 16,
  },
  measurementBlock: {
    padding: 16,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  measurementBlockTitleRow: {
    paddingBottom: 10,
    marginBottom: 4,
    borderBottomWidth: 2,
    alignSelf: 'flex-start',
  },
  measurementBlockTitle: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  measurementInfo: {
    gap: 8,
  },
  measurementRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    opacity: 0.75,
    letterSpacing: 0.15,
    textAlign: 'right',
  },
  value: {
    fontSize: 18,
    fontWeight: '500',
    letterSpacing: 0.1,
    textAlign: 'right',
  },
  dimensionText: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  productNameValue: {
    flex: 1,
    textAlign: 'right',
    marginStart: 8,
  },
  productTypeText: {
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'uppercase',
    opacity: 0.8,
    letterSpacing: 0.3,
  },
  expandButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    marginTop: 8,
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
  },
  expandButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  calculationsContainer: {
    marginTop: 4,
    padding: 16,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  calculationsTitleRow: {
    paddingBottom: 10,
    marginBottom: 4,
    borderBottomWidth: 2,
    alignSelf: 'flex-start',
  },
  calculationsTitle: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  calculationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  calculationLabel: {
    fontSize: 14,
    fontWeight: '500',
    opacity: 0.8,
    flex: 1,
    letterSpacing: 0.1,
    textAlign: 'right',
  },
  calculationValue: {
    fontSize: 17,
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
    letterSpacing: 0.2,
  },
  profileShapesTable: {
    marginTop: 8,
  },
  profileShapesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  profileShapesCellLabel: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'right',
  },
  profileShapesCell: {
    flex: 1,
    fontSize: 16,
    textAlign: 'right',
  },
  profileShapesImageCell: {
    width: 56,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileShapeImage: {
    width: 48,
    height: 36,
  },
  profileShapePlaceholder: {
    fontSize: 18,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    gap: 8,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.08,
        shadowRadius: 3,
      },
      android: { elevation: 2 },
      default: {},
    }),
  },
  editButton: {
    backgroundColor: '#0a7ea4',
  },
  deleteButton: {
    backgroundColor: '#b71c1c',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: isMobile ? 12 : 20,
  },
  modalContent: {
    borderRadius: isMobile ? 20 : 24,
    padding: isMobile ? 20 : 28,
    width: '100%',
    maxWidth: isMobile ? '100%' : 520,
    maxHeight: '90%',
    minHeight: isMobile ? 280 : 320,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.35,
        shadowRadius: 24,
      },
      android: {
        elevation: 24,
      },
    }),
  },
  pickerModalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '60%',
    minHeight: isMobile ? 240 : 320,
    width: isMobile ? '100%' : '90%',
  },
  pickerSearchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 8,
  },
  pickerSearchIcon: {
    marginRight: 8,
  },
  pickerSearchInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 4,
  },
  pickerModalContentTall: {
    maxHeight: '92%',
  },
  printPreviewModal: {
    flex: 1,
    marginTop: 40,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 16,
    maxHeight: '95%',
  },
  printPreviewWebWrap: {
    flex: 1,
    minHeight: 300,
    marginVertical: 12,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#fff',
  },
  printPreviewWebView: {
    flex: 1,
    minHeight: 300,
  },
  advancedWindowModalOverlay: {
    flex: 1,
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 0,
  },
  advancedWindowModalContent: {
    width: '100%',
    maxWidth: 480,
    maxHeight: '98%',
    minHeight: isMobile ? 360 : 400,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    padding: 0,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 16,
  },
  addMeasurementModalContent: {
    width: '100%',
    maxWidth: 480,
    height: SCREEN_HEIGHT * 0.92,
    maxHeight: '98%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    padding: 0,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 16,
  },
  advancedWindowModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderBottomWidth: 2,
  },
  advancedWindowModalTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  advancedWindowModalCloseBtn: {
    padding: 4,
    borderRadius: 20,
  },
  advancedWindowModalBody: {
    flex: 1,
    minHeight: 320,
  },
  addMeasurementModalBody: {
    flex: 1,
    overflow: 'hidden',
  },
  addMeasurementFormCompact: {
    gap: 8,
  },
  addMeasurementInputGroupCompact: {
    gap: 4,
    marginBottom: 0,
  },
  addMeasurementInputCompact: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    fontSize: 16,
    minHeight: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.1)',
  },
  form: {
    gap: 16,
  },
  inputGroup: {
    gap: 8,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'right',
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 18,
    textAlign: 'right',
  },
  pickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pickerText: {
    fontSize: 16,
  },
  orderOption: {
    padding: 16,
    borderRadius: 8,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderOptionText: {
    fontSize: 18,
    fontWeight: '500',
    textAlign: 'right',
  },
  orderOptionSubtext: {
    fontSize: 12,
    opacity: 0.7,
    marginTop: 4,
    textAlign: 'right',
  },
  pickerOptionsList: {
    flexDirection: 'column',
  },
  productOption: {
    padding: 16,
    borderRadius: 8,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  productOptionText: {
    fontSize: 16,
    fontWeight: '500',
  },
  productOptionSubtext: {
    fontSize: 12,
    opacity: 0.7,
    marginTop: 4,
  },
  emptyPickerContainer: {
    padding: 40,
    alignItems: 'center',
  },
  ralColorsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    padding: 12,
  },
  ralColorItem: {
    width: 100,
    alignItems: 'center',
    padding: 8,
    borderRadius: 10,
    borderWidth: 2,
  },
  ralColorSwatch: {
    width: 48,
    height: 48,
    borderRadius: 8,
  },
  ralColorName: {
    fontSize: 11,
    marginTop: 4,
  },
  ralColorCode: {
    fontSize: 10,
    opacity: 0.8,
  },
  emptyPickerText: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'right',
  },
  emptyPickerSubtext: {
    fontSize: 14,
    opacity: 0.7,
    textAlign: 'center',
  },
  shutterToggleContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  shutterToggleButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterToggleText: {
    fontSize: 18,
    fontWeight: '600',
  },
  categoryFilterContainer: {
    marginBottom: 16,
    gap: 8,
  },
  categoryFilterLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  categoryFilterWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryFilterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  categoryFilterButtonText: {
    fontSize: 16,
    fontWeight: '500',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: 'rgba(128, 128, 128, 0.2)',
  },
  modalButton: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  windowImageThumbWrap: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  windowImageThumb: {
    width: 120,
    height: 100,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.12)',
  },
  windowImageTapHint: {
    fontSize: 12,
    marginTop: 6,
  },
  imagePreviewOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  imagePreviewContent: {
    maxWidth: '100%',
    maxHeight: '90%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  imagePreviewImage: {
    width: Math.min(SCREEN_WIDTH - 48, 380),
    height: Math.min(SCREEN_HEIGHT * 0.65, 340),
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  imagePreviewCloseBtn: {
    marginTop: 20,
    paddingVertical: 12,
    paddingHorizontal: 28,
    borderRadius: 12,
  },
  imagePreviewCloseText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
