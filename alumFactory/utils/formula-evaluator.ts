/**
 * Evaluates a formula string with length, width, and optional fixedLength (אורך קבוע).
 * גובה (length) = מה שהמשתמש מזין.
 * H1 = גובה − אורך קבוע = אורך חלון (length - fixedLength).
 * H2 = גובה − אורך חלון = אורך קבוע (fixedLength).
 */
// מוצרי תריס: H = גובה כולל, H1 = גובה כולל − 280 (גובה ארגז קבוע)
const TRIS_PRODUCT_NUMS = ['1700-2-reshet-monoblok30-tris', '1700-2-masila-tachton-no-bath-reshet-monoblok40-tris', '1700-3-monoblok30-6mm'];
const TRIS_BOX_HEIGHT = 280; // גובה ארגז קבוע

export function evaluateFormula(formula: string, length: number, width: number, fixedLength?: number, productNum?: string): number {
  try {
    const fixedVal = fixedLength ?? length;
    let hVal = length; // H = גובה כולל (מה שהמשתמש הזין)
    let h1Val = fixedLength != null ? length - fixedLength : length; // H1 = אורך חלון
    const h2Val = fixedLength != null ? fixedLength : fixedVal; // H2 = אורך קבוע
    const productNumTrim = (productNum ?? '').toString().trim();
    const isTrisProduct = TRIS_PRODUCT_NUMS.includes(productNumTrim);
    if (isTrisProduct) {
      hVal = length; // H = גובה כולל
      h1Val = length - TRIS_BOX_HEIGHT; // H1 = גובה חלון (גובה כולל − 280)
    }
    const hStr = hVal.toString();
    const h1Str = h1Val.toString();
    const h2Str = h2Val.toString();
    let expression = formula
      .replace(/\bhight1\b/gi, h1Str)
      .replace(/\bheight1\b/gi, h1Str)
      .replace(/\bhight2\b/gi, h2Str)
      .replace(/\bheight2\b/gi, h2Str)
      .replace(/\bhight\b/gi, hStr)
      .replace(/\bheight\b/gi, hStr)
      .replace(/\bfixedLength\b/gi, fixedVal.toString())
      .replace(/\blength\b/gi, length.toString())
      .replace(/\bwidth\b/gi, width.toString())
      .replace(/\s+/g, ''); // Remove whitespace

    // Validate expression contains only safe characters
    if (!/^[0-9+\-*/().\s]+$/.test(expression)) {
      throw new Error('Invalid characters in formula');
    }

    // Use Function constructor to evaluate (safer than eval)
    // eslint-disable-next-line no-new-func
    const result = new Function('return ' + expression)();
    
    if (typeof result !== 'number' || isNaN(result) || !isFinite(result)) {
      throw new Error('Invalid formula result');
    }

    return result;
  } catch (error) {
    console.error('Formula evaluation error:', error, formula);
    return 0;
  }
}

/**
 * Validates if a formula string is safe and valid
 */
export function validateFormula(formula: string): { valid: boolean; error?: string } {
  if (!formula.trim()) {
    return { valid: false, error: 'Formula cannot be empty' };
  }

  const cleaned = formula.replace(/\s+/g, '');
  // Allow constant-only formulas (e.g. "37", "60", "280")
  const isConstantOnly = /^[0-9+\-*/().]+$/.test(cleaned) && /[0-9]/.test(cleaned);
  if (isConstantOnly) {
    try {
      const result = evaluateFormula(formula, 0, 0);
      if (typeof result !== 'number' || isNaN(result) || !isFinite(result)) return { valid: false, error: 'Invalid constant' };
      return { valid: true };
    } catch {
      return { valid: false, error: 'Invalid formula' };
    }
  }

  // Check for at least one dimension variable (length, width, hight, hight1, hight2, fixedLength)
  if (!/\b(length|width|hight|hight1|hight2|fixedLength)\b/i.test(formula)) {
    return { valid: false, error: 'Formula must contain a dimension variable (length, width, hight, H1, H2)' };
  }

  // Check for only safe characters (letters for variable names, digits, operators)
  if (!/^[0-9a-zA-Z+\-*/().]+$/.test(cleaned)) {
    return { valid: false, error: 'Formula contains invalid characters' };
  }

  // Test with sample values
  try {
    const testLength = 100;
    const testWidth = 50;
    const result = evaluateFormula(formula, testLength, testWidth);
    if (isNaN(result) || !isFinite(result)) {
      return { valid: false, error: 'Formula produces invalid result' };
    }
  } catch (error) {
    return { valid: false, error: 'Invalid formula syntax' };
  }

  return { valid: true };
}

