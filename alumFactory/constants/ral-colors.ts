/**
 * צבעי מסגרת (RAL + קודי קטלוג) לבונה חלון מתקדם / מדידות
 */
export interface RALColor {
  name: string;
  code: string;
  hex: string;
}

export const RAL_COLORS: RALColor[] = [
  { name: 'לבן תנועה', code: 'RAL 9016', hex: '#F7F9EF' },
  { name: 'לבן טהור', code: 'RAL 9010', hex: '#F7FBF5' },
  { name: 'קרם', code: 'RAL 9001', hex: '#FDF4E3' },
  { name: 'לבן אותות', code: 'RAL 9003', hex: '#F0F0F0' },
  { name: 'שחור עמוק', code: 'RAL 9005', hex: '#0E0E0E' },
  { name: 'שחור גרפיט', code: 'RAL 9011', hex: '#282423' },
  { name: 'אפור-שחור', code: 'RAL 7021', hex: '#2F3234' },
  { name: 'אפור אנתרציט', code: 'RAL 7016', hex: '#293133' },
  { name: 'אפור בהיר', code: 'RAL 7035', hex: '#CBD0CC' },
  { name: 'אפור חלון', code: 'RAL 7040', hex: '#9DA1A0' },
  { name: 'אפור תנועה', code: 'RAL 7043', hex: '#8B8B8B' },
  { name: 'אדום יין', code: 'RAL 3005', hex: '#5E2028' },
  { name: 'אדום-חום', code: 'RAL 3011', hex: '#722A2B' },
  { name: 'כחול פלדה', code: 'RAL 5011', hex: '#0E4C92' },
  { name: 'כחול-אפור', code: 'RAL 5008', hex: '#3D4658' },
  /** קוד קטלוגי 1200 – גוון כחול־מתכתי (התאמה לדוגמית במפעל) */
  { name: '1200 – כחול מתכתי', code: '1200', hex: '#4A6B85' },
  { name: 'ירוק רכבה', code: 'RAL 6005', hex: '#0F4336' },
  { name: 'ירוק אשוח', code: 'RAL 6009', hex: '#27352A' },
  { name: 'ירוק כרום', code: 'RAL 6020', hex: '#2D3D24' },
  { name: 'שנהב בהיר', code: 'RAL 1015', hex: '#E5D4BC' },
  { name: "בז'", code: 'RAL 1001', hex: '#D0B084' },
  { name: 'חום-שחור', code: 'RAL 8022', hex: '#332B25' },
  { name: 'חום ספיה', code: 'RAL 8014', hex: '#4A3728' },
  { name: 'חום-כתום', code: 'RAL 8023', hex: '#59351F' },
];
