/**
 * נוסחאות זיגוג ברירת מחדל לפי שם מוצר – תואם למסך מדידות (PDF) כשאין רוחב/גובה זיגוג ב-API.
 * בלי זה הכמות נשארת 1 במקום 2/3/4 וכו'.
 */

export type GlazingFormulaDefault = {
  id?: string;
  label: string;
  formula: string;
  quantity: number;
  profileNumber?: string;
};

export const PRODUCT_NAME_MONOBLOK_30_6MM = 'חלון הזזה 1700 - 3 נתיבים עם מונובלוק 30 (זיגוג 6 מ"מ)';
const PRODUCT_NAME_4_NETIVIM_14MM = '4 נתיבים - חלון הזזה (זיגוג 14 מ"מ)';
const PRODUCT_NAME_4_2GLASS_2TRIS_1200 = 'חלון הזזה 1700 - 4 נתיבים -2 כנפיים זכוכית 6 מ"מ, 2 כנפיים תריס קליל 1200';
const PRODUCT_NAME_5_2GLASS_RESHET_2TRIS_1200 = 'חלון הזזה 1700 - 5 נתיבים -2 כנפיים זכוכית 4 מ"מ, כנף רשת, 2 כנפיים תריס קליל 1200';
const PRODUCT_NAME_5_3GLASS_2RESHET = 'חלון הזזה 1700 - 5 נתיבים - 3 כנפיים זכוכית 6 מ"מ, 2 כנפיים רשת';
const PRODUCT_NAME_KIS_2_IDENTICAL_TRIS_1200 = 'חלון כיס - 2 נתיבים - כנפיים זהות (כנף זכוכית 4 מ"מ, כנף תריס - קליל 1200)';
const PRODUCT_NAME_KIS_DOUBLE_2_IDENTICAL_TRIS_1200 = 'חלון כיס כפול - 2 נתיבים - כנפיים זהות (כנף זכוכית 4 מ"מ, כנף תריס - קליל 1200)';
const PRODUCT_NAME_KIS_3_IDENTICAL_RESHET_TRIS_1200 = 'חלון כיס - 3 נתיבים - כנפיים זהות (כנף זכוכית 4 מ"מ, כנף רשת, כנף תריס - 1200 קליל)';
const PRODUCT_NAME_KIS_DOUBLE_3_IDENTICAL_RESHET_TRIS_1200 = 'חלון כיס כפול - 3 נתיבים - כנפיים זהות (כנף זכוכית 4 מ"מ, כנף רשת, כנף תריס - קליל 1200)';
const PRODUCT_NAME_7600_2_NETIVIM_2_KANAFIM_RESHET = 'חלון הזזה 7600 – 2 נתיבים, 2 כנפיים + רשת קלה (מסילה תחתונה 45 מ"מ זיגוג 8 מ"מ)';
const PRODUCT_NAME_7600_2_KAVUA_TACHTON_RESHET = 'דלת הזזה 7600 – 2 נתיבים, 2 כנפיים זכוכית, כנף אחת רשת (זיגוג 5+0.76+5 מ"מ)';
const PRODUCT_NAME_7600_3_2GLASS_1RESHET = 'דלת הזזה 7600 - 3 נתיבים - 2 כנפיים זכוכית, כנף אחת רשת (זיגוג 5+0.76+5 מ"מ)';
const PRODUCT_NAME_7600_3_3KANAFIM = 'חלון הזזה 7600 - 3 נתיבים, 3 כנפיים (מסילה תחתונה 45 מ"מ, זיגוג 24 מ"מ)';
const PRODUCT_NAME_7600_3_3KANAFIM_45MM = 'חלון הזזה 7600 - 3 נתיבים, 3 כנפיים (מסילה תחתונה 45 מ"מ, זיגוג 8 מ"מ)';

function glazingDefaultsForProductName(productName: string): GlazingFormulaDefault[] {
  if (productName === PRODUCT_NAME_MONOBLOK_30_6MM) {
    return [
      { id: 'glazing-width', label: 'רוחב זיגוג', formula: 'width/3-54', quantity: 3 },
      { id: 'glazing-height', label: 'גובה זיגוג', formula: 'hight1-137', quantity: 3 },
    ];
  }
  if (productName === PRODUCT_NAME_4_NETIVIM_14MM) {
    return [
      { id: 'glazing-width-4', label: 'רוחב זיגוג', formula: 'width/4-31', quantity: 4 },
      { id: 'glazing-height-4', label: 'גובה זיגוג', formula: 'length-137', quantity: 4 },
    ];
  }
  if (productName === PRODUCT_NAME_4_2GLASS_2TRIS_1200) {
    return [
      { id: 'glazing-4-2', label: 'רוחב זיגוג', formula: 'width/2-53', quantity: 2 },
      { id: 'glazing-h-4-2', label: 'גובה זיגוג', formula: 'length-124', quantity: 2 },
    ];
  }
  if (productName === PRODUCT_NAME_5_2GLASS_RESHET_2TRIS_1200) {
    return [
      { id: 'glazing-5-2', label: 'רוחב זיגוג', formula: 'width/2-53', quantity: 2 },
      { id: 'glazing-h-5-2', label: 'גובה זיגוג', formula: 'length-124', quantity: 2 },
    ];
  }
  if (productName === PRODUCT_NAME_5_3GLASS_2RESHET) {
    return [
      { id: 'glazing-5-3', label: 'רוחב זיגוג', formula: 'width/3-39', quantity: 3 },
      { id: 'glazing-h-5-3', label: 'גובה זיגוג', formula: 'length-124', quantity: 3 },
    ];
  }
  if (productName === PRODUCT_NAME_KIS_2_IDENTICAL_TRIS_1200) {
    return [
      { id: 'glazing-kis-2', label: 'רוחב זיגוג', formula: 'width-132', quantity: 1 },
      { id: 'glazing-h-kis-2', label: 'גובה זיגוג', formula: 'length-134', quantity: 1 },
    ];
  }
  if (productName === PRODUCT_NAME_KIS_DOUBLE_2_IDENTICAL_TRIS_1200) {
    return [
      { id: 'glazing-kis-double', label: 'רוחב זיגוג', formula: 'width/2-63', quantity: 1 },
      { id: 'glazing-h-kis-double', label: 'גובה זיגוג', formula: 'length-134', quantity: 1 },
    ];
  }
  if (productName === PRODUCT_NAME_KIS_3_IDENTICAL_RESHET_TRIS_1200) {
    return [
      { id: 'glazing-kis-3', label: 'רוחב זיגוג', formula: 'width/2-63', quantity: 2 },
      { id: 'glazing-h-kis-3', label: 'גובה זיגוג', formula: 'length-134', quantity: 2 },
    ];
  }
  if (productName === PRODUCT_NAME_KIS_DOUBLE_3_IDENTICAL_RESHET_TRIS_1200) {
    return [
      { id: 'glazing-kis-double-3', label: 'רוחב זיגוג', formula: 'width/2-63', quantity: 2 },
      { id: 'glazing-h-kis-double-3', label: 'גובה זיגוג', formula: 'length-134', quantity: 2 },
    ];
  }
  if (productName === PRODUCT_NAME_7600_2_NETIVIM_2_KANAFIM_RESHET) {
    return [
      { id: 'glazing-7600-2', label: 'רוחב זיגוג', formula: 'width/2-67', quantity: 2 },
      { id: 'glazing-h-7600-2', label: 'גובה זיגוג', formula: 'length-162', quantity: 2 },
    ];
  }
  if (productName === PRODUCT_NAME_7600_2_KAVUA_TACHTON_RESHET) {
    return [
      { id: 'glazing-7600-kavua-w', label: 'רוחב זיגוג', formula: 'width/2-67', quantity: 1 },
      { id: 'glazing-7600-kavua-h', label: 'גובה זיגוג', formula: 'hight1-163', quantity: 1 },
      { id: 'glazing-7600-kavua-fw', label: 'רוחב זיגוג לקבוע', formula: 'width/2-37', quantity: 1 },
      { id: 'glazing-7600-kavua-fh', label: 'גובה זיגוג לקבוע', formula: 'hight2-28.5', quantity: 1 },
    ];
  }
  if (productName === PRODUCT_NAME_7600_3_2GLASS_1RESHET) {
    return [
      { id: 'glazing-7600-3-2-1-w', label: 'רוחב זיגוג', formula: 'width/2-67', quantity: 1 },
      { id: 'glazing-7600-3-2-1-h', label: 'גובה זיגוג', formula: 'length-146', quantity: 1 },
    ];
  }
  if (productName === PRODUCT_NAME_7600_3_3KANAFIM) {
    return [
      { id: 'glazing-7600-3-3-w', label: 'רוחב זיגוג', formula: 'width/3-45', quantity: 1 },
      { id: 'glazing-7600-3-3-h', label: 'גובה זיגוג', formula: 'length-146', quantity: 1 },
    ];
  }
  if (productName === PRODUCT_NAME_7600_3_3KANAFIM_45MM) {
    return [
      { id: 'glazing-7600-3-3-45-w', label: 'רוחב זיגוג', formula: 'width/3-45', quantity: 1 },
      { id: 'glazing-7600-3-3-45-h', label: 'גובה זיגוג', formula: 'length-162', quantity: 1 },
    ];
  }
  return [];
}

function hasGlazingFormulasInApi(product: { customFormulas?: unknown[] } | undefined): boolean {
  return !!product?.customFormulas?.some((f) => {
    if (!f || typeof f !== 'object') return false;
    const label = (f as { label?: string }).label;
    return label === 'רוחב זיגוג' || label === 'גובה זיגוג';
  });
}

/**
 * מחזיר עותק מוצר עם נוסחאות זיגוג ברירת מחדל (כמות 2/3/4 וכו') כשאין ב-API – כמו ב-PDF במדידות.
 */
export function mergeGlazingDefaultsForGlassOrder<T extends { customFormulas?: unknown[] }>(
  product: T | undefined,
  measurementProductName: string
): T | undefined {
  if (!product) return product;
  const defaults = glazingDefaultsForProductName(measurementProductName);
  if (!defaults.length) return product;
  if (hasGlazingFormulasInApi(product)) return product;
  return {
    ...product,
    customFormulas: [...(product.customFormulas || []), ...defaults],
  } as T;
}
