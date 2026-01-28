/**
 * Predefined formula labels in Hebrew
 * Users only need to provide the calculation formula for each label
 */
export const PREDEFINED_FORMULA_LABELS = [
  'ע+ת משקוף',      // Up/Down Mshkof
  'מזוזה',          // Mzoza
  'צד+שולב',        // Side+Sholev
  'ע+ת כנף',        // Up/Down KNF
  'רוחב רשת',       // Width RSHT/Net
  'גובה רשת',       // Height RSHT/Net
  'רוחב הלגשות',    // Width Hlbshot
  'גובה הלגשות',    // Height Hlbshot
  'רוחב זגג',       // Width Glass
  'גובה זגג',       // Height Glass
] as const;

export type FormulaLabel = typeof PREDEFINED_FORMULA_LABELS[number];

