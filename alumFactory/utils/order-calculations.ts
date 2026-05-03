/**
 * חישוב ערכים מנוסחאות מדידה – לשימוש בהזמנת זכוכית והזמנת חומרים.
 * משתמש ב-evaluateFormula עם רוחב, גובה, אורך קבוע ומספר מוצר.
 */
import { evaluateFormula } from './formula-evaluator';

const GLASS_LABELS = [
  'רוחב זיגוג',
  'גובה זיגוג',
  'רוחב זיגוג לחלון',
  'גובה זיגוג לחלון',
  'רוחב זיגוג לקבוע',
  'גובה זיגוג לקבוע',
  'גובה זיגוג פאנל 1',
  'גובה זיגוג פאנל 2',
  'גובה זיגוג פאנל 3',
  'גובה זיגוג פאנל 4',
];

function isGlassLabel(label: string): boolean {
  return GLASS_LABELS.some((l) => label === l || (label && label.includes('זיגוג')));
}

export interface CalculatedValuesResult {
  values: Record<string, number>;
  quantities: Record<string, number>;
}

/** כמות מנוסחה – תומך במספר או במחרוזת מה-DB/API (כמו במסך מדידות) */
function parseFormulaQuantity(raw: unknown): number {
  if (typeof raw === 'number' && Number.isFinite(raw)) return Math.max(1, Math.floor(raw));
  if (typeof raw === 'string' && raw.trim() !== '') {
    const n = parseInt(raw.trim(), 10);
    if (!Number.isNaN(n) && n >= 1) return n;
  }
  return 1;
}

export type GlazingPairKind = 'main' | 'panel' | 'kavua';

/**
 * כמות זיגוג לזוג רוחב+גובה.
 *
 * במסד: לעיתים 1 לרוחב ו-1 לגובה = שתי זכוכיות (סכום 2), לא max(1,1)=1.
 * לעומת זה 3+3 או 4+4 = אותה כמות כפולה לשני הצירים → נשארים עם ערך אחד (3 / 4).
 * כשהכמויות שונות (1+2) – סכום (3).
 *
 * פאנלים: לעיתים 1+1 הוא תיאור ממדים לאותה חתיכה – משאירים max/ערך יחיד כמו קודם.
 */
function glazingPairQuantity(
  quantities: Record<string, number>,
  widthLabel: string,
  heightLabel: string,
  pairKind: GlazingPairKind = 'main'
): number {
  const qw = quantities[widthLabel];
  const qh = quantities[heightLabel];
  const hasW = qw != null && Number.isFinite(qw) && qw >= 1;
  const hasH = qh != null && Number.isFinite(qh) && qh >= 1;
  if (!hasW && !hasH) return 1;
  if (hasW && !hasH) return qw;
  if (!hasW && hasH) return qh;

  if (pairKind === 'panel') {
    if (qw === qh) return qw;
    return Math.max(qw, qh);
  }

  // main / kavua
  if (qw === qh) {
    if (qw === 1) return 2;
    return qw;
  }
  return qw + qh;
}

export function getOrderCalculatedValues(
  measurement: { width: string; length: string; fixedLength?: string | null; productName?: string },
  product: {
    customFormulas?: { label?: string; formula?: string; quantity?: number | string; profileNumber?: string }[];
    productNum?: string;
  }
): CalculatedValuesResult {
  const length = parseFloat(measurement.length);
  const width = parseFloat(measurement.width);
  let fixedLength: number | undefined;
  if (measurement.fixedLength !== undefined && measurement.fixedLength !== null && measurement.fixedLength !== '') {
    const parsed = parseFloat(measurement.fixedLength);
    fixedLength = Number.isFinite(parsed) ? parsed : undefined;
  }
  const values: Record<string, number> = {};
  const quantities: Record<string, number> = {};

  if (isNaN(length) || isNaN(width) || !product?.customFormulas?.length) {
    return { values, quantities };
  }

  const productNum = (product.productNum && String(product.productNum).trim()) || undefined;

  for (const formula of product.customFormulas) {
    const label = formula.label;
    if (!label || label === 'תריס הזזה' || label === 'תריס') continue;

    const formulaStr = (formula.formula || '').trim();
    if (!formulaStr || formulaStr === 'no' || formulaStr === 'yes') continue;

    try {
      const result = evaluateFormula(formulaStr, length, width, fixedLength, productNum);
      if (typeof result !== 'number' || !Number.isFinite(result)) continue;

      const qty = parseFormulaQuantity(formula.quantity);

      values[label] = result;
      quantities[label] = qty;
    } catch {
      // skip
    }
  }

  return { values, quantities };
}

/** מחזיר פריטי זכוכית (רוחב, גובה, כמות) ממדידה אחת */
export function getGlassItemsFromMeasurement(
  measurement: { width: string; length: string; fixedLength?: string | null; productName?: string },
  product: { customFormulas?: { label?: string; formula?: string; quantity?: number }[]; productNum?: string }
): { widthMm: number; heightMm: number; quantity: number }[] {
  const { values, quantities } = getOrderCalculatedValues(measurement, product);
  const items: { widthMm: number; heightMm: number; quantity: number }[] = [];

  const widthVal = values['רוחב זיגוג'];
  const heightVal = values['גובה זיגוג'];
  if (widthVal != null && heightVal != null && widthVal > 0 && heightVal > 0) {
    const qty = glazingPairQuantity(quantities, 'רוחב זיגוג', 'גובה זיגוג', 'main');
    items.push({ widthMm: Math.round(widthVal), heightMm: Math.round(heightVal), quantity: qty });
  }

  // פאנלים (באוהאוס וכו')
  for (let i = 1; i <= 4; i++) {
    const panelLabel = `גובה זיגוג פאנל ${i}`;
    const panelH = values[panelLabel];
    const w = values['רוחב זיגוג'] ?? widthVal;
    if (panelH != null && panelH > 0 && w != null && w > 0) {
      const qty = glazingPairQuantity(quantities, 'רוחב זיגוג', panelLabel, 'panel');
      items.push({ widthMm: Math.round(w), heightMm: Math.round(panelH), quantity: qty });
    }
  }

  // רוחב/גובה זיגוג לקבוע
  const wKavua = values['רוחב זיגוג לקבוע'];
  const hKavua = values['גובה זיגוג לקבוע'];
  if (wKavua != null && hKavua != null && wKavua > 0 && hKavua > 0) {
    const qty = glazingPairQuantity(quantities, 'רוחב זיגוג לקבוע', 'גובה זיגוג לקבוע', 'kavua');
    items.push({ widthMm: Math.round(wKavua), heightMm: Math.round(hKavua), quantity: qty });
  }

  return items;
}

/** מחזיר אם תווית היא של זיגוג (לא פרופיל) */
export { isGlassLabel };
