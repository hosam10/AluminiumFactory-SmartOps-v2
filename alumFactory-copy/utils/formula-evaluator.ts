/**
 * Evaluates a formula string with length and width variables
 * Supports: +, -, *, /, parentheses, and basic math operations
 * Example: "length - 200", "width + 50", "(width - 30) / 2"
 */
export function evaluateFormula(formula: string, length: number, width: number): number {
  try {
    // Replace length and width with actual values
    let expression = formula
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

  // Check for length and width variables
  if (!/\blength\b/i.test(formula) && !/\bwidth\b/i.test(formula)) {
    return { valid: false, error: 'Formula must contain "length" or "width"' };
  }

  // Check for only safe characters
  const safePattern = /^[0-9+\-*/().\s\blength\b\bwidth\b]+$/i;
  if (!safePattern.test(formula.replace(/\s+/g, ''))) {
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

