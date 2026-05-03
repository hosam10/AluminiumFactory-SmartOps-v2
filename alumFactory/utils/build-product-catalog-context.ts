import type { Product } from '@/contexts/data-context';

const MAX_PRODUCT_LINES = 150;
const MAX_TOTAL_CHARS = 14_000;

/**
 * טקסט קומפקטי ל־OpenAI — שורה למוצר, בלי JSON כבד.
 */
export function buildProductCatalogContext(products: Product[], language: string): string {
  if (!products.length) {
    return language === 'he' ? '(אין מוצרים רשומים במערכת.)' : '(No products registered in the system.)';
  }

  const slice = products.slice(0, MAX_PRODUCT_LINES);
  const lines = slice.map((p) => {
    const num = (p.productNum ?? '').trim() || p.id.slice(0, 8);
    const name = (p.productName ?? '').replace(/\|/g, '·').trim();
    const price = (p.price ?? '').trim();
    const cat = (p.category ?? p.productType ?? '').trim();
    const bits = [`#${num}`, name];
    if (price) bits.push(language === 'he' ? `מחיר: ${price}` : `price: ${price}`);
    if (cat) bits.push(language === 'he' ? `קטגוריה: ${cat}` : `category: ${cat}`);
    return bits.join(' | ');
  });

  let text = lines.join('\n');
  const omitted = products.length - slice.length;
  if (omitted > 0) {
    text +=
      language === 'he'
        ? `\n…ועוד ${omitted} מוצרים שלא הוצגו כדי לחסוך במקום.`
        : `\n…+${omitted} more products not listed to save space.`;
  }
  if (text.length > MAX_TOTAL_CHARS) {
    text = text.slice(0, MAX_TOTAL_CHARS).trimEnd();
    text += language === 'he' ? '\n[הרשימה נחתכה]' : '\n[list truncated]';
  }
  return text;
}
