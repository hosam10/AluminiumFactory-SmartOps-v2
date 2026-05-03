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
import { paramFirst, pushOrderTab } from '@/utils/route-params';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  Alert,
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

    const buildPlanTable = (plan: ProfileCuttingPlan) => {
      let s = `<div class="sec"><div class="sec-h">${escapeHtml(plan.profileNumber)} · ${escapeHtml(plan.profileName)} · ${escapeHtml(plan.color)} <span class="sec-meta">${isHe ? 'חית' : 'C'}:${plan.totalCuts} ${isHe ? 'מוט' : 'R'}:${plan.totalRods} ${isHe ? 'שארית' : 'W'}:${plan.totalWasteMm}</span></div>`;
      s += '<table class="print-table"><thead><tr>';
      s += `<th>#</th><th>${isHe ? 'חיתוכים' : 'Cuts'}</th><th>${isHe ? 'נוצל' : 'U'}</th><th>${isHe ? 'שארית' : 'W'}</th></tr></thead><tbody>`;
      plan.rods.forEach((rod) => {
        const cutsStr = rod.cuts.map((c) => c.lengthMm).join(' + ');
        const overflowNote = rod.overflow ? ` <strong>${isHe ? '(! ארוך ממוט)' : '(! longer than bar)'}</strong>` : '';
        s += `<tr><td>${rod.index}</td><td>${escapeHtml(cutsStr)}${overflowNote}</td><td>${rod.usedMm}</td><td>${rod.remainderMm}</td></tr>`;
      });
      s += '</tbody></table></div>';
      return s;
    };

    let body = '';
    plansByWindow.forEach((block, winIdx) => {
      const winTitle = `${isHe ? 'חלון' : 'Window'} ${winIdx + 1} · ${escapeHtml(block.productName)} · ${escapeHtml(block.width)}×${escapeHtml(block.length)}`;
      body += `<div class="window-wrap"><div class="window-title">${winTitle}</div>`;
      if (block.plans.length === 0) {
        body += `<p class="empty-win">${isHe ? 'אין חיתוכי פרופיל למדידה זו' : 'No profile cuts for this item'}</p></div>`;
      } else {
        block.plans.forEach((plan) => {
          body += buildPlanTable(plan);
        });
        body += '</div>';
      }
    });

    const metaLine = [
      `${isHe ? 'הזמנה' : 'Ord'}: ${escapeHtml(selectedOrder.orderName)}`,
      `${isHe ? 'תאריך' : 'Dt'}: ${escapeHtml(selectedOrder.date)}`,
      selectedCustomer ? `${isHe ? 'לקוח' : 'Cust'}: ${escapeHtml(selectedCustomer.name)}` : '',
      `${isHe ? 'מוט' : 'Bar'} ${rodMm}mm · ${isHe ? 'סה״כ מוטות' : 'Rods'} ${totals?.rods} · ${isHe ? 'שארית' : 'Waste'} ${totals?.wasteMm}mm`,
      `${isHe ? 'נוצר' : 'Out'}: ${escapeHtml(createdAt)}`,
    ]
      .filter(Boolean)
      .join(' · ');

    const htmlContent = `
<!DOCTYPE html>
<html dir="${isHe ? 'rtl' : 'ltr'}" lang="${isHe ? 'he' : 'en'}">
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(t('cuttingPlan.title'))}</title>
  <style>
    @page { size: A4; margin: 8mm; }
    * { box-sizing: border-box; }
    body { font-family: Arial, Helvetica, sans-serif; font-size: 9pt; line-height: 1.2; padding: 0; margin: 0; direction: ${isHe ? 'rtl' : 'ltr'}; color: #111; }
    h1 { font-size: 11pt; margin: 0 0 4px; font-weight: 700; }
    .meta { font-size: 8pt; color: #333; margin-bottom: 8px; border-bottom: 1px solid #ccc; padding-bottom: 4px; }
    .window-wrap { margin: 0 0 10px; padding-bottom: 4px; }
    .window-wrap + .window-wrap { page-break-before: always; }
    .window-title { font-size: 9.5pt; font-weight: 700; margin: 0 0 6px; padding: 4px 6px; background: #e8e8e8; border: 1px solid #333; }
    .empty-win { font-size: 8.5pt; margin: 4px 0 8px; color: #555; font-style: italic; }
    .sec { margin-bottom: 6px; page-break-inside: avoid; }
    .sec-h { font-size: 8.5pt; font-weight: 700; margin: 2px 0 1px; }
    .sec-meta { font-weight: 400; color: #444; font-size: 8pt; }
    .print-table { width: 100%; border-collapse: collapse; margin: 0; font-size: 8.5pt; }
    .print-table th, .print-table td { border: 1px solid #222; padding: 2px 4px; text-align: center; }
    .print-table th { background: #e8e8e8; font-weight: 700; padding: 2px 3px; }
    @media print {
      body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      .window-wrap { break-inside: avoid; }
    }
  </style>
</head>
<body>
  <h1>${escapeHtml(t('cuttingPlan.title'))}</h1>
  <div class="meta">${metaLine}</div>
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
        <ThemedText type="title" style={styles.title}>
          {t('cuttingPlan.title')}
        </ThemedText>
        <LanguageSwitcher />
      </ThemedView>

      <DashboardToolbar />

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
                <ThemedText style={styles.infoValue}>{selectedOrder.orderName}</ThemedText>
              </ThemedView>
              <ThemedView style={styles.infoRow}>
                <ThemedText style={styles.infoLabel}>{t('materials.date')}:</ThemedText>
                <ThemedText style={styles.infoValue}>{selectedOrder.date}</ThemedText>
              </ThemedView>
              {selectedCustomer && (
                <ThemedView style={styles.infoRow}>
                  <ThemedText style={styles.infoLabel}>{t('materials.customer')}:</ThemedText>
                  <ThemedText style={styles.infoValue}>{selectedCustomer.name}</ThemedText>
                </ThemedView>
              )}
            </ThemedView>

            <ThemedText style={[styles.hint, { color: (colors as { textSecondary?: string }).textSecondary ?? colors.icon }]}>
              {t('cuttingPlan.hint')}
            </ThemedText>

            {totals && hasAnyProfileCuts && (
              <View style={[styles.summaryBanner, { borderColor: (colors as { border?: string }).border ?? colors.icon + '30' }]}>
                <ThemedText style={[styles.summaryText, { color: (colors as { textSecondary?: string }).textSecondary ?? colors.text }]}>
                  {t('cuttingPlan.barLength')} {DEFAULT_ROD_LENGTH_MM} mm · {t('cuttingPlan.totalRods')} {totals.rods} ·{' '}
                  {t('cuttingPlan.totalCuts')} {totals.cuts} · {t('cuttingPlan.totalWaste')} {totals.wasteMm} mm
                </ThemedText>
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
}: {
  plan: ProfileCuttingPlan;
  colors: (typeof Colors)['light'];
  language: string;
}) {
  const isHe = language === 'he';
  const subtle = (colors as { textSecondary?: string }).textSecondary ?? colors.icon;
  return (
    <View style={[styles.planCard, { borderBottomColor: (colors as { border?: string }).border ?? colors.icon + '30' }]}>
      <ThemedText style={[styles.planTitle, { color: colors.text }]}>
        {plan.profileNumber} — {plan.profileName}
      </ThemedText>
      <ThemedText style={[styles.planSubtitle, { color: subtle }]}>{plan.color}</ThemedText>
      <ThemedText style={[styles.planMeta, { color: subtle }]}>
        {isHe ? 'מוטות' : 'Rods'} {plan.totalRods} · {isHe ? 'חיתוכים' : 'Cuts'} {plan.totalCuts} · {isHe ? 'שארית' : 'Waste'}{' '}
        {plan.totalWasteMm} mm
      </ThemedText>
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
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 52,
    paddingBottom: 10,
  },
  title: { marginBottom: 0 },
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
  infoValue: { fontSize: 15, fontWeight: '400', flex: 1, textAlign: 'right' },
  hint: { fontSize: 13, lineHeight: 18, paddingHorizontal: 2 },
  summaryBanner: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 8,
  },
  summaryText: { fontSize: 13, fontWeight: '400', lineHeight: 18 },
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
  planTitle: { fontSize: 15, fontWeight: '600' },
  planSubtitle: { fontSize: 14 },
  planMeta: { fontSize: 13, fontWeight: '400' },
  rodRow: { paddingVertical: 6, paddingHorizontal: 0 },
  rodLabel: { fontSize: 13, fontWeight: '600', marginBottom: 2 },
  rodCuts: { fontSize: 14, lineHeight: 20 },
  emptyContainer: { alignItems: 'center', paddingVertical: 32 },
  emptyText: { fontSize: 16, fontWeight: '500', marginTop: 10, textAlign: 'center', paddingHorizontal: 24 },
});
