/**
 * תוכנית חיתוך פרופילים: אריזת אורכי חיתוך למוטות (ברירת מחדל 6 מ׳)
 * כדי לצמצם שאריות – First Fit Decreasing.
 */
import type { Measurement } from '@/contexts/data-context';
import { getOrderCalculatedValues, isGlassLabel } from '@/utils/order-calculations';

export const DEFAULT_ROD_LENGTH_MM = 6000;

export type CutPieceInput = {
  lengthMm: number;
  formulaLabel: string;
};

export type PackedRod = {
  index: number;
  cuts: CutPieceInput[];
  usedMm: number;
  remainderMm: number;
  /** מוט בודד ארוך מדי למוט הסטנדרטי */
  overflow: boolean;
};

export type ProfileCuttingPlan = {
  profileNumber: string;
  profileName: string;
  color: string;
  rods: PackedRod[];
  totalRods: number;
  totalWasteMm: number;
  totalCuts: number;
  rodLengthMm: number;
};

/**
 * אריזת חיתוכים למוטות – FFD (מיון יורד ואז שיבוץ למוט הראשון עם מקום).
 */
export function packCutsIntoRods(
  pieces: CutPieceInput[],
  rodLengthMm: number = DEFAULT_ROD_LENGTH_MM
): PackedRod[] {
  if (pieces.length === 0) return [];
  const sorted = [...pieces].sort((a, b) => b.lengthMm - a.lengthMm);
  const rods: { cuts: CutPieceInput[]; used: number }[] = [];

  for (const piece of sorted) {
    const len = piece.lengthMm;
    if (len <= 0) continue;

    let placed = false;
    for (const rod of rods) {
      if (rod.used + len <= rodLengthMm) {
        rod.cuts.push(piece);
        rod.used += len;
        placed = true;
        break;
      }
    }
    if (!placed) {
      rods.push({ cuts: [piece], used: len });
    }
  }

  return rods.map((r, i) => {
    const overflow = r.used > rodLengthMm;
    const remainderMm = overflow ? 0 : Math.max(0, rodLengthMm - r.used);
    return {
      index: i + 1,
      cuts: r.cuts,
      usedMm: r.used,
      remainderMm,
      overflow,
    };
  });
}

type ProductLike = {
  productName?: string;
  customFormulas?: {
    label?: string;
    formula?: string;
    quantity?: number | string;
    profileNumber?: string;
  }[];
};

/**
 * אוסף את כל חיתוכי הפרופיל להזמנה – לפי מס׳ פרופיל + צבע (מנותחים בנפרד).
 * כל יחידה בנוסחה (quantity) = חיתוך נפרד באותו אורך.
 */
export function buildCutPiecesByProfileAndColor(
  orderMeasurements: Measurement[],
  products: ProductLike[],
  formatColor: (m: Measurement) => string
): Map<
  string,
  {
    profileNumber: string;
    profileName: string;
    color: string;
    pieces: CutPieceInput[];
  }
> {
  const keyOf = (profileNumber: string, color: string) => `${profileNumber}|||${color}`;
  const map = new Map<
    string,
    { profileNumber: string; profileName: string; color: string; pieces: CutPieceInput[] }
  >();

  orderMeasurements.forEach((m) => {
    const product = products.find((p) => p.productName === m.productName);
    if (!product?.customFormulas?.length) return;
    const color = formatColor(m);
    const { values, quantities } = getOrderCalculatedValues(m, product);

    product.customFormulas.forEach((f) => {
      if (!f.label || !f.profileNumber || isGlassLabel(f.label)) return;
      const val = values[f.label];
      const qty = quantities[f.label] ?? 1;
      if (val == null || !Number.isFinite(val) || val <= 0) return;
      const len = Math.max(1, Math.round(val));
      const k = keyOf(f.profileNumber, color);
      if (!map.has(k)) {
        map.set(k, {
          profileNumber: f.profileNumber,
          profileName: f.label,
          color,
          pieces: [],
        });
      }
      const entry = map.get(k)!;
      for (let i = 0; i < qty; i++) {
        entry.pieces.push({ lengthMm: len, formulaLabel: f.label });
      }
    });
  });

  return map;
}

export function buildCuttingPlansForOrder(
  orderMeasurements: Measurement[],
  products: ProductLike[],
  formatColor: (m: Measurement) => string,
  rodLengthMm: number = DEFAULT_ROD_LENGTH_MM
): ProfileCuttingPlan[] {
  const byGroup = buildCutPiecesByProfileAndColor(orderMeasurements, products, formatColor);
  const plans: ProfileCuttingPlan[] = [];

  byGroup.forEach((g) => {
    if (g.pieces.length === 0) return;
    const rods = packCutsIntoRods(g.pieces, rodLengthMm);
    const totalWasteMm = rods.reduce((s, r) => s + r.remainderMm, 0);
    plans.push({
      profileNumber: g.profileNumber,
      profileName: g.profileName,
      color: g.color,
      rods,
      totalRods: rods.length,
      totalWasteMm,
      totalCuts: g.pieces.length,
      rodLengthMm,
    });
  });

  return plans.sort((a, b) => a.profileNumber.localeCompare(b.profileNumber));
}

/** קבוצת תוכנית חיתוך לכל מדידה (חלון) בנפרד */
export type MeasurementCuttingBlock = {
  measurementId: string;
  productName: string;
  width: string;
  length: string;
  plans: ProfileCuttingPlan[];
};

/**
 * לכל מדידה בהזמנה – חישוב תוכנית חיתוך נפרדת (לא מיזוג בין חלונות).
 */
export function buildCuttingPlansPerMeasurement(
  orderMeasurements: Measurement[],
  products: ProductLike[],
  formatColor: (m: Measurement) => string,
  rodLengthMm: number = DEFAULT_ROD_LENGTH_MM
): MeasurementCuttingBlock[] {
  return orderMeasurements.map((m) => ({
    measurementId: m.id,
    productName: m.productName,
    width: m.width,
    length: m.length,
    plans: buildCuttingPlansForOrder([m], products, formatColor, rodLengthMm),
  }));
}

export function aggregateCuttingTotals(blocks: MeasurementCuttingBlock[]): {
  rods: number;
  wasteMm: number;
  cuts: number;
} {
  let rods = 0;
  let wasteMm = 0;
  let cuts = 0;
  blocks.forEach((b) => {
    b.plans.forEach((p) => {
      rods += p.totalRods;
      wasteMm += p.totalWasteMm;
      cuts += p.totalCuts;
    });
  });
  return { rods, wasteMm, cuts };
}
