/**
 * Predefined formula labels in Hebrew by category
 * Users only need to provide the calculation formula for each label
 */
import type { ProductCategory } from './product-categories';

// Formula labels for חלון (Window)
export const WINDOW_FORMULA_LABELS = [
  'ע"ת',            // Up/Down Mshkof
  'מזוזה',          // Mzoza
  'צד+שולב',        // Side+Sholev
  'רוחב רשת',       // Width RSHT/Net
  'גובה רשת',       // Height RSHT/Net
  'רוחב הלגשות',    // Width Hlbshot
  'גובה הלגשות',    // Height Hlbshot
  'רוחב זגג',       // Width Glass
  'גובה זגג',       // Height Glass
  'זווית',          // Angle
  'תריס הזזה',      // Sliding Shutter (Yes/No toggle - when yes, creates 2 formulas: רוחב, גובה)
  'תריס',           // Shutter (Yes/No toggle - when yes, requires calculation formula)
] as const;

// Shutter formula labels (created when תריס הזזה is enabled)
export const SHUTTER_FORMULA_LABELS = [
  'תריס הזזה רוחב',  // Shutter Width
  'תריס הזזה גובה',  // Shutter Height
] as const;

// Formula labels for קייפ (Kip)
export const KIP_FORMULA_LABELS = [
  'ע+ת כנף',        // Up/Down KNF
  'רוחב רשת',       // Width RSHT/Net
  'גובה רשת',       // Height RSHT/Net
  'רוחב הלגשות',    // Width Hlbshot
  'גובה הלגשות',    // Height Hlbshot
  'רוחב זגג',       // Width Glass
  'גובה זגג',       // Height Glass
  'ע+ת משקוף',      // Up/Down Mshkof
  'תריס',           // Shutter (Yes/No toggle - when yes, requires calculation formula)
] as const;

// Additional options for קייפ
export const KIP_OPTIONS = ['מצב 1', 'מצב 2'] as const;

// Formula labels for דלת (Door)
export const DOOR_FORMULA_LABELS = [
  'ע+ת כנף',        // Up/Down KNF
  'רוחב רשת',       // Width RSHT/Net
  'גובה רשת',       // Height RSHT/Net
  'רוחב הלגשות',    // Width Hlbshot
  'גובה הלגשות',    // Height Hlbshot
  'רוחב זגג',       // Width Glass
  'גובה זגג',       // Height Glass
  'ע+ת משקוף',      // Up/Down Mshkof
  'תריס',           // Shutter (Yes/No toggle - when yes, requires calculation formula)
] as const;

// Additional options for דלת
export const DOOR_OPTIONS = ['2', '3', '4'] as const;

// Formula labels for קבוע (Fixed) - will have drawing component
export const FIXED_FORMULA_LABELS = [
  'רוחב הלבשות',    // Width Hlbshot
  'גובה הלבשות',    // Height Hlbshot
  'תריס',           // Shutter (Yes/No toggle - when yes, requires calculation formula)
] as const;

// Get formula labels based on category
export function getFormulaLabelsByCategory(category?: ProductCategory): readonly string[] {
  switch (category) {
    case 'חלון':
      return WINDOW_FORMULA_LABELS;
    case 'קייפ':
      return KIP_FORMULA_LABELS;
    case 'דלת':
      return DOOR_FORMULA_LABELS;
    case 'קבוע':
      return FIXED_FORMULA_LABELS;
    default:
      return [];
  }
}

// Legacy: Keep for backward compatibility
export const PREDEFINED_FORMULA_LABELS = [
  'ע+ת משקוף',
  'מזוזה',
  'צד+שולב',
  'ע+ת כנף',
  'רוחב רשת',
  'גובה רשת',
  'רוחב הלגשות',
  'גובה הלגשות',
  'רוחב זגג',
  'גובה זגג',
] as const;

export type FormulaLabel = typeof PREDEFINED_FORMULA_LABELS[number];

