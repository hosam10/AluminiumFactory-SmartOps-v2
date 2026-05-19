import { SheetModal, sheetLineBorder, sheetModalStyles as sm, useSheetModalMetrics } from '@/components/sheet-modal';
import { DashboardToolbar } from '@/components/dashboard-toolbar';
import { LanguageSwitcher } from '@/components/language-switcher';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useData } from '@/contexts/data-context';
import { useLanguage } from '@/contexts/language-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import {
  aggregateCuttingTotals,
  buildCuttingPlansPerMeasurement,
  DEFAULT_ROD_LENGTH_MM,
  type MeasurementCuttingBlock,
  type ProfileCuttingPlan,
} from '@/utils/cutting-plan';
import { useProfileCatalog } from '@/1700/profile-catalog';
import { paramFirst, pushOrderTab } from '@/utils/route-params';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  Alert,
  Image,
  Platform,
  ScrollView,
  Share,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

function formatProfileColorLabel(
  m: { ralColorCode?: string | null; ralColorName?: string | null },
  language: string
): string {
  const code = (m.ralColorCode ?? '').trim();
  const name = (m.ralColorName ?? '').trim();
  if (code && name) {
    if (code === name) return code;
    return `${code} – ${name}`;
  }
  if (code) return code;
  if (name) return name;
  return language === 'he' ? 'ללא צבע' : 'No color';
}

export default function CuttingPlanScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { customers, orders, measurements, products, getOrderById, getCustomerById } = useData();
  const { getProfile } = useProfileCatalog();
  const { t, language } = useLanguage();
  const params = useLocalSearchParams<{ customerId?: string | string[]; orderId?: string | string[] }>();
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>(() => paramFirst(params.customerId));
  const [selectedOrderId, setSelectedOrderId] = useState<string>(() => paramFirst(params.orderId));
  const [customerPickerVisible, setCustomerPickerVisible] = useState(false);
  const [orderPickerVisible, setOrderPickerVisible] = useState(false);
  const [customerSearchQuery, setCustomerSearchQuery] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  React.useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.documentElement.dir = language === 'he' ? 'rtl' : 'ltr';
      document.documentElement.lang = language;
    }
  }, [language]);

  /** סנכרון מקישור חיצוני (מסך חומרים / לוח בקרה) */
  React.useEffect(() => {
    const cid = paramFirst(params.customerId);
    const oid = paramFirst(params.orderId);
    if (cid) setSelectedCustomerId(cid);
    if (oid) setSelectedOrderId(oid);
  }, [params.customerId, params.orderId]);

  const ordersByCustomer = useMemo(() => {
    if (!selectedCustomerId) return [];
    return orders.filter((o) => o.customerId === selectedCustomerId);
  }, [orders, selectedCustomerId]);

  const filteredCustomers = useMemo(() => {
    const q = customerSearchQuery.toLowerCase().trim();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.phone && c.phone.includes(q)) ||
        (c.address && c.address.toLowerCase().includes(q))
    );
  }, [customers, customerSearchQuery]);

  const filteredOrdersForPicker = useMemo(() => {
    const list = selectedCustomerId ? ordersByCustomer : [];
    const q = searchQuery.toLowerCase().trim();
    if (!q) return list;
    return list.filter((order) => {
      const customer = getCustomerById(order.customerId);
      return (
        order.orderName.toLowerCase().includes(q) ||
        order.date.toLowerCase().includes(q) ||
        (customer && customer.name.toLowerCase().includes(q))
      );
    });
  }, [selectedCustomerId, ordersByCustomer, searchQuery, getCustomerById]);

  const selectedOrder = selectedOrderId ? getOrderById(selectedOrderId) : null;
  const selectedCustomer = selectedCustomerId
    ? getCustomerById(selectedCustomerId)
    : selectedOrder
      ? getCustomerById(selectedOrder.customerId)
      : null;

  const lineBorder = sheetLineBorder(colors);
  const { listMaxHeight: pickerListMaxHeight } = useSheetModalMetrics();
  const elevatedBg = (colors as { backgroundElevated?: string }).backgroundElevated ?? colors.background;
  const subtleText = (colors as { textSecondary?: string }).textSecondary ?? colors.icon;
  const isRtl = language === 'he';

  const orderMeasurements = useMemo(() => {
    if (!selectedOrderId) return [];
    return measurements.filter((m) => m.orderId === selectedOrderId);
  }, [measurements, selectedOrderId]);

  /** כל חלון (מדידה) בנפרד */
  const plansByWindow = useMemo((): MeasurementCuttingBlock[] => {
    if (!selectedOrderId || orderMeasurements.length === 0) return [];
    return buildCuttingPlansPerMeasurement(
      orderMeasurements,
      products,
      (m) => formatProfileColorLabel(m, language),
      DEFAULT_ROD_LENGTH_MM
    );
  }, [selectedOrderId, orderMeasurements, products, language]);

  const totals = useMemo(() => {
    if (!plansByWindow.length) return null;
    const t = aggregateCuttingTotals(plansByWindow);
    if (t.cuts === 0 && t.rods === 0) return null;
    return t;
  }, [plansByWindow]);

  const hasAnyProfileCuts = useMemo(
    () => plansByWindow.some((b) => b.plans.length > 0),
    [plansByWindow]
  );

  function escapeHtml(s: string): string {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  const handlePrint = async () => {
    if (!selectedOrder) {
      Alert.alert(language === 'he' ? 'שגיאה' : 'Error', t('cuttingPlan.printError'));
      return;
    }
    if (!hasAnyProfileCuts) {
      Alert.alert(language === 'he' ? 'אין נתונים' : 'No data', t('cuttingPlan.empty'));
      return;
    }
    const isHe = language === 'he';
    const createdAt = new Date().toLocaleString(isHe ? 'he-IL' : 'en-US');
    const rodMm = DEFAULT_ROD_LENGTH_MM;

    const lbl = {
      window: isHe ? 'חלון' : 'Window',
      product: isHe ? 'מוצר' : 'Product',
      dims: isHe ? 'מידות (רוחב × גובה)' : 'Dimensions (W × H)',
      barNo: isHe ? 'מס׳ מוט' : 'Bar #',
      cutsMm: isHe ? 'חיתוכים (מ״מ)' : 'Cuts (mm)',
      usedMm: isHe ? 'נוצל במוט (מ״מ)' : 'Used on bar (mm)',
      remMm: isHe ? 'שארית במוט (מ״מ)' : 'Remainder (mm)',
      profileTotalsCaption: isHe ? 'סיכום לפרופיל זה' : 'Totals for this profile',
      barsDetailCaption: isHe ? 'פירוט לפי מוטות' : 'Breakdown by bar',
      overflowWarn: isHe ? 'חריגה — ארוך ממוט סטנדרטי' : 'Overflow — longer than standard bar',
      genAt: isHe ? 'הופק בתאריך' : 'Generated',
      profileColorTh: isHe ? 'צבע פרופיל' : 'Profile color',
    };

    const buildPlanSection = (plan: ProfileCuttingPlan) => {
      const barLen = plan.rodLengthMm ?? rodMm;
      const profileTitle = `${escapeHtml(plan.profileNumber)} — ${escapeHtml(plan.profileName)}`;
      const profileImg = getProfile(plan.profileNumber)?.imageBase64?.trim();
      let s = `<section class="profile-card">`;
      s += `<header class="profile-head"><div class="profile-head-row">`;
      if (profileImg) {
        s += `<img class="profile-thumb" src="${escapeHtml(profileImg)}" alt="" width="56" height="56" />`;
      }
      s += `<h3 class="profile-h">${profileTitle}</h3></div></header>`;

      s += `<table class="stats-table" aria-label="${escapeHtml(lbl.profileTotalsCaption)}">`;
      s += '<thead><tr>';
      s += `<th scope="col">${escapeHtml(lbl.profileColorTh)}</th>`;
      s += `<th scope="col">${escapeHtml(t('cuttingPlan.totalRods'))}</th>`;
      s += `<th scope="col">${escapeHtml(t('cuttingPlan.totalCuts'))}</th>`;
      s += `<th scope="col">${escapeHtml(t('cuttingPlan.totalWaste'))}</th>`;
      s += `<th scope="col">${escapeHtml(t('cuttingPlan.barLength'))}</th>`;
      s += '</tr></thead><tbody><tr>';
      s += `<td>${escapeHtml(plan.color)}</td>`;
      s += `<td class="num">${plan.totalRods}</td>`;
      s += `<td class="num">${plan.totalCuts}</td>`;
      s += `<td class="num">${plan.totalWasteMm}</td>`;
      s += `<td class="num">${barLen} mm</td>`;
      s += '</tr></tbody></table>';

      s += `<p class="bar-legend">${escapeHtml(t('cuttingPlan.eachBarRowMeans'))} `;
      s += `<span class="bar-len-note">${escapeHtml(isHe ? `(מוט סטנדרטי ${barLen} מ״מ)` : `(standard bar ${barLen} mm)`)}</span></p>`;

      s += '<table class="print-table rods-table">';
      s += `<caption class="tbl-cap">${escapeHtml(lbl.barsDetailCaption)}</caption>`;
      s += '<colgroup><col class="col-bar" /><col class="col-cuts" /><col class="col-num" /><col class="col-num" /></colgroup>';
      s += '<thead><tr>';
      s += `<th scope="col">${escapeHtml(lbl.barNo)}</th>`;
      s += `<th scope="col">${escapeHtml(lbl.cutsMm)}</th>`;
      s += `<th scope="col">${escapeHtml(lbl.usedMm)}</th>`;
      s += `<th scope="col">${escapeHtml(lbl.remMm)}</th>`;
      s += '</tr></thead><tbody>';
      plan.rods.forEach((rod) => {
        const cutsStr = rod.cuts.map((c) => c.lengthMm).join(' + ');
        const overflowNote = rod.overflow ? ` <span class="warn">${escapeHtml(lbl.overflowWarn)}</span>` : '';
        s += '<tr>';
        s += `<td class="num">${rod.index}</td>`;
        s += `<td class="cuts-cell">${escapeHtml(cutsStr)}${overflowNote}</td>`;
        s += `<td class="num">${rod.usedMm}</td>`;
        s += `<td class="num">${rod.remainderMm}</td>`;
        s += '</tr>';
      });
      s += '</tbody></table></section>';
      return s;
    };

    let body = '';
    plansByWindow.forEach((block, winIdx) => {
      body += '<article class="window-wrap">';
      body += '<header class="window-header">';
      body += `<div class="window-badge">${escapeHtml(`${lbl.window} ${winIdx + 1}`)}</div>`;
      body += `<h2 class="window-title-main">${escapeHtml(block.productName)}</h2>`;
      body += `<div class="window-meta"><span class="wm-label">${escapeHtml(lbl.product)}:</span> ${escapeHtml(block.productName)} · `;
      body += `<span class="wm-label">${escapeHtml(lbl.dims)}:</span> <strong>${escapeHtml(block.width)} × ${escapeHtml(block.length)}</strong></div>`;
      body += '</header>';

      if (block.plans.length === 0) {
        body += `<div class="empty-win"><p>${escapeHtml(t('cuttingPlan.noCutsForWindow'))}</p></div>`;
      } else {
        block.plans.forEach((plan) => {
          body += buildPlanSection(plan);
        });
      }
      body += '</article>';
    });

    const metaDocRows = [
      `<tr><th scope="row">${escapeHtml(t('materials.order'))}</th><td>${escapeHtml(selectedOrder.orderName)}</td></tr>`,
      `<tr><th scope="row">${escapeHtml(t('materials.date'))}</th><td>${escapeHtml(selectedOrder.date)}</td></tr>`,
      selectedCustomer
        ? `<tr><th scope="row">${escapeHtml(t('materials.customer'))}</th><td>${escapeHtml(selectedCustomer.name)}</td></tr>`
        : '',
    ]
      .filter(Boolean)
      .join('');

    const totalsRows =
      totals != null
        ? [
            `<tr><th scope="row">${escapeHtml(t('cuttingPlan.barLength'))}</th><td class="num">${rodMm} mm</td></tr>`,
            `<tr><th scope="row">${escapeHtml(t('cuttingPlan.totalRods'))}</th><td class="num">${totals.rods}</td></tr>`,
            `<tr><th scope="row">${escapeHtml(t('cuttingPlan.totalCuts'))}</th><td class="num">${totals.cuts}</td></tr>`,
            `<tr><th scope="row">${escapeHtml(t('cuttingPlan.totalWaste'))}</th><td class="num">${totals.wasteMm} mm</td></tr>`,
          ].join('')
        : '';

    const htmlContent = `
<!DOCTYPE html>
<html dir="${isHe ? 'rtl' : 'ltr'}" lang="${isHe ? 'he' : 'en'}">
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(t('cuttingPlan.title'))}</title>
  <style>
    @page { size: A4; margin: 10mm; }
    * { box-sizing: border-box; }
    body { font-family: Arial, Helvetica, sans-serif; font-size: 10pt; line-height: 1.35; padding: 0; margin: 0; direction: ${isHe ? 'rtl' : 'ltr'}; color: #111; }
    h1 { font-size: 13pt; margin: 0 0 10px; font-weight: 700; border-bottom: 2px solid #111; padding-bottom: 6px; }
    .doc-meta, .doc-summary { width: 100%; border-collapse: collapse; margin: 0 0 10px; font-size: 9.5pt; }
    .doc-meta th, .doc-summary th { text-align: start; padding: 5px 10px 5px 0; vertical-align: top; width: 32%; border-bottom: 1px solid #bbb; font-weight: 700; }
    .doc-meta td, .doc-summary td { padding: 5px 0; border-bottom: 1px solid #bbb; vertical-align: top; }
    .doc-summary caption { caption-side: top; text-align: start; font-weight: 700; font-size: 10.5pt; margin: 8px 0 6px; }
    .window-wrap { margin: 0 0 14px; }
    .window-wrap + .window-wrap { page-break-before: always; }
    .window-header { border: 2px solid #111; padding: 10px 12px; margin-bottom: 12px; background: #eaeaea; page-break-inside: avoid; page-break-after: avoid; }
    .window-badge { display: inline-block; font-weight: 800; font-size: 11pt; margin-bottom: 6px; padding: 4px 10px; background: #111; color: #fff; letter-spacing: 0.02em; }
    .window-title-main { font-size: 12pt; font-weight: 700; margin: 0 0 4px; line-height: 1.25; }
    .window-meta { font-size: 9.5pt; color: #222; line-height: 1.4; }
    .wm-label { font-weight: 700; }
    .empty-win { font-size: 9.5pt; margin: 8px 0; padding: 10px; border: 1px dashed #666; color: #444; background: #fafafa; }
    .profile-card { margin: 0 0 14px; border: 1px solid #222; padding: 10px 12px; background: #fff; page-break-inside: auto; }
    .profile-head { margin-bottom: 8px; page-break-after: avoid; }
    .profile-head-row { display: flex; align-items: center; gap: 10px; }
    [dir="rtl"] .profile-head-row { flex-direction: row-reverse; }
    .profile-thumb { width: 56px; height: 56px; object-fit: contain; flex-shrink: 0; border: 1px solid #222; background: #fff; border-radius: 4px; }
    .profile-h { font-size: 10.5pt; margin: 0; font-weight: 700; flex: 1; line-height: 1.3; }
    .stats-table { width: 100%; border-collapse: collapse; margin: 0 0 10px; font-size: 9pt; page-break-inside: avoid; }
    .stats-table th, .stats-table td { border: 1px solid #222; padding: 6px 8px; text-align: center; vertical-align: middle; }
    .stats-table th { background: #d8d8d8; font-weight: 700; }
    .stats-table td:first-child { text-align: start; font-weight: 600; }
    .bar-legend { font-size: 8.5pt; margin: 0 0 10px; line-height: 1.4; color: #222; }
    .bar-len-note { font-weight: 700; }
    .print-table { width: 100%; border-collapse: collapse; margin: 0; font-size: 9pt; table-layout: fixed; }
    .print-table caption.tbl-cap { caption-side: top; text-align: start; font-weight: 700; font-size: 9.5pt; margin-bottom: 6px; }
    .print-table thead { display: table-header-group; }
    .print-table th, .print-table td { border: 1px solid #222; padding: 6px 8px; vertical-align: top; }
    .print-table th { background: #e4e4e4; font-weight: 700; text-align: center; }
    .col-bar { width: 11%; }
    .col-cuts { width: 50%; }
    .col-num { width: 19.5%; }
    .cuts-cell { text-align: start; word-break: break-word; hyphens: auto; }
    .num { text-align: center; font-variant-numeric: tabular-nums; white-space: nowrap; }
    .warn { color: #a40000; font-weight: 700; }
    @media print {
      body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      .window-header { break-inside: avoid; }
      .profile-head, .stats-table { break-inside: avoid; }
    }
  </style>
</head>
<body>
  <h1>${escapeHtml(t('cuttingPlan.title'))}</h1>
  <table class="doc-meta"><tbody>${metaDocRows}</tbody></table>
  <table class="doc-summary">
    <caption>${escapeHtml(t('cuttingPlan.summaryHeading'))}</caption>
    <tbody>${totalsRows}<tr><th scope="row">${escapeHtml(lbl.genAt)}</th><td>${escapeHtml(createdAt)}</td></tr></tbody>
  </table>
  ${body}
  <script>window.onload=function(){window.print();}</script>
</body>
</html>`;

    try {
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        const w = window.open('', '_blank');
        if (w) {
          w.document.write(htmlContent);
          w.document.close();
        }
      } else {
        const lines: string[] = [
          t('cuttingPlan.title'),
          `${isHe ? 'הזמנה' : 'Order'}: ${selectedOrder.orderName}`,
          `${isHe ? 'מוט' : 'Bar'} ${rodMm} mm`,
          '',
        ];
        plansByWindow.forEach((block, winIdx) => {
          lines.push(`${isHe ? 'חלון' : 'Window'} ${winIdx + 1}: ${block.productName} ${block.width}x${block.length}`);
          if (block.plans.length === 0) {
            lines.push(isHe ? '  (אין חיתוכי פרופיל)' : '  (no profile cuts)');
            return;
          }
          block.plans.forEach((plan) => {
            lines.push(`  ${plan.profileNumber} | ${plan.color} | ${isHe ? 'מוטות' : 'Rods'}: ${plan.totalRods}`);
            plan.rods.forEach((rod) => {
              lines.push(`    ${isHe ? 'מוט' : 'Rod'} ${rod.index}: ${rod.cuts.map((c) => c.lengthMm).join('+')} = ${rod.usedMm} mm`);
            });
          });
        });
        await Share.share({ message: lines.join('\n'), title: t('cuttingPlan.title') });
      }
    } catch {
      Alert.alert(isHe ? 'שגיאה' : 'Error', isHe ? 'הדפסה נכשלה' : 'Print failed');
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.header}>
        <View style={{ flex: 1, paddingRight: 8 }}>
          <ThemedText type="title" style={styles.title}>
            {t('cuttingPlan.title')}
          </ThemedText>
          <ThemedText style={[styles.headerSubtitle, { color: subtleText }]}>{t('cuttingPlan.subtitle')}</ThemedText>
        </View>
        <View style={{ paddingTop: 2 }}>
          <LanguageSwitcher />
        </View>
      </ThemedView>

      <DashboardToolbar />

      <ThemedView
        style={[
          styles.introCard,
          {
            borderColor: (colors as { border?: string }).border ?? colors.icon + '28',
            backgroundColor: elevatedBg,
          },
        ]}
      >
        <ThemedText style={[styles.introTitle, { color: colors.text }]}>{t('cuttingPlan.introTitle')}</ThemedText>
        <ThemedText style={[styles.introBody, { color: subtleText }]}>{t('cuttingPlan.introBody')}</ThemedText>
        <View style={[styles.flowRow, isRtl ? { flexDirection: 'row-reverse' as const } : undefined]}>
          {(
            [
              { n: 1, label: t('cuttingPlan.flowStep1') },
              { n: 2, label: t('cuttingPlan.flowStep2') },
              { n: 3, label: t('cuttingPlan.flowStep3') },
            ] as const
          ).map((step, idx, arr) => (
            <React.Fragment key={step.n}>
              <View style={[styles.flowStep, isRtl ? { flexDirection: 'row-reverse' as const } : undefined]}>
                <View style={[styles.flowBadge, { backgroundColor: colors.tint + '24' }]}>
                  <ThemedText style={[styles.flowBadgeText, { color: colors.tint }]}>{step.n}</ThemedText>
                </View>
                <ThemedText style={[styles.flowStepText, { color: colors.text }]}>{step.label}</ThemedText>
              </View>
              {idx < arr.length - 1 ? (
                <ThemedText style={[styles.flowArrow, { color: subtleText }]}>{isRtl ? '←' : '→'}</ThemedText>
              ) : null}
            </React.Fragment>
          ))}
        </View>
      </ThemedView>

      {selectedCustomerId && selectedOrderId ? (
        <TouchableOpacity
          style={[styles.materialsLink, { borderColor: (colors as { border?: string }).border ?? colors.icon + '25' }]}
          onPress={() => pushOrderTab(router, '/(tabs)/materials', selectedCustomerId, selectedOrderId)}
        >
          <IconSymbol name="cube.box.fill" size={18} color={colors.tint} />
          <ThemedText style={[styles.materialsLinkText, { color: colors.text }]}>{t('cuttingPlan.openMaterials')}</ThemedText>
        </TouchableOpacity>
      ) : null}

      <ThemedView style={styles.searchContainer}>
        <ThemedView style={[styles.searchInputContainer, { borderColor: (colors as { border?: string }).border ?? colors.icon + '30' }]}>
          <IconSymbol name="magnifyingglass" size={18} color={colors.icon} style={styles.searchIcon} />
          <TextInput
            style={[styles.searchInput, { color: colors.text, textAlign: language === 'he' ? 'right' : 'left' }]}
            placeholder={language === 'he' ? 'חפש הזמנות...' : 'Search orders...'}
            placeholderTextColor={colors.icon}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearButton}>
              <IconSymbol name="xmark.circle.fill" size={18} color={colors.icon} />
            </TouchableOpacity>
          )}
        </ThemedView>
      </ThemedView>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <ThemedView style={styles.orderSelector}>
          <ThemedText style={styles.sectionTitle}>{t('materials.selectCustomer')}:</ThemedText>
          <TouchableOpacity
            style={[
              styles.orderButton,
              { borderColor: (colors as { border?: string }).border ?? colors.icon + '30' },
            ]}
            onPress={() => setCustomerPickerVisible(true)}
          >
            <ThemedText style={[styles.orderButtonText, { color: selectedCustomerId ? colors.text : (colors as { textSecondary?: string }).textSecondary ?? colors.icon }]}>
              {selectedCustomerId && getCustomerById(selectedCustomerId)
                ? getCustomerById(selectedCustomerId)!.name
                : t('materials.selectOrderPlaceholder')}
            </ThemedText>
            <IconSymbol name="chevron.down" size={18} color={colors.icon} />
          </TouchableOpacity>
        </ThemedView>

        <ThemedView style={styles.orderSelector}>
          <ThemedText style={styles.sectionTitle}>{t('materials.selectOrder')}:</ThemedText>
          <TouchableOpacity
            style={[
              styles.orderButton,
              { borderColor: (colors as { border?: string }).border ?? colors.icon + '30' },
            ]}
            onPress={() => setOrderPickerVisible(true)}
            disabled={!selectedCustomerId}
          >
            <ThemedText
              style={[
                styles.orderButtonText,
                {
                  color: selectedOrderId
                    ? colors.text
                    : !selectedCustomerId
                      ? (colors as { textSecondary?: string }).textSecondary ?? colors.icon
                      : (colors as { textSecondary?: string }).textSecondary ?? colors.icon,
                },
              ]}
            >
              {selectedOrder
                ? `${selectedOrder.orderName} - ${selectedOrder.date}`
                : !selectedCustomerId
                  ? t('materials.selectCustomerFirst')
                  : t('materials.selectOrderPlaceholder')}
            </ThemedText>
            <IconSymbol name="chevron.down" size={18} color={colors.icon} />
          </TouchableOpacity>
        </ThemedView>

        {selectedOrder && (
          <>
            <ThemedView style={[styles.orderInfo, { borderColor: (colors as { border?: string }).border ?? colors.icon + '25' }]}>
              <ThemedView style={styles.infoRow}>
                <ThemedText style={styles.infoLabel}>{t('materials.order')}:</ThemedText>
                <ThemedText style={[styles.infoValue, { textAlign: isRtl ? 'right' : 'left' }]}>{selectedOrder.orderName}</ThemedText>
              </ThemedView>
              <ThemedView style={styles.infoRow}>
                <ThemedText style={styles.infoLabel}>{t('materials.date')}:</ThemedText>
                <ThemedText style={[styles.infoValue, { textAlign: isRtl ? 'right' : 'left' }]}>{selectedOrder.date}</ThemedText>
              </ThemedView>
              {selectedCustomer && (
                <ThemedView style={styles.infoRow}>
                  <ThemedText style={styles.infoLabel}>{t('materials.customer')}:</ThemedText>
                  <ThemedText style={[styles.infoValue, { textAlign: isRtl ? 'right' : 'left' }]}>{selectedCustomer.name}</ThemedText>
                </ThemedView>
              )}
            </ThemedView>

            <ThemedText style={[styles.afterOrderHint, { color: subtleText }]}>{t('cuttingPlan.afterOrderHint')}</ThemedText>

            {totals && hasAnyProfileCuts && (
              <View style={[styles.summaryBanner, { borderColor: (colors as { border?: string }).border ?? colors.icon + '30' }]}>
                <ThemedText style={[styles.summaryHeading, { color: colors.text }]}>{t('cuttingPlan.summaryHeading')}</ThemedText>
                <View style={styles.summaryRows}>
                  <View style={[styles.summaryRow, isRtl ? { flexDirection: 'row-reverse' as const } : undefined]}>
                    <ThemedText style={[styles.summaryLabel, { color: subtleText }]}>{t('cuttingPlan.barLength')}</ThemedText>
                    <ThemedText style={[styles.summaryValue, { color: colors.text }]}>{DEFAULT_ROD_LENGTH_MM} mm</ThemedText>
                  </View>
                  <View style={[styles.summaryRow, isRtl ? { flexDirection: 'row-reverse' as const } : undefined]}>
                    <ThemedText style={[styles.summaryLabel, { color: subtleText }]}>{t('cuttingPlan.totalRods')}</ThemedText>
                    <ThemedText style={[styles.summaryValue, { color: colors.text }]}>{totals.rods}</ThemedText>
                  </View>
                  <View style={[styles.summaryRow, isRtl ? { flexDirection: 'row-reverse' as const } : undefined]}>
                    <ThemedText style={[styles.summaryLabel, { color: subtleText }]}>{t('cuttingPlan.totalCuts')}</ThemedText>
                    <ThemedText style={[styles.summaryValue, { color: colors.text }]}>{totals.cuts}</ThemedText>
                  </View>
                  <View style={[styles.summaryRow, isRtl ? { flexDirection: 'row-reverse' as const } : undefined]}>
                    <ThemedText style={[styles.summaryLabel, { color: subtleText }]}>{t('cuttingPlan.totalWaste')}</ThemedText>
                    <ThemedText style={[styles.summaryValue, { color: colors.text }]}>{totals.wasteMm} mm</ThemedText>
                  </View>
                </View>
                <TouchableOpacity style={[styles.printButton, { backgroundColor: colors.tint }]} onPress={handlePrint}>
                  <IconSymbol name="printer" size={18} color="#fff" />
                  <ThemedText style={styles.printButtonText}>{t('common.print')}</ThemedText>
                </TouchableOpacity>
              </View>
            )}

            {plansByWindow.map((block, winIdx) => (
              <View
                key={block.measurementId}
                style={[styles.windowSection, { borderBottomColor: (colors as { border?: string }).border ?? colors.icon + '35' }]}
              >
                <ThemedText style={[styles.windowHeading, { color: colors.text }]}>
                  {language === 'he' ? 'חלון' : 'Window'} {winIdx + 1}{' '}
                  <ThemedText style={{ fontWeight: '400', color: (colors as { textSecondary?: string }).textSecondary ?? colors.icon }}>
                    {block.productName} · {block.width}×{block.length}
                  </ThemedText>
                </ThemedText>
                {block.plans.length === 0 ? (
                  <ThemedText style={[styles.windowEmpty, { color: colors.icon }]}>
                    {t('cuttingPlan.noCutsForWindow')}
                  </ThemedText>
                ) : (
                  block.plans.map((plan) => (
                    <CuttingPlanCard
                      key={`${block.measurementId}-${plan.profileNumber}-${plan.color}`}
                      plan={plan}
                      colors={colors}
                      language={language}
                      barRowLegend={t('cuttingPlan.eachBarRowMeans')}
                      profileImageUri={getProfile(plan.profileNumber)?.imageBase64?.trim() || undefined}
                    />
                  ))
                )}
              </View>
            ))}

            {selectedOrder && orderMeasurements.length === 0 && (
              <ThemedView style={styles.emptyContainer}>
                <IconSymbol name="ruler.fill" size={64} color={colors.icon} />
                <ThemedText style={styles.emptyText}>
                  {language === 'he' ? 'אין מדידות להזמנה זו.' : 'No measurements for this order.'}
                </ThemedText>
              </ThemedView>
            )}

          </>
        )}

        {!selectedOrder && selectedCustomerId && (
          <ThemedView style={styles.emptyContainer}>
            <IconSymbol name="doc.text" size={64} color={colors.icon} />
            <ThemedText style={styles.emptyText}>{t('materials.selectOrderFirst')}</ThemedText>
          </ThemedView>
        )}

        {!selectedCustomerId && (
          <ThemedView style={styles.emptyContainer}>
            <IconSymbol name="person.2" size={64} color={colors.icon} />
            <ThemedText style={styles.emptyText}>{t('materials.selectCustomerFirst')}</ThemedText>
          </ThemedView>
        )}
      </ScrollView>

      <SheetModal
        visible={customerPickerVisible}
        onClose={() => setCustomerPickerVisible(false)}
        title={t('materials.selectCustomer')}
      >
        <ThemedView style={[styles.searchInputContainer, sm.modalSearchRow, { borderColor: lineBorder }]}>
          <IconSymbol name="magnifyingglass" size={17} color={colors.icon} style={styles.searchIcon} />
          <TextInput
            style={[styles.searchInput, sm.modalSearchInput, { color: colors.text, textAlign: language === 'he' ? 'right' : 'left' }]}
            placeholder={t('orders.searchCustomerPlaceholder')}
            placeholderTextColor={colors.icon}
            value={customerSearchQuery}
            onChangeText={setCustomerSearchQuery}
          />
        </ThemedView>
        {filteredCustomers.length === 0 ? (
          <ThemedView style={sm.emptyPickerContainer}>
            <ThemedText style={sm.emptyPickerText}>{t('orders.noCustomersYet')}</ThemedText>
          </ThemedView>
        ) : (
          <ScrollView
            style={[sm.pickerScroll, { maxHeight: pickerListMaxHeight }]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {filteredCustomers.map((customer) => (
              <TouchableOpacity
                key={customer.id}
                style={[
                  sm.orderOption,
                  { borderColor: lineBorder },
                  selectedCustomerId === customer.id && { backgroundColor: colors.tint + '0F' },
                ]}
                onPress={() => {
                  setSelectedCustomerId(customer.id);
                  setSelectedOrderId('');
                  setCustomerPickerVisible(false);
                }}
              >
                <ThemedText style={[sm.orderOptionText, { color: colors.text }]}>{customer.name}</ThemedText>
                {selectedCustomerId === customer.id ? (
                  <IconSymbol name="checkmark.circle.fill" size={20} color={colors.tint} />
                ) : null}
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
      </SheetModal>

      <SheetModal
        visible={orderPickerVisible}
        onClose={() => setOrderPickerVisible(false)}
        title={t('materials.selectOrder')}
      >
        {!selectedCustomerId ? (
          <ThemedView style={sm.emptyPickerContainer}>
            <ThemedText style={sm.emptyPickerText}>{t('materials.selectCustomerFirst')}</ThemedText>
          </ThemedView>
        ) : filteredOrdersForPicker.length === 0 ? (
          <ThemedView style={sm.emptyPickerContainer}>
            <ThemedText style={sm.emptyPickerText}>{t('orders.noOrders')}</ThemedText>
          </ThemedView>
        ) : (
          <ScrollView
            style={[sm.pickerScroll, { maxHeight: pickerListMaxHeight }]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {filteredOrdersForPicker.map((order) => {
              const customer = getCustomerById(order.customerId);
              return (
                <TouchableOpacity
                  key={order.id}
                  style={[
                    sm.orderOption,
                    { borderColor: lineBorder },
                    selectedOrderId === order.id && { backgroundColor: colors.tint + '0F' },
                  ]}
                  onPress={() => {
                    setSelectedOrderId(order.id);
                    setOrderPickerVisible(false);
                  }}
                >
                  <ThemedView style={sm.orderOptionBody}>
                    <ThemedText style={[sm.orderOptionText, { color: colors.text }]}>{order.orderName}</ThemedText>
                    <ThemedText
                      style={[
                        sm.orderOptionSubtext,
                        { color: (colors as { textSecondary?: string }).textSecondary ?? colors.icon },
                      ]}
                    >
                      {customer?.name || '—'} · {order.date}
                    </ThemedText>
                  </ThemedView>
                  {selectedOrderId === order.id ? (
                    <IconSymbol name="checkmark.circle.fill" size={20} color={colors.tint} />
                  ) : null}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        )}
      </SheetModal>
    </ThemedView>
  );
}

function CuttingPlanCard({
  plan,
  colors,
  language,
  barRowLegend,
  profileImageUri,
}: {
  plan: ProfileCuttingPlan;
  colors: (typeof Colors)['light'];
  language: string;
  barRowLegend: string;
  profileImageUri?: string;
}) {
  const isHe = language === 'he';
  const subtle = (colors as { textSecondary?: string }).textSecondary ?? colors.icon;
  const isRtl = language === 'he';
  const borderSubtle = (colors as { border?: string }).border ?? colors.icon + '35';
  return (
    <View style={[styles.planCard, { borderBottomColor: (colors as { border?: string }).border ?? colors.icon + '30' }]}>
      <View style={[styles.planTitleRow, isRtl ? { flexDirection: 'row-reverse' as const } : { flexDirection: 'row' as const }]}>
        {profileImageUri ? (
          <Image
            source={{ uri: profileImageUri }}
            style={[
              styles.planThumb,
              {
                borderColor: borderSubtle,
                backgroundColor: (colors as { backgroundElevated?: string }).backgroundElevated ?? colors.background,
              },
            ]}
            resizeMode="contain"
          />
        ) : null}
        <ThemedText style={[styles.planTitle, { color: colors.text, flex: 1 }]}>
          {plan.profileNumber} — {plan.profileName}
        </ThemedText>
      </View>
      <ThemedText style={[styles.planSubtitle, { color: subtle }]}>
        {isHe ? 'צבע פרופיל' : 'Profile color'}: {plan.color}
      </ThemedText>
      <View style={[styles.planMetaRow, isRtl ? { flexDirection: 'row-reverse' as const } : undefined]}>
        <ThemedText style={[styles.planMetaChip, { color: subtle, borderColor: (colors as { border?: string }).border ?? colors.icon + '35' }]}>
          {isHe ? 'מוטות' : 'Bars'}: {plan.totalRods}
        </ThemedText>
        <ThemedText style={[styles.planMetaChip, { color: subtle, borderColor: (colors as { border?: string }).border ?? colors.icon + '35' }]}>
          {isHe ? 'חיתוכים' : 'Cuts'}: {plan.totalCuts}
        </ThemedText>
        <ThemedText style={[styles.planMetaChip, { color: subtle, borderColor: (colors as { border?: string }).border ?? colors.icon + '35' }]}>
          {isHe ? 'שארית' : 'Offcut'}: {plan.totalWasteMm} mm
        </ThemedText>
      </View>
      <ThemedText style={[styles.barLegend, { color: subtle }]}>{barRowLegend}</ThemedText>
      {plan.rods.map((rod) => (
        <View key={rod.index} style={styles.rodRow}>
          <ThemedText style={[styles.rodCuts, { color: colors.text }]}>
            {isHe ? 'מוט' : 'Rod'} {rod.index}
            {rod.overflow ? (isHe ? ' (ארוך ממוט)' : ' (over bar)') : ''}
            {': '}
            {rod.cuts.map((c) => c.lengthMm).join(' + ')} = {rod.usedMm} mm · {isHe ? 'שארית' : 'Left'} {rod.remainderMm} mm
          </ThemedText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  materialsLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 16,
    marginBottom: 6,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
  },
  materialsLinkText: { fontSize: 15, fontWeight: '500' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 16,
    paddingTop: 52,
    paddingBottom: 10,
    gap: 8,
  },
  title: { marginBottom: 4 },
  headerSubtitle: { fontSize: 14, lineHeight: 20, opacity: 0.9 },
  introCard: {
    marginHorizontal: 16,
    marginBottom: 10,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  introTitle: { fontSize: 17, fontWeight: '700', marginBottom: 2 },
  introBody: { fontSize: 14, lineHeight: 21 },
  flowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  flowStep: { flexDirection: 'row', alignItems: 'center', gap: 8, maxWidth: 200 },
  flowBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flowBadgeText: { fontSize: 15, fontWeight: '700' },
  flowStepText: { fontSize: 14, fontWeight: '600', flexShrink: 1 },
  flowArrow: { fontSize: 16, fontWeight: '600', opacity: 0.65 },
  afterOrderHint: { fontSize: 14, lineHeight: 20, paddingHorizontal: 2 },
  searchContainer: { paddingHorizontal: 16, paddingVertical: 8 },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 8,
    paddingHorizontal: 12,
    minHeight: 44,
  },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, fontSize: 15, paddingVertical: 0 },
  clearButton: { padding: 4, marginLeft: 4 },
  scrollView: { flex: 1 },
  scrollContent: { paddingHorizontal: 16, paddingTop: 8, gap: 12, paddingBottom: 32 },
  orderSelector: { gap: 6 },
  sectionTitle: { fontSize: 14, fontWeight: '600', marginBottom: 4 },
  orderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 12,
    minHeight: 48,
  },
  orderButtonText: { fontSize: 15, fontWeight: '400' },
  orderInfo: { paddingVertical: 10, paddingHorizontal: 12, borderRadius: 8, borderWidth: StyleSheet.hairlineWidth, gap: 8 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  infoLabel: { fontSize: 13, fontWeight: '500', opacity: 0.75 },
  infoValue: { fontSize: 15, fontWeight: '400', flex: 1 },
  summaryBanner: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  summaryHeading: { fontSize: 16, fontWeight: '700', marginBottom: 2 },
  summaryRows: { gap: 8 },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  summaryLabel: { fontSize: 14, flex: 1, lineHeight: 20 },
  summaryValue: { fontSize: 15, fontWeight: '600', lineHeight: 20 },
  printButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  printButtonText: { color: '#fff', fontSize: 14, fontWeight: '500' },
  windowSection: {
    paddingTop: 10,
    paddingBottom: 4,
    marginBottom: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 6,
  },
  windowHeading: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 6,
  },
  windowEmpty: { fontSize: 14, fontStyle: 'normal', opacity: 0.75 },
  planCard: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingVertical: 10,
    paddingHorizontal: 0,
    gap: 4,
    marginBottom: 4,
  },
  planTitleRow: { alignItems: 'center', gap: 10 },
  planThumb: {
    width: 52,
    height: 52,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
  },
  planTitle: { fontSize: 16, fontWeight: '700' },
  planSubtitle: { fontSize: 14, lineHeight: 20 },
  planMetaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 },
  planMetaChip: {
    fontSize: 13,
    fontWeight: '600',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
  },
  barLegend: { fontSize: 13, lineHeight: 18, marginTop: 8, fontStyle: 'italic' },
  rodRow: { paddingVertical: 6, paddingHorizontal: 0 },
  rodLabel: { fontSize: 13, fontWeight: '600', marginBottom: 2 },
  rodCuts: { fontSize: 14, lineHeight: 20 },
  emptyContainer: { alignItems: 'center', paddingVertical: 32 },
  emptyText: { fontSize: 16, fontWeight: '500', marginTop: 10, textAlign: 'center', paddingHorizontal: 24 },
});
