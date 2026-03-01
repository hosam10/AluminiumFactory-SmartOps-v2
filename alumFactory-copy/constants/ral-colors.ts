/**
 * RAL colors for advanced window builder (הוספת חלון מתקדמת)
 */
export interface RALColor {
  name: string;
  code: string;
  hex: string;
}

export const RAL_COLORS: RALColor[] = [
  { name: 'לבן קלאסי', code: 'RAL 9016', hex: '#F1F0EA' },
  { name: 'לבן קרם', code: 'RAL 9001', hex: '#FDF4E3' },
  { name: 'לבן פנינה', code: 'RAL 1013', hex: '#E8E4D9' },
  { name: "בז' בהיר", code: 'RAL 1015', hex: '#E5D4BC' },
  { name: 'אפור בהיר', code: 'RAL 7035', hex: '#CBD0CC' },
  { name: 'אפור בינוני', code: 'RAL 7040', hex: '#9DA1A0' },
  { name: 'אפור אנתרציט', code: 'RAL 7016', hex: '#293133' },
  { name: 'אפור כהה', code: 'RAL 7021', hex: '#2F3234' },
  { name: 'אפור גרפיט', code: 'RAL 7024', hex: '#474A50' },
  { name: 'שחור מט', code: 'RAL 9005', hex: '#0E0E0E' },
  { name: 'כסוף מטאלי', code: 'RAL 9006', hex: '#A1A1A1' },
  { name: 'אפור מטאלי כהה', code: 'RAL 9007', hex: '#6B695F' },
  { name: 'חום כהה', code: 'RAL 8017', hex: '#45322E' },
  { name: 'חום שוקולד', code: 'RAL 8019', hex: '#3D3635' },
  { name: 'חום בהיר', code: 'RAL 8001', hex: '#6B4426' },
  { name: 'חום אגוזי', code: 'RAL 8011', hex: '#583D3D' },
];
