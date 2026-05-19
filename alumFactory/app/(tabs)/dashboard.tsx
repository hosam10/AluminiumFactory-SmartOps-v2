import React from 'react';
import { Alert, Platform, StyleSheet, ScrollView, View, Pressable, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { LanguageSwitcher } from '@/components/language-switcher';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors, Spacing, Radius, Typography } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useData } from '@/contexts/data-context';
import { useAuth } from '@/contexts/auth-context';
import { useLanguage } from '@/contexts/language-context';
import { BrandCredit } from '@/components/brand-credit';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Customer, Order } from '@/contexts/data-context';

const NAV_ICON_SIZE = 24;
const RECENT_CUSTOMERS = 5;
const MID_ORDER_ROWS = 5;

/** מידות אחידות לכל המלבנים בדשבורד (כרטיסים, סרגל, KPI, חיפוש, פאנלים) */
const DASH = {
  contentMax: 1120,
  sideNav: 260,
  minWide: 820,
  radius: Radius.xl,
  radiusInner: Radius.md,
  pad: Spacing.lg,
  padMd: Spacing.md,
  padSm: Spacing.sm,
  gap: Spacing.lg,
  gapSm: Spacing.md,
  /** אריחי סטטיסטיקה – גובה אחיד */
  statMinH: 100,
  statMinWPct: '22%' as const,
  searchMinH: 62,
  avatar: 48,
} as const;

/** במסך רחב: Recent orders ו־Recent customers חולקים שווה בשווה את הרוחב שנשאר אחרי ה־spacer */
const PANEL_WIDE_HALF = { flex: 1, minWidth: 0 } as const;

const ACTION_ROUTES = {
  products: '/(tabs)/products',
  orders: '/(tabs)/orders',
  customers: '/(tabs)/customers',
  measurements: '/(tabs)/measurements',
  materials: '/(tabs)/materials',
  cuttingPlan: '/(tabs)/cutting-plan',
} as const;

function nameInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  const w = name.trim();
  if (w.length >= 2) return w.slice(0, 2).toUpperCase();
  return w ? w[0].toUpperCase() : '?';
}

function parseOrderDate(d: string): number {
  const t = Date.parse(d);
  return Number.isNaN(t) ? 0 : t;
}

function materialsPathForOrder(order: Order): string {
  const q = new URLSearchParams({ orderId: order.id, customerId: order.customerId });
  return `/(tabs)/materials?${q.toString()}`;
}

export default function DashboardScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { customers, orders, measurements, products, getCustomerById } = useData();
  const { user, logout } = useAuth();
  const { t, language } = useLanguage();

  const userName = user?.name || user?.email?.split('@')[0] || (language === 'he' ? 'משתמש' : 'User');
  const factoryName = user?.factoryName?.trim();
  const borderColor = (colors as { border?: string }).border ?? colors.icon + '28';
  const borderLight = (colors as { borderLight?: string }).borderLight ?? borderColor;
  const elevatedBg = (colors as { backgroundElevated?: string }).backgroundElevated ?? colors.background;
  const isDark = colorScheme === 'dark';
  const isRtl = language === 'he';
  const isWide = windowWidth >= DASH.minWide;

  const [sessionTick, setSessionTick] = React.useState(0);
  React.useEffect(() => {
    const id = setInterval(() => setSessionTick((n) => n + 1), 30_000);
    return () => clearInterval(id);
  }, []);

  const sessionDateTime = React.useMemo(() => {
    void sessionTick;
    const d = new Date();
    const locale = language === 'he' ? 'he-IL' : 'en-US';
    return new Intl.DateTimeFormat(locale, {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(d);
  }, [language, sessionTick]);

  React.useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.documentElement.dir = language === 'he' ? 'rtl' : 'ltr';
      document.documentElement.lang = language;
    }
  }, [language]);

  const performLogout = React.useCallback(async () => {
    await logout();
    router.replace('/login' as any);
  }, [logout, router]);

  const handleLogoutPress = React.useCallback(() => {
    Alert.alert(t('dashboard.logoutConfirmTitle'), t('dashboard.logoutConfirmMessage'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('measurements.toolbar.logout'),
        style: 'destructive',
        onPress: () => {
          void performLogout();
        },
      },
    ]);
  }, [t, performLogout]);

  const brandTitle = React.useMemo(() => {
    const base = factoryName || 'HMCompany';
    if (language === 'he') {
      return base;
    }
    return base.endsWith('s') || base.endsWith('S') ? `${base}'` : `${base}'s`;
  }, [factoryName, language]);

  const actions = [
    { key: 'products' as const, icon: 'cube.box.fill' as const, label: t('dashboard.products') },
    { key: 'orders' as const, icon: 'doc.text.fill' as const, label: t('dashboard.orders') },
    { key: 'customers' as const, icon: 'person.2.fill' as const, label: t('dashboard.customers') },
    { key: 'measurements' as const, icon: 'ruler.fill' as const, label: t('dashboard.measurements') },
    { key: 'materials' as const, icon: 'cube.box' as const, label: t('nav.materials') },
    { key: 'cuttingPlan' as const, icon: 'scissors' as const, label: t('nav.cuttingPlan') },
  ];

  const statBoxes = [
    { label: t('dashboard.products'), value: products.length },
    { label: t('dashboard.orders'), value: orders.length },
    { label: t('dashboard.customers'), value: customers.length },
    { label: t('dashboard.measurements'), value: measurements.length },
  ];

  const recentCustomers = React.useMemo((): Customer[] => {
    return [...customers].reverse().slice(0, RECENT_CUSTOMERS);
  }, [customers]);

  /** מהחדש לישן */
  const midSortedOrders = React.useMemo((): Order[] => {
    return [...orders].sort((a, b) => parseOrderDate(b.date) - parseOrderDate(a.date)).slice(0, MID_ORDER_ROWS);
  }, [orders]);

  const textAlign = isRtl ? ('right' as const) : ('left' as const);
  const rowDir = isRtl ? ('row-reverse' as const) : ('row' as const);

  const cardShadow = Platform.select({
    ios: {
      shadowColor: '#0f172a',
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: isDark ? 0.28 : 0.07,
      shadowRadius: 10,
    },
    android: { elevation: 2 },
    default: {},
  });

  const kpiShadow = Platform.select({
    ios: {
      shadowColor: '#0f172a',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: isDark ? 0.22 : 0.06,
      shadowRadius: 6,
    },
    android: { elevation: 1 },
    default: {},
  });

  const ordersPanel = (
    <View
      style={[
        styles.panelCard,
        isWide && PANEL_WIDE_HALF,
        { borderColor, backgroundColor: elevatedBg, ...cardShadow },
      ]}
    >
      <View style={[styles.panelHead, { flexDirection: rowDir }]}>
        <ThemedText style={[styles.sectionTitle, { color: colors.text, fontFamily: Typography.fontSemiBold, textAlign }]}>
          {t('dashboard.recentOrders')}
        </ThemedText>
        <Pressable
          onPress={() => router.push('/(tabs)/orders' as any)}
          style={({ pressed }) => [
            styles.panelChip,
            {
              flexDirection: rowDir,
              borderColor: colors.tint + '55',
              backgroundColor: pressed ? colors.tint + '18' : colors.tint + '0C',
            },
          ]}
        >
          <IconSymbol name="doc.text.fill" size={18} color={colors.tint} />
          <ThemedText style={{ color: colors.tint, fontFamily: Typography.fontSemiBold, fontSize: 15 }}>
            {t('dashboard.openOrders')}
          </ThemedText>
        </Pressable>
      </View>
      {midSortedOrders.length === 0 ? (
        <ThemedText style={{ color: colors.textSecondary, textAlign, paddingVertical: Spacing.md }}>—</ThemedText>
      ) : (
        midSortedOrders.map((order) => {
          const cust = getCustomerById(order.customerId);
          return (
            <Pressable
              key={order.id}
              onPress={() => router.push('/(tabs)/orders' as any)}
              style={({ pressed }) => [
                styles.orderRow,
                { borderBottomColor: borderLight, backgroundColor: pressed ? colors.tint + '08' : 'transparent' },
              ]}
            >
              <View style={[styles.orderRowInner, { flexDirection: rowDir }]}>
                <View style={[styles.orderRowMain, isRtl ? { alignItems: 'flex-end' } : undefined]}>
                  <ThemedText
                    style={[styles.orderRowTitle, { color: colors.text, fontFamily: Typography.fontSemiBold, textAlign }]}
                    numberOfLines={1}
                  >
                    {order.orderName}
                  </ThemedText>
                  <ThemedText style={[styles.orderRowMeta, { color: colors.textSecondary, textAlign }]} numberOfLines={1}>
                    {[cust?.name, order.date].filter(Boolean).join(' · ')}
                  </ThemedText>
                </View>
                <ThemedText
                  style={[styles.orderRowStatus, { color: colors.tint, fontFamily: Typography.fontSemiBold, textAlign }]}
                  numberOfLines={2}
                >
                  {order.status}
                </ThemedText>
              </View>
            </Pressable>
          );
        })
      )}
    </View>
  );

  const materialsPanel = (
    <View
      style={[
        styles.panelCard,
        isWide && PANEL_WIDE_HALF,
        { borderColor, backgroundColor: elevatedBg, ...cardShadow },
      ]}
    >
      <View style={[styles.panelHead, { flexDirection: rowDir }]}>
        <ThemedText style={[styles.sectionTitle, { color: colors.text, fontFamily: Typography.fontSemiBold, textAlign }]}>
          {t('nav.materials')}
        </ThemedText>
        <Pressable
          onPress={() => router.push('/(tabs)/materials' as any)}
          style={({ pressed }) => [
            styles.panelChip,
            {
              flexDirection: rowDir,
              borderColor: colors.tint + '55',
              backgroundColor: pressed ? colors.tint + '18' : colors.tint + '0C',
            },
          ]}
        >
          <IconSymbol name="cube.box" size={18} color={colors.tint} />
          <ThemedText style={{ color: colors.tint, fontFamily: Typography.fontSemiBold, fontSize: 15 }}>
            {t('dashboard.openMaterials')}
          </ThemedText>
        </Pressable>
      </View>
      {midSortedOrders.length === 0 ? (
        <ThemedText style={{ color: colors.textSecondary, textAlign, paddingVertical: Spacing.md }}>—</ThemedText>
      ) : (
        midSortedOrders.map((order) => (
          <Pressable
            key={`mat-${order.id}`}
            onPress={() => router.push(materialsPathForOrder(order) as any)}
            style={({ pressed }) => [
              styles.orderRow,
              { borderBottomColor: borderLight, backgroundColor: pressed ? colors.tint + '08' : 'transparent' },
            ]}
          >
            <View style={[styles.orderRowInner, { flexDirection: rowDir }]}>
              <View style={[styles.orderRowMain, isRtl ? { alignItems: 'flex-end' } : undefined]}>
                <ThemedText
                  style={[styles.orderRowTitle, { color: colors.text, fontFamily: Typography.fontSemiBold, textAlign }]}
                  numberOfLines={1}
                >
                  {order.orderName}
                </ThemedText>
                <ThemedText style={[styles.orderRowMeta, { color: colors.textSecondary, textAlign }]} numberOfLines={1}>
                  {t('dashboard.materialsHint')}
                </ThemedText>
              </View>
              <IconSymbol name={isRtl ? 'chevron.left' : 'chevron.right'} size={20} color={colors.icon} style={styles.materialsRowChevron} />
            </View>
          </Pressable>
        ))
      )}
    </View>
  );

  const customersPanel = (
    <View
      style={[
        styles.panelCard,
        isWide && PANEL_WIDE_HALF,
        { borderColor, backgroundColor: elevatedBg, ...cardShadow },
      ]}
    >
      <View style={[styles.panelHead, { flexDirection: rowDir }]}>
        <ThemedText style={[styles.sectionTitle, { color: colors.text, fontFamily: Typography.fontSemiBold, textAlign }]}>
          {t('dashboard.recentCustomers')}
        </ThemedText>
        <Pressable
          onPress={() => router.push('/(tabs)/customers' as any)}
          style={({ pressed }) => [
            styles.panelChip,
            {
              flexDirection: rowDir,
              borderColor: colors.tint + '55',
              backgroundColor: pressed ? colors.tint + '18' : colors.tint + '0C',
            },
          ]}
        >
          <IconSymbol name="person.2.fill" size={18} color={colors.tint} />
          <ThemedText style={{ color: colors.tint, fontFamily: Typography.fontSemiBold, fontSize: 15 }}>
            {t('dashboard.openCustomers')}
          </ThemedText>
        </Pressable>
      </View>
      {recentCustomers.length === 0 ? (
        <ThemedText style={{ color: colors.textSecondary, textAlign, paddingVertical: Spacing.md }}>—</ThemedText>
      ) : (
        recentCustomers.map((c) => (
          <Pressable
            key={c.id}
            onPress={() => router.push('/(tabs)/customers' as any)}
            style={({ pressed }) => [
              styles.avatarRow,
              { backgroundColor: pressed ? colors.tint + '0A' : 'transparent' },
            ]}
          >
            <View style={[styles.avatarRowInner, { flexDirection: rowDir }]}>
              <View style={[styles.avatarCircle, { borderColor: colors.tint + '44', backgroundColor: colors.tint + '14' }]}>
                <ThemedText style={[styles.avatarCircleText, { color: colors.tint, fontFamily: Typography.fontBold }]}>
                  {nameInitials(c.name)}
                </ThemedText>
              </View>
              <View style={[styles.avatarRowText, isRtl ? { alignItems: 'flex-end' } : undefined]}>
                <ThemedText
                  style={[styles.avatarRowTitle, { color: colors.text, fontFamily: Typography.fontSemiBold, textAlign }]}
                  numberOfLines={2}
                >
                  {c.name}
                </ThemedText>
                {c.phone ? (
                  <ThemedText style={[styles.avatarRowSub, { color: colors.textSecondary, textAlign }]} numberOfLines={1}>
                    {c.phone}
                  </ThemedText>
                ) : null}
              </View>
            </View>
          </Pressable>
        ))
      )}
    </View>
  );

  const shellPadTop = Math.max(insets.top, Spacing.md);

  const hairline = StyleSheet.hairlineWidth;
  const sideNav = (
    <View
      style={[
        styles.sideNav,
        {
          width: isWide ? DASH.sideNav : '100%',
          borderColor,
          backgroundColor: elevatedBg,
          paddingTop: isWide ? shellPadTop + Spacing.md : Spacing.md,
          borderRightWidth: isWide && !isRtl ? hairline : 0,
          borderLeftWidth: isWide && isRtl ? hairline : 0,
          borderBottomWidth: !isWide ? hairline : 0,
          ...cardShadow,
        },
      ]}
    >
      <ThemedText
        type="defaultSemiBold"
        style={[styles.sideBrand, { color: colors.text, textAlign: isWide ? textAlign : 'center' }]}
        numberOfLines={2}
      >
        {brandTitle}
      </ThemedText>
      <ThemedText
        style={[
          styles.sideClock,
          { color: colors.textSecondary, textAlign: isWide ? textAlign : 'center', fontFamily: Typography.fontFamily },
        ]}
        numberOfLines={2}
      >
        {sessionDateTime}
      </ThemedText>

      <View style={[styles.sideNavItems, !isWide && styles.sideNavItemsRow]}>
        {actions.map(({ key, icon, label }) => (
          <Pressable
            key={key}
            onPress={() => router.push(ACTION_ROUTES[key] as any)}
            style={({ pressed }) => [
              styles.sideNavItem,
              !isWide && styles.sideNavItemCompact,
              {
                backgroundColor: pressed ? colors.tint + '12' : 'transparent',
                borderColor: pressed ? colors.tint + '44' : borderLight,
              },
            ]}
          >
            <View style={[styles.sideNavItemInner, { flexDirection: rowDir }]}>
              <IconSymbol name={icon} size={NAV_ICON_SIZE} color={colors.tint} />
              <ThemedText
                style={[
                  styles.sideNavLabel,
                  { color: colors.text, fontFamily: Typography.fontSemiBold, textAlign },
                ]}
                numberOfLines={2}
              >
                {label}
              </ThemedText>
            </View>
          </Pressable>
        ))}
      </View>

      <View style={[styles.sideNavFooter, { borderTopColor: borderLight }]}>
        <LanguageSwitcher />
        <Pressable
          onPress={handleLogoutPress}
          style={({ pressed }) => [
            styles.sideLogoutBtn,
            {
              flexDirection: rowDir,
              borderColor: ((colors as { error?: string }).error ?? '#DC2626') + '55',
              backgroundColor: pressed ? ((colors as { error?: string }).error ?? '#DC2626') + '14' : 'transparent',
            },
          ]}
        >
          <IconSymbol
            name="arrow.right.square"
            size={20}
            color={(colors as { error?: string }).error ?? '#DC2626'}
          />
          <ThemedText
            style={{
              color: (colors as { error?: string }).error ?? '#DC2626',
              fontFamily: Typography.fontSemiBold,
              fontSize: 15,
            }}
          >
            {t('measurements.toolbar.logout')}
          </ThemedText>
        </Pressable>
      </View>
    </View>
  );

  const mainInner = (
    <View style={[styles.mainInner, { maxWidth: DASH.contentMax }]}>
      <ThemedText type="defaultSemiBold" style={[styles.pageTitle, { color: colors.text, textAlign }]}>
        {t('dashboard.title')}
      </ThemedText>
      <ThemedText style={[styles.welcomeLine, { color: colors.textSecondary, textAlign, fontFamily: Typography.fontFamily }]}>
        {userName}
      </ThemedText>

      <View style={[styles.statsRow, { flexDirection: rowDir }]}>
        {statBoxes.map((s) => (
          <View
            key={s.label}
            style={[
              styles.statBox,
              {
                borderColor,
                backgroundColor: elevatedBg,
                ...kpiShadow,
              },
            ]}
          >
            <ThemedText style={[styles.statValue, { color: colors.text, fontFamily: Typography.fontBold }]}>
              {s.value}
            </ThemedText>
            <ThemedText
              style={[styles.statLabel, { color: colors.textSecondary, fontFamily: Typography.fontSemiBold, textAlign }]}
              numberOfLines={2}
            >
              {s.label}
            </ThemedText>
          </View>
        ))}
      </View>

      <Pressable
        onPress={() => router.push('/(tabs)/search' as any)}
        style={({ pressed }) => [
          styles.searchEntry,
          { flexDirection: rowDir },
          {
            borderColor,
            backgroundColor: pressed ? colors.tint + '08' : elevatedBg,
            ...cardShadow,
          },
        ]}
      >
        <IconSymbol name="magnifyingglass" size={24} color={colors.tint} />
        <View style={[styles.searchEntryText, isRtl ? { alignItems: 'flex-end' } : undefined]}>
          <ThemedText style={[styles.searchEntryTitle, { color: colors.text, fontFamily: Typography.fontSemiBold, textAlign }]}>
            {t('dashboard.search')}
          </ThemedText>
          <ThemedText style={[styles.searchEntryHint, { color: colors.textSecondary, textAlign }]}>
            {t('dashboard.searchHint')}
          </ThemedText>
        </View>
        <IconSymbol name={isRtl ? 'chevron.left' : 'chevron.right'} size={20} color={colors.icon} />
      </Pressable>

      <View
        style={[
          styles.midRow,
          { flexDirection: !isWide ? ('column' as const) : isRtl ? ('row-reverse' as const) : ('row' as const) },
        ]}
      >
        {isWide && isRtl ? customersPanel : null}
        {isWide && isRtl ? materialsPanel : null}
        {isWide && isRtl ? ordersPanel : null}
        {isWide && !isRtl ? ordersPanel : null}
        {isWide && !isRtl ? materialsPanel : null}
        {isWide && !isRtl ? customersPanel : null}
        {!isWide ? ordersPanel : null}
        {!isWide ? materialsPanel : null}
        {!isWide ? customersPanel : null}
      </View>

      <BrandCredit variant="compact" />
    </View>
  );

  const shellRowDir = isWide ? (isRtl ? ('row-reverse' as const) : ('row' as const)) : ('column' as const);

  return (
    <ThemedView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.shell, { paddingTop: isWide ? 0 : shellPadTop, flexDirection: shellRowDir }]}>
        {sideNav}
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {mainInner}
        </ScrollView>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  shell: { flex: 1, alignItems: 'stretch' },
  scrollView: { flex: 1 },
  scrollContent: {
    paddingHorizontal: DASH.pad,
    paddingBottom: DASH.pad + DASH.gapSm,
    paddingTop: DASH.padMd,
    alignItems: 'center',
  },
  sideNav: {
    paddingHorizontal: DASH.padMd,
    paddingBottom: DASH.pad,
  },
  sideBrand: {
    fontSize: 26,
    letterSpacing: -0.45,
    lineHeight: 32,
    marginBottom: Spacing.xs,
  },
  sideClock: {
    fontSize: 14,
    lineHeight: 19,
    marginBottom: Spacing.lg,
    opacity: 0.9,
  },
  sideNavItems: {
    flex: 1,
    gap: DASH.padSm,
    minHeight: 0,
  },
  sideNavItemsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: DASH.padSm,
  },
  sideNavItem: {
    borderRadius: DASH.radiusInner,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  sideNavItemCompact: {
    minWidth: '30%',
    maxWidth: '48%',
    flexGrow: 1,
  },
  sideNavItemInner: {
    alignItems: 'center',
    gap: DASH.padSm,
    paddingVertical: DASH.padSm,
    paddingHorizontal: DASH.padMd,
  },
  sideNavLabel: {
    fontSize: 16,
    lineHeight: 22,
    flex: 1,
    minWidth: 0,
  },
  sideNavFooter: {
    marginTop: DASH.gap,
    paddingTop: DASH.padMd,
    borderTopWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    gap: DASH.padMd,
    width: '100%',
  },
  sideLogoutBtn: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: DASH.padSm,
    paddingVertical: DASH.padMd,
    paddingHorizontal: DASH.padMd,
    borderRadius: DASH.radiusInner,
    borderWidth: StyleSheet.hairlineWidth,
  },
  mainInner: {
    width: '100%',
    gap: DASH.gap,
  },
  pageTitle: {
    fontSize: 28,
    letterSpacing: -0.55,
    lineHeight: 34,
  },
  welcomeLine: {
    fontSize: 16,
    lineHeight: 22,
    marginTop: -Spacing.sm,
  },
  statsRow: {
    flexWrap: 'wrap',
    gap: DASH.gapSm,
    width: '100%',
  },
  statBox: {
    minWidth: DASH.statMinWPct,
    minHeight: DASH.statMinH,
    flexGrow: 1,
    justifyContent: 'center',
    borderRadius: DASH.radius,
    borderWidth: StyleSheet.hairlineWidth,
    paddingVertical: DASH.padMd,
    paddingHorizontal: DASH.padSm,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 30,
    letterSpacing: -0.55,
    lineHeight: 36,
  },
  statLabel: {
    fontSize: 13,
    lineHeight: 17,
    marginTop: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  searchEntry: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: DASH.searchMinH,
    gap: DASH.padMd,
    paddingVertical: DASH.padMd,
    paddingHorizontal: DASH.pad,
    borderRadius: DASH.radius,
    borderWidth: StyleSheet.hairlineWidth,
  },
  searchEntryText: { flex: 1, minWidth: 0 },
  searchEntryTitle: { fontSize: 18, lineHeight: 24, marginBottom: 2 },
  searchEntryHint: { fontSize: 15, lineHeight: 20, opacity: 0.9 },
  midRow: {
    width: '100%',
    gap: DASH.gap,
    alignItems: 'stretch',
  },
  panelCard: {
    width: '100%',
    alignSelf: 'stretch',
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.md,
  },
  panelHead: {
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
    minHeight: 44,
  },
  sectionTitle: {
    fontSize: 17,
    lineHeight: 23,
    flexShrink: 1,
  },
  panelChip: {
    alignItems: 'center',
    gap: DASH.padSm,
    paddingVertical: DASH.padSm,
    paddingHorizontal: DASH.padMd,
    borderRadius: DASH.radiusInner,
    borderWidth: StyleSheet.hairlineWidth,
    minHeight: 40,
  },
  avatarRow: {
    borderRadius: DASH.radiusInner,
  },
  avatarRowInner: {
    alignItems: 'center',
    gap: DASH.padMd,
    paddingVertical: DASH.padSm,
    minHeight: DASH.avatar + DASH.padSm * 2,
  },
  avatarCircle: {
    width: DASH.avatar,
    height: DASH.avatar,
    borderRadius: DASH.avatar / 2,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarCircleText: {
    fontSize: 16,
  },
  avatarRowText: { flex: 1, minWidth: 0 },
  avatarRowTitle: { fontSize: 17, lineHeight: 23 },
  avatarRowSub: { fontSize: 14, lineHeight: 19, marginTop: 2, opacity: 0.85 },
  orderRow: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  orderRowInner: {
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: DASH.padSm,
    paddingVertical: DASH.padSm,
    minHeight: DASH.avatar,
  },
  orderRowMain: {
    flex: 1,
    minWidth: 0,
  },
  orderRowTitle: {
    fontSize: 16,
    lineHeight: 22,
  },
  orderRowMeta: {
    fontSize: 14,
    lineHeight: 19,
    marginTop: 2,
    opacity: 0.9,
  },
  orderRowStatus: {
    fontSize: 14,
    lineHeight: 19,
    maxWidth: 128,
    flexShrink: 0,
  },
  materialsRowChevron: {
    alignSelf: 'center',
    opacity: 0.42,
    flexShrink: 0,
  },
});
