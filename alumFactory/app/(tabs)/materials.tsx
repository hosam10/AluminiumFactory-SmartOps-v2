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
import { useLocalSearchParams, useRouter } from 'expo-router';
import { mergeGlazingDefaultsForGlassOrder } from '@/utils/glazing-defaults';
import { paramFirst, pushOrderTab } from '@/utils/route-params';
import {
  getGlassItemsFromMeasurement,
  getOrderCalculatedValues,
  isGlassLabel,
} from '@/utils/order-calculations';
import { useProfileCatalog } from '@/1700/profile-catalog';
import React, { useMemo, useState } from 'react';
import { Alert, Image, Platform, ScrollView, Share, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';

const ROD_LENGTH_MM = 6000; // אורך מוט סטנדרטי 6m

/** קוד צבע + שם (לטבלת הזמנת חומרים) */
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

export default function MaterialsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ customerId?: string | string[]; orderId?: string | string[] }>();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { customers, orders, measurements, products, getOrderById, getCustomerById } = useData();
  const { getProfile } = useProfileCatalog();
  const { t, language } = useLanguage();
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>(() => paramFirst(params.customerId));
  const [selectedOrderId, setSelectedOrderId] = useState<string>(() => paramFirst(params.orderId));
  const [customerPickerVisible, setCustomerPickerVisible] = useState(false);
  const [customerSearchQuery, setCustomerSearchQuery] = useState('');
  const [orderPickerVisible, setOrderPickerVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [materialViewMode, setMaterialViewMode] = useState<'glass' | 'all'>('glass');

  // Set RTL for Hebrew
  React.useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.documentElement.dir = language === 'he' ? 'rtl' : 'ltr';
      document.documentElement.lang = language;
    }
  }, [language]);

  React.useEffect(() => {
    const cid = paramFirst(params.customerId);
    const oid = paramFirst(params.orderId);
    if (cid) setSelectedCustomerId(cid);
    if (oid) setSelectedOrderId(oid);
  }, [params.customerId, params.orderId]);

  // הזמנות של הלקוח שנבחר
  const ordersByCustomer = useMemo(() => {
    if (!selectedCustomerId) return [];
    return orders.filter((o) => o.customerId === selectedCustomerId);
  }, [orders, selectedCustomerId]);

  // טבלת זכוכית: סוג זכוכית, רוחב, גובה, כמות – מציג המידות כמו שהן בלי סכום
  const glassTableData = useMemo(() => {
    if (!selectedOrderId) return [];
    const orderMeasurements = measurements.filter((m) => m.orderId === selectedOrderId);
    const rows: { widthMm: number; heightMm: number; quantity: number; glassType: string }[] = [];
    orderMeasurements.forEach((m) => {
      const product = products.find((p) => p.productName === m.productName);
      if (!product) return;
      // כמו ב-PDF במדידות: נוסחאות זיגוג ברירת מחדל עם כמות 2/3/4 כשאין ב-API
      const productForGlass = mergeGlazingDefaultsForGlassOrder(product, m.productName) ?? product;
      const glassType = (m.glassType ?? '').trim() || (language === 'he' ? '—' : '—');
      const items = getGlassItemsFromMeasurement(m, productForGlass);
      items.forEach((item) => rows.push({ ...item, glassType }));
    });
    return rows;
  }, [selectedOrderId, measurements, products, language]);

  // טבלת חומרים (פרופילים): ממוזג לפי מס׳ פרופיל – כמות מצטברת לכל פרופיל
  const materialsTableData = useMemo(() => {
    if (!selectedOrderId) return [];
    const orderMeasurements = measurements.filter((m) => m.orderId === selectedOrderId);
    const byKey = new Map<string, { totalLengthMm: number; label: string; color: string }>(); // key = "profileNumber|label|color"
    orderMeasurements.forEach((m) => {
      const product = products.find((p) => p.productName === m.productName);
      if (!product?.customFormulas?.length) return;
      const color = formatProfileColorLabel(m, language);
      const { values, quantities } = getOrderCalculatedValues(m, product);
      product.customFormulas.forEach((f) => {
        if (!f.label || !f.profileNumber || isGlassLabel(f.label)) return;
        const val = values[f.label];
        const qty = quantities[f.label] ?? 1;
        if (val == null || !Number.isFinite(val) || val <= 0) return;
        const lengthMm = val * qty;
        const key = `${f.profileNumber}|${f.label}|${color}`;
        const prev = byKey.get(key);
        byKey.set(key, {
          totalLengthMm: (prev?.totalLengthMm ?? 0) + lengthMm,
          label: f.label,
          color,
        });
      });
    });
    // מיזוג לפי מס׳ פרופיל בלבד – סכום כמות וצבעים (אם כמה: "מעורב")
    const byProfile = new Map<string, { totalLengthMm: number; profileName: string; colors: Set<string> }>();
    byKey.forEach((v, key) => {
      const [profileNumber] = key.split('|');
      const prev = byProfile.get(profileNumber);
      if (!prev) {
        byProfile.set(profileNumber, {
          totalLengthMm: v.totalLengthMm,
          profileName: v.label,
          colors: new Set([v.color]),
        });
      } else {
        prev.totalLengthMm += v.totalLengthMm;
        prev.colors.add(v.color);
      }
    });
    return Array.from(byProfile.entries())
      .map(([profileNumber, { totalLengthMm, profileName, colors }]) => {
        const quantity = totalLengthMm / ROD_LENGTH_MM;
        const colorList = Array.from(colors);
        const color = colorList.length > 1 ? (language === 'he' ? 'מעורב' : 'Mixed') : colorList[0] || (language === 'he' ? 'ללא צבע' : 'No color');
        return { profileNumber, profileShape: profileName, profileName, color, quantity };
      })
      .sort((a, b) => a.profileNumber.localeCompare(b.profileNumber));
  }, [selectedOrderId, measurements, products, language]);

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

  // Print function – PDF/הדפסה כטבלה
  const handlePrint = async () => {
    if (!selectedOrder) {
      Alert.alert(language === 'he' ? 'שגיאה' : 'Error', t('materials.printError'));
      return;
    }

    try {
      const isHebrew = language === 'he';
      const createdAt = new Date().toLocaleString(isHebrew ? 'he-IL' : 'en-US');

      let tableRows = '';
      let tableHeader = '';
      let totalRow = '';
      let emptyMsg = '';

      if (materialViewMode === 'glass') {
        if (glassTableData.length === 0) {
          emptyMsg = isHebrew ? 'אין פריטי זכוכית להזמנה זו.' : 'No glass items for this order.';
        } else {
          const glassTypeLabel = isHebrew ? 'סוג זכוכית' : 'Glass type';
          tableHeader = `
            <tr>
              <th>${glassTypeLabel}</th>
              <th>${t('materials.width')} (מ"מ)</th>
              <th>${t('materials.height')} (מ"מ)</th>
              <th>${t('materials.quantity')}</th>
            </tr>`;
          glassTableData.forEach((row) => {
            tableRows += `<tr><td>${escapeHtml(row.glassType)}</td><td>${row.widthMm}</td><td>${row.heightMm}</td><td>${row.quantity}</td></tr>`;
          });
          const totalQty = glassTableData.reduce((s, r) => s + r.quantity, 0);
          totalRow = `<tr class="total-row"><td colspan="3"><strong>${t('materials.total')}</strong></td><td><strong>${totalQty}</strong></td></tr>`;
        }
      } else {
        if (materialsTableData.length === 0) {
          emptyMsg = isHebrew ? 'אין פרופילים להזמנה עבור הזמנה זו.' : 'No profiles to order for this order.';
        } else {
          tableHeader = `
            <tr>
              <th>${t('materials.profileNumber')}</th>
              <th>${t('materials.profileShape')}</th>
              <th>${t('materials.profileName')}</th>
              <th>${t('materials.color')}</th>
              <th>${t('materials.quantity')}</th>
            </tr>`;
          materialsTableData.forEach((row) => {
            const qStr = row.quantity % 1 === 0 ? String(row.quantity) : row.quantity.toFixed(2);
            const profileItem = getProfile(row.profileNumber);
            const shapeCell = profileItem?.imageBase64
              ? `<td class="shape-cell"><img src="${profileItem.imageBase64}" alt="" class="shape-img" /></td>`
              : `<td>${isHebrew ? 'אין סרטוט' : 'No drawing'}</td>`;
            tableRows += `<tr><td>${escapeHtml(row.profileNumber)}</td>${shapeCell}<td>${escapeHtml(row.profileName)}</td><td>${escapeHtml(row.color)}</td><td>${qStr}</td></tr>`;
          });
          const totalRods = materialsTableData.reduce((s, r) => s + r.quantity, 0);
          const totalStr = totalRods % 1 === 0 ? String(totalRods) : totalRods.toFixed(2);
          totalRow = `<tr class="total-row"><td colspan="4"><strong>${t('materials.total')}</strong></td><td><strong>${totalStr}</strong></td></tr>`;
        }
      }

      const tableHtml = emptyMsg
        ? `<p class="empty-msg">${emptyMsg}</p>`
        : `<table class="print-table"><thead>${tableHeader}</thead><tbody>${tableRows}${totalRow}</tbody></table>`;

      const headerMeta = [
        `${isHebrew ? 'הזמנה' : 'Order'}: ${escapeHtml(selectedOrder.orderName)}`,
        `${isHebrew ? 'תאריך' : 'Date'}: ${escapeHtml(selectedOrder.date)}`,
        selectedCustomer
          ? `${isHebrew ? 'לקוח' : 'Cust'}: ${escapeHtml(selectedCustomer.name)}${selectedCustomer.phone ? ` · ${escapeHtml(selectedCustomer.phone)}` : ''}`
          : '',
        selectedCustomer?.address
          ? `${isHebrew ? 'כתובת' : 'Addr'}: ${escapeHtml(selectedCustomer.address)}`
          : '',
        `${isHebrew ? 'נוצר' : 'Out'}: ${escapeHtml(createdAt)}`,
      ]
        .filter(Boolean)
        .join(' · ');

      const subTitle =
        materialViewMode === 'glass'
          ? isHebrew
            ? 'זכוכית'
            : 'Glass'
          : isHebrew
            ? 'פרופילים'
            : 'Profiles';

      const htmlContent = `
        <!DOCTYPE html>
        <html dir="${isHebrew ? 'rtl' : 'ltr'}" lang="${isHebrew ? 'he' : 'en'}">
        <head>
          <meta charset="utf-8">
          <title>${isHebrew ? 'הזמנת חומרים' : 'Materials Order'}</title>
          <style>
            @page { size: A4; margin: 8mm; }
            * { box-sizing: border-box; }
            body { font-family: Arial, Helvetica, sans-serif; font-size: 9pt; line-height: 1.2; padding: 0; margin: 0; direction: ${isHebrew ? 'rtl' : 'ltr'}; color: #111; }
            h1 { font-size: 11pt; margin: 0 0 2px; font-weight: 700; }
            .sub { font-size: 9pt; font-weight: 600; margin: 0 0 4px; color: #333; }
            .meta { font-size: 8pt; color: #333; margin-bottom: 6px; border-bottom: 1px solid #ccc; padding-bottom: 3px; }
            .print-table { width: 100%; border-collapse: collapse; margin: 0; font-size: 8.5pt; }
            .print-table th, .print-table td { border: 1px solid #222; padding: 2px 4px; text-align: center; }
            .print-table th { background: #e8e8e8; font-weight: 700; padding: 2px 3px; }
            .print-table tbody tr:nth-child(even) { background: #f9f9f9; }
            .print-table .total-row { background: #e0f0ff !important; font-weight: 700; }
            .print-table .shape-cell { vertical-align: middle; }
            .print-table .shape-img { max-width: 36px; max-height: 28px; object-fit: contain; display: block; margin: 0 auto; }
            .empty-msg { padding: 8px; text-align: center; color: #666; font-size: 9pt; }
            @media print {
              body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
              .print-table { page-break-inside: avoid; }
            }
          </style>
        </head>
        <body>
          <h1>${isHebrew ? 'הזמנת חומרים' : 'Materials Order'}</h1>
          <p class="sub">${subTitle}</p>
          <div class="meta">${headerMeta}</div>
          ${tableHtml}
          <script>window.onload=function(){window.print();}</script>
        </body>
        </html>`;

      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        const printWindow = window.open('', '_blank');
        if (printWindow) {
          printWindow.document.write(htmlContent);
          printWindow.document.close();
        }
      } else {
        const lines = [
          isHebrew ? 'הזמנת חומרים' : 'Materials Order',
          `${isHebrew ? 'הזמנה' : 'Order'}: ${selectedOrder.orderName}`,
          `${isHebrew ? 'תאריך' : 'Date'}: ${selectedOrder.date}`,
          ...(selectedCustomer ? [`${isHebrew ? 'לקוח' : 'Customer'}: ${selectedCustomer.name}`] : []),
          '',
          materialViewMode === 'glass' ? (isHebrew ? 'הזמנת זכוכית' : 'Glass Order') : (isHebrew ? 'הזמנת חומרים' : 'Materials Order'),
        ];
        if (emptyMsg) lines.push(emptyMsg);
        else if (materialViewMode === 'glass' && glassTableData.length) {
          lines.push(`${language === 'he' ? 'סוג זכוכית' : 'Glass type'}\t${t('materials.width')}\t${t('materials.height')}\t${t('materials.quantity')}`);
          glassTableData.forEach((r) => lines.push(`${r.glassType}\t${r.widthMm}\t${r.heightMm}\t${r.quantity}`));
          lines.push(`${t('materials.total')}: ${glassTableData.reduce((s, r) => s + r.quantity, 0)}`);
        } else if (materialViewMode === 'all' && materialsTableData.length) {
          lines.push(`${t('materials.profileNumber')}\t${t('materials.profileShape')}\t${t('materials.color')}\t${t('materials.quantity')}`);
          materialsTableData.forEach((r) => lines.push(`${r.profileNumber}\t${r.profileShape}\t${r.color}\t${r.quantity % 1 === 0 ? r.quantity : r.quantity.toFixed(2)}`));
          lines.push(`${t('materials.total')}: ${materialsTableData.reduce((s, r) => s + r.quantity, 0)}`);
        }
        await Share.share({
          message: lines.join('\n'),
          title: language === 'he' ? 'הזמנת חומרים' : 'Materials Order',
        });
      }
    } catch {
      Alert.alert(
        language === 'he' ? 'שגיאה' : 'Error',
        language === 'he' ? 'נכשל ביצירת הדפסה' : 'Failed to generate print'
      );
    }
  };

  function escapeHtml(s: string): string {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  const lineBorder = sheetLineBorder(colors);
  const elevatedBg = (colors as { backgroundElevated?: string }).backgroundElevated ?? colors.background;
  const { listMaxHeight: pickerListMaxHeight } = useSheetModalMetrics();

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="title" style={styles.title}>{t('materials.title')}</ThemedText>
        <LanguageSwitcher />
      </ThemedView>

      <DashboardToolbar />

      <TouchableOpacity
        style={[styles.profileCatalogLink, { borderColor: lineBorder }]}
        onPress={() => router.push('/(tabs)/profile-catalog')}
      >
        <IconSymbol name="photo.stack" size={18} color={colors.tint} />
        <ThemedText style={[styles.profileCatalogLinkText, { color: colors.text }]}>
          {language === 'he' ? 'קטלוג פרופילים – תמונות חתך' : 'Profile catalog – cross-section images'}
        </ThemedText>
      </TouchableOpacity>

      {selectedCustomerId && selectedOrderId ? (
        <TouchableOpacity
          style={[styles.profileCatalogLink, { borderColor: lineBorder }]}
          onPress={() => pushOrderTab(router, '/(tabs)/cutting-plan', selectedCustomerId, selectedOrderId)}
        >
          <IconSymbol name="scissors" size={18} color={colors.tint} />
          <ThemedText style={[styles.profileCatalogLinkText, { color: colors.text }]}>
            {t('materials.openCuttingPlan')}
          </ThemedText>
        </TouchableOpacity>
      ) : null}

      <ThemedView style={styles.searchContainer}>
        <ThemedView style={[styles.searchInputContainer, { borderColor: lineBorder }]}>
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
        {/* שלב 1: בחירת לקוח */}
        <ThemedView style={styles.orderSelector}>
          <ThemedText style={styles.sectionTitle}>{t('materials.selectCustomer')}:</ThemedText>
          <TouchableOpacity
            style={[styles.orderButton, { borderColor: lineBorder }]}
            onPress={() => setCustomerPickerVisible(true)}
          >
            <ThemedText
              style={[
                styles.orderButtonText,
                {
                  color: selectedCustomerId
                    ? colors.text
                    : ((colors as { textSecondary?: string }).textSecondary ?? colors.icon),
                },
              ]}
            >
              {selectedCustomerId && getCustomerById(selectedCustomerId)
                ? getCustomerById(selectedCustomerId)!.name
                : t('materials.selectCustomerPlaceholder')}
            </ThemedText>
            <IconSymbol name="chevron.down" size={18} color={colors.icon} />
          </TouchableOpacity>
        </ThemedView>

        {/* שלב 1 (המשך): בחירת הזמנה של הלקוח */}
        <ThemedView style={styles.orderSelector}>
          <ThemedText style={styles.sectionTitle}>{t('materials.selectOrder')}:</ThemedText>
          <TouchableOpacity
            style={[styles.orderButton, { borderColor: lineBorder }]}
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
                      ? ((colors as { textSecondary?: string }).textSecondary ?? colors.icon)
                      : ((colors as { textSecondary?: string }).textSecondary ?? colors.icon),
                },
              ]}
            >
              {selectedOrder ? `${selectedOrder.orderName} - ${selectedOrder.date}` : !selectedCustomerId ? t('materials.selectCustomerFirst') : t('materials.selectOrderPlaceholder')}
            </ThemedText>
            <IconSymbol name="chevron.down" size={18} color={colors.icon} />
          </TouchableOpacity>
        </ThemedView>

        {selectedOrder && (
          <>
            <ThemedView style={[styles.orderInfo, { borderColor: lineBorder }]}>
              <ThemedView style={styles.infoRow}>
                <ThemedText style={styles.infoLabel}>{t('materials.order')}:</ThemedText>
                <ThemedText style={styles.infoValue}>{selectedOrder.orderName}</ThemedText>
              </ThemedView>
              <ThemedView style={styles.infoRow}>
                <ThemedText style={styles.infoLabel}>{t('materials.date')}:</ThemedText>
                <ThemedText style={styles.infoValue}>{selectedOrder.date}</ThemedText>
              </ThemedView>
              {selectedCustomer && (
                <>
                  <ThemedView style={styles.infoRow}>
                    <ThemedText style={styles.infoLabel}>{t('materials.customer')}:</ThemedText>
                    <ThemedText style={styles.infoValue}>{selectedCustomer.name}</ThemedText>
                  </ThemedView>
                  <ThemedView style={styles.infoRow}>
                    <ThemedText style={styles.infoLabel}>{t('materials.phone')}:</ThemedText>
                    <ThemedText style={styles.infoValue}>{selectedCustomer.phone}</ThemedText>
                  </ThemedView>
                </>
              )}
            </ThemedView>

            {/* שלב 2: סוג הזמנה – הזמנת זכוכית או הזמנת חומרים */}
            <ThemedView style={styles.viewModeSelector}>
              <ThemedText style={styles.sectionTitle}>{t('materials.orderType')}</ThemedText>
              <ThemedView style={styles.viewModeButtons}>
                <TouchableOpacity
                  style={[
                    styles.viewModeButton,
                    {
                      backgroundColor: materialViewMode === 'glass' ? colors.tint : (colors as { backgroundElevated?: string }).backgroundElevated ?? colors.background,
                      borderColor: materialViewMode === 'glass' ? colors.tint : lineBorder,
                    },
                  ]}
                  onPress={() => setMaterialViewMode('glass')}
                >
                  <IconSymbol name="square.stack.3d.up.fill" size={18} color={materialViewMode === 'glass' ? '#fff' : colors.icon} />
                  <ThemedText style={[styles.viewModeButtonText, { color: materialViewMode === 'glass' ? '#fff' : colors.text }]}>
                    {t('materials.glassOrder')}
                  </ThemedText>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.viewModeButton,
                    {
                      backgroundColor: materialViewMode === 'all' ? colors.tint : (colors as { backgroundElevated?: string }).backgroundElevated ?? colors.background,
                      borderColor: materialViewMode === 'all' ? colors.tint : lineBorder,
                    },
                  ]}
                  onPress={() => setMaterialViewMode('all')}
                >
                  <IconSymbol name="cube.box.fill" size={18} color={materialViewMode === 'all' ? '#fff' : colors.icon} />
                  <ThemedText style={[styles.viewModeButtonText, { color: materialViewMode === 'all' ? '#fff' : colors.text }]}>
                    {t('materials.materialsOrder')}
                  </ThemedText>
                </TouchableOpacity>
              </ThemedView>
            </ThemedView>
          </>
        )}

        {selectedOrder && materialViewMode === 'glass' && glassTableData.length > 0 && (
          <>
            <ThemedView style={styles.materialsHeader}>
              <ThemedText style={styles.sectionTitle}>{language === 'he' ? 'רשימת זכוכית - מדידות:' : 'Glass List - Measurements:'}</ThemedText>
              <TouchableOpacity
                style={[styles.printButton, { backgroundColor: colors.tint }]}
                onPress={handlePrint}
              >
                <IconSymbol name="printer" size={18} color="#fff" />
                <ThemedText style={styles.printButtonText}>{t('common.print')}</ThemedText>
              </TouchableOpacity>
            </ThemedView>

            <ThemedView style={[styles.materialsTable, { borderColor: lineBorder }]}>
              <ThemedView style={[styles.tableHeader, { borderBottomColor: lineBorder, backgroundColor: elevatedBg }]}>
                <ThemedText style={[styles.tableHeaderText, { flex: 1.5 }]}>{language === 'he' ? 'סוג זכוכית' : 'Glass type'}</ThemedText>
                <ThemedText style={[styles.tableHeaderText, { flex: 1.2 }]}>{t('materials.width')} (mm)</ThemedText>
                <ThemedText style={[styles.tableHeaderText, { flex: 1.2 }]}>{t('materials.height')} (mm)</ThemedText>
                <ThemedText style={[styles.tableHeaderText, { flex: 0.8 }]}>{t('materials.quantity')}</ThemedText>
              </ThemedView>

              {glassTableData.map((row, index) => (
                <ThemedView
                  key={`${row.widthMm}-${row.heightMm}-${row.glassType}-${index}`}
                  style={[
                    styles.tableRow,
                    { borderBottomColor: lineBorder },
                  ]}
                >
                  <ThemedText style={[styles.tableCell, { flex: 1.5 }]} numberOfLines={2}>{row.glassType}</ThemedText>
                  <ThemedText style={[styles.tableCell, { flex: 1.2 }]}>{row.widthMm}</ThemedText>
                  <ThemedText style={[styles.tableCell, { flex: 1.2 }]}>{row.heightMm}</ThemedText>
                  <ThemedText style={[styles.tableCell, { flex: 0.8, fontWeight: '600' }]}>{row.quantity}</ThemedText>
                </ThemedView>
              ))}

              <ThemedView style={[styles.tableFooter, { borderTopColor: lineBorder }]}>
                <ThemedText style={[styles.tableFooterText, { flex: 3.9, fontWeight: '600' }]}>{t('materials.total')}:</ThemedText>
                <ThemedText style={[styles.tableFooterText, { flex: 0.8, fontWeight: '600', color: colors.text }]}>
                  {glassTableData.reduce((s, r) => s + r.quantity, 0)}
                </ThemedText>
              </ThemedView>
            </ThemedView>
          </>
        )}

        {selectedOrder && materialViewMode === 'all' && materialsTableData.length > 0 && (
          <>
            <ThemedView style={styles.materialsHeader}>
              <ThemedText style={styles.sectionTitle}>{t('materials.materialsList')}:</ThemedText>
              <TouchableOpacity
                style={[styles.printButton, { backgroundColor: colors.tint }]}
                onPress={handlePrint}
              >
                <IconSymbol name="printer" size={18} color="#fff" />
                <ThemedText style={styles.printButtonText}>{t('common.print')}</ThemedText>
              </TouchableOpacity>
            </ThemedView>

            {/* הזמנת חומרים – תצוגה אנכית: כרטיס לכל פרופיל עם סרטוט לפי מס פרופיל */}
            <View style={styles.materialsVerticalList}>
              {materialsTableData.map((row, index) => {
                const profileItem = getProfile(row.profileNumber);
                const hasShapeImage = !!profileItem?.imageBase64;
                return (
                  <View
                    key={`${row.profileNumber}-${row.profileShape}-${row.color}-${index}`}
                    style={[
                      styles.materialCard,
                      {
                        borderColor: lineBorder,
                        backgroundColor: (colors as { backgroundElevated?: string }).backgroundElevated ?? colors.background,
                      },
                    ]}
                  >
                    <ThemedText
                      style={[
                        styles.materialCardLabel,
                        { color: (colors as { textSecondary?: string }).textSecondary ?? colors.icon },
                      ]}
                    >
                      {t('materials.profileNumber')}
                    </ThemedText>
                    <ThemedText style={[styles.materialCardValue, { color: colors.text, fontWeight: '700' }]}>{row.profileNumber}</ThemedText>

                    <ThemedText
                      style={[
                        styles.materialCardLabel,
                        { color: (colors as { textSecondary?: string }).textSecondary ?? colors.icon, marginTop: 12 },
                      ]}
                    >
                      {t('materials.profileShape')}
                    </ThemedText>
                    <View style={[styles.materialCardShapeSlot, { borderColor: lineBorder, backgroundColor: colors.background }]}>
                      {hasShapeImage ? (
                        <Image source={{ uri: profileItem!.imageBase64! }} style={styles.materialCardImage} resizeMode="contain" />
                      ) : (
                        <ThemedText style={[styles.materialCardPlaceholder, { color: colors.icon }]}>
                          {language === 'he' ? 'אין סרטוט' : 'No drawing'}
                        </ThemedText>
                      )}
                    </View>

                    <ThemedText
                      style={[
                        styles.materialCardLabel,
                        { color: (colors as { textSecondary?: string }).textSecondary ?? colors.icon, marginTop: 8 },
                      ]}
                    >
                      {t('materials.profileName')}
                    </ThemedText>
                    <ThemedText style={[styles.materialCardValue, { color: colors.text }]} numberOfLines={2}>{row.profileName}</ThemedText>

                    <ThemedText style={[styles.materialCardLabel, { color: colors.textSecondary, marginTop: 8 }]}>{t('materials.color')}</ThemedText>
                    <ThemedText style={[styles.materialCardValue, { color: colors.text }]}>{row.color}</ThemedText>

                    <ThemedText style={[styles.materialCardLabel, { color: colors.textSecondary, marginTop: 8 }]}>{t('materials.quantity')}</ThemedText>
                    <ThemedText style={[styles.materialCardValue, { color: colors.text, fontWeight: '600', fontSize: 17 }]}>
                      {row.quantity % 1 === 0 ? row.quantity : row.quantity.toFixed(2)}
                    </ThemedText>
                  </View>
                );
              })}

              <View style={[styles.materialCardTotal, { borderColor: lineBorder }]}>
                <ThemedText style={[styles.materialCardValue, { color: colors.text, fontWeight: '600', fontSize: 16 }]}>
                  {t('materials.total')}: {materialsTableData.reduce((s, r) => s + r.quantity, 0) % 1 === 0
                    ? materialsTableData.reduce((s, r) => s + r.quantity, 0)
                    : materialsTableData.reduce((s, r) => s + r.quantity, 0).toFixed(2)}
                </ThemedText>
              </View>
            </View>
          </>
        )}

        {selectedOrder && materialViewMode === 'glass' && glassTableData.length === 0 && (
          <ThemedView style={styles.emptyContainer}>
            <IconSymbol name="square.stack.3d.up" size={64} color={colors.icon} />
            <ThemedText style={styles.emptyText}>
              {language === 'he' ? 'אין מדידות זכוכית להזמנה זו' : 'No glass measurements for this order'}
            </ThemedText>
            <ThemedText style={styles.emptySubtext}>
              {language === 'he' 
                ? 'הוסף מדידות של חלונות או דלתות כדי לראות את הזכוכית' 
                : 'Add window or door measurements to see glass'}
            </ThemedText>
          </ThemedView>
        )}

        {selectedOrder && materialViewMode === 'all' && materialsTableData.length === 0 && (
          <ThemedView style={styles.emptyContainer}>
            <IconSymbol name="cube.box" size={64} color={colors.icon} />
            <ThemedText style={styles.emptyText}>{t('materials.noMaterials')}</ThemedText>
            <ThemedText style={styles.emptySubtext}>
              {t('materials.addMeasurements')}
            </ThemedText>
          </ThemedView>
        )}

        {!selectedOrder && selectedCustomerId && (
          <ThemedView style={styles.emptyContainer}>
            <IconSymbol name="doc.text" size={64} color={colors.icon} />
            <ThemedText style={styles.emptyText}>{t('materials.selectOrderFirst')}</ThemedText>
            <ThemedText style={styles.emptySubtext}>{t('materials.clickToSelect')}</ThemedText>
          </ThemedView>
        )}

        {!selectedCustomerId && (
          <ThemedView style={styles.emptyContainer}>
            <IconSymbol name="person.2" size={64} color={colors.icon} />
            <ThemedText style={styles.emptyText}>{t('materials.selectCustomerFirst')}</ThemedText>
            <ThemedText style={styles.emptySubtext}>
              {language === 'he' ? 'בחר לקוח ואז הזמנה להצגת הזמנת זכוכית או חומרים' : 'Select a customer then an order to view glass or materials order'}
            </ThemedText>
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
            <ThemedText style={sm.emptyPickerSubtext}>{t('orders.addCustomersFirst')}</ThemedText>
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
            <ThemedText style={sm.emptyPickerSubtext}>
              {language === 'he' ? 'בחר לקוח למעלה ואז בחר הזמנה' : 'Select a customer above, then select an order'}
            </ThemedText>
          </ThemedView>
        ) : filteredOrdersForPicker.length === 0 ? (
          <ThemedView style={sm.emptyPickerContainer}>
            <ThemedText style={sm.emptyPickerText}>{t('orders.noOrders')}</ThemedText>
            <ThemedText style={sm.emptyPickerSubtext}>{t('orders.addFirst')}</ThemedText>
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
                      {customer?.name || (language === 'he' ? 'ללא לקוח' : '—')} · {order.date}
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 52,
    paddingBottom: 10,
  },
  title: {
    marginBottom: 0,
  },
  profileCatalogLink: {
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
  profileCatalogLinkText: {
    fontSize: 15,
    fontWeight: '500',
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 8,
    paddingHorizontal: 12,
    minHeight: 44,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 0,
    textAlign: 'right',
  },
  clearButton: {
    padding: 4,
    marginLeft: 4,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    gap: 12,
    paddingBottom: 28,
  },
  orderSelector: {
    gap: 6,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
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
  orderButtonText: {
    fontSize: 15,
    fontWeight: '400',
  },
  orderInfo: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 8,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '600',
    opacity: 0.7,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '500',
  },
  materialsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  printButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  printButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  materialsTable: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
    marginTop: 12,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f5f5f5',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 2,
  },
  tableHeaderText: {
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  tableCell: {
    fontSize: 14,
    textAlign: 'center',
  },
  tableFooter: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  tableFooterText: {
    fontSize: 16,
    textAlign: 'center',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 16,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    marginTop: 8,
    opacity: 0.7,
    textAlign: 'center',
  },
  viewModeSelector: {
    marginTop: 16,
    gap: 12,
  },
  viewModeButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  viewModeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
  },
  viewModeButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  materialsVerticalList: {
    flexDirection: 'column',
    gap: 16,
    marginTop: 12,
  },
  materialCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    paddingVertical: 14,
  },
  materialCardLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  materialCardValue: {
    fontSize: 16,
  },
  materialCardShapeSlot: {
    width: '100%',
    minHeight: 80,
    maxHeight: 140,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  materialCardImage: {
    width: '100%',
    height: 120,
  },
  materialCardPlaceholder: {
    fontSize: 14,
  },
  materialCardTotal: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
    marginTop: 8,
  },
});
