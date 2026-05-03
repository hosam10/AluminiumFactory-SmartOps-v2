import type { Href } from 'expo-router';

/** ערך ראשון מ-useLocalSearchParams (מחרוזת או מערך מ-web) */
export function paramFirst(v: string | string[] | undefined): string {
  if (v == null) return '';
  return Array.isArray(v) ? (v[0] ?? '') : String(v);
}

type OrderTabs = '/(tabs)/materials' | '/(tabs)/cutting-plan';

/** ניווט למסכי הזמנה עם שמירת לקוח + הזמנה (מחרוזת query תואמת ל-expo-router) */
export function hrefOrderTab(
  pathname: OrderTabs,
  customerId: string,
  orderId: string
): Href {
  const q = new URLSearchParams({ customerId, orderId }).toString();
  return `${pathname}?${q}` as Href;
}

/** router.push עם לקוח והזמנה – לשימוש ממסך חומרים / תוכנית חיתוך */
export function pushOrderTab(
  router: { push: (href: Href) => void },
  pathname: OrderTabs,
  customerId: string,
  orderId: string
): void {
  router.push(hrefOrderTab(pathname, customerId, orderId));
}
