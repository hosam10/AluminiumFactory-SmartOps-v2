/**
 * Web – צילום אלמנט DOM ל-base64 באמצעות html2canvas.
 * מקבל ref.current (או ref) – ב־react-native-web View מחזיר את ה־div.
 */
export async function captureRef(
  ref: unknown,
  options?: { format?: string; quality?: number; result?: string; captureId?: string }
): Promise<string | undefined> {
  let el: HTMLElement | null = null;
  if (ref instanceof HTMLElement) el = ref;
  else if (ref && typeof (ref as { current?: unknown }).current !== 'undefined') el = (ref as { current?: HTMLElement }).current ?? null;
  if ((!el || !(el instanceof HTMLElement)) && typeof document !== 'undefined' && options?.captureId) {
    el = document.getElementById(options.captureId);
  }
  if (!el || !(el instanceof HTMLElement)) return undefined;
  try {
    const html2canvas = (await import('html2canvas')).default;
    const canvas = await html2canvas(el, { useCORS: true, logging: false, scale: 2 });
    const dataUrl = canvas.toDataURL('image/png');
    return dataUrl.replace(/^data:image\/\w+;base64,/, '');
  } catch {
    return undefined;
  }
}
