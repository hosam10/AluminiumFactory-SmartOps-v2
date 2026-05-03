import React, { useCallback, useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
  Switch,
  Platform,
  Dimensions,
  Pressable,
  TextInput,
  KeyboardAvoidingView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SheetModal } from '@/components/sheet-modal';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors, Spacing, Radius } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { adminAPI } from '@/utils/api';
import { useAuth } from '@/contexts/auth-context';
import { storage } from '@/utils/storage';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const isMobile = SCREEN_WIDTH < 768;

export interface AdminUser {
  id: number;
  full_name: string;
  factory_name: string;
  email: string;
  role: string;
  is_active: boolean;
  created_at: string;
}

export default function AdminDashboardScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const router = useRouter();
  const { logout, user: currentUser } = useAuth();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const usersWithoutMe = users.filter(
    (u) => (u.email || '').toLowerCase() !== (currentUser?.email || '').toLowerCase()
  );
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [updatingRoleId, setUpdatingRoleId] = useState<number | null>(null);
  const [editingRoleUser, setEditingRoleUser] = useState<AdminUser | null>(null);
  const [showAddStaff, setShowAddStaff] = useState(false);
  const [addStaffLoading, setAddStaffLoading] = useState(false);
  const [addStaffError, setAddStaffError] = useState<string | null>(null);
  const [addStaffForm, setAddStaffForm] = useState({ name: '', email: '', password: '', factoryName: '' });

  const ROLE_OPTIONS: { value: string; label: string }[] = [
    { value: 'Admin', label: 'Admin' },
    { value: 'Staff', label: 'Staff' },
  ];

  const loadUsers = useCallback(async () => {
    try {
      const res = await adminAPI.getUsers();
      if (res?.success && res?.data?.users) {
        setUsers(res.data.users);
      }
    } catch (e: any) {
      if (e?.message?.includes('403') || e?.message?.includes('Admin')) {
        await storage.removeItem('token');
        await storage.removeItem('user');
        router.replace('/admin');
        return;
      }
      Alert.alert('שגיאה', e?.message || 'טעינת המשתמשים נכשלה');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [router]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleToggleActive = async (user: AdminUser) => {
    const next = !user.is_active;
    setUpdatingId(user.id);
    try {
      await adminAPI.setUserActive(user.id, next);
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, is_active: next } : u))
      );
    } catch (e: any) {
      Alert.alert('שגיאה', e?.message || 'עדכון נכשל');
    } finally {
      setUpdatingId(null);
    }
  };

  const openRoleModal = (user: AdminUser) => setEditingRoleUser(user);
  const closeRoleModal = () => setEditingRoleUser(null);

  const applyRole = async (user: AdminUser, roleValue: string) => {
    if ((user.role || '').toString().trim() === roleValue) {
      closeRoleModal();
      return;
    }
    setUpdatingRoleId(user.id);
    try {
      await adminAPI.setUserRole(user.id, roleValue);
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, role: roleValue } : u))
      );
      closeRoleModal();
    } catch (e: any) {
      Alert.alert('שגיאה', e?.message || 'עדכון תפקיד נכשל');
    } finally {
      setUpdatingRoleId(null);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/admin');
  };

  const openAddStaff = () => {
    setAddStaffForm({ name: '', email: '', password: '', factoryName: '' });
    setAddStaffError(null);
    setShowAddStaff(true);
  };
  const closeAddStaff = () => {
    setShowAddStaff(false);
    setAddStaffError(null);
  };

  const handleAddStaff = async () => {
    const { name, email, password, factoryName } = addStaffForm;
    setAddStaffError(null);
    if (!name.trim() || !email.trim() || !password.trim()) {
      setAddStaffError('יש למלא שם, אימייל וסיסמה');
      return;
    }
    if (password.length < 6) {
      setAddStaffError('הסיסמה חייבת להכיל לפחות 6 תווים');
      return;
    }
    setAddStaffLoading(true);
    try {
      const res = await adminAPI.createUser({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        factoryName: factoryName.trim() || undefined,
        role: 'Staff',
      });
      if (!res?.success) {
        setAddStaffError(res?.message || 'יצירת המשתמש נכשלה');
        return;
      }
      await loadUsers();
      closeAddStaff();
    } catch (e: any) {
      const msg = e?.message || 'יצירת המשתמש נכשלה';
      setAddStaffError(msg);
    } finally {
      setAddStaffLoading(false);
    }
  };

  const borderColor = (colors as { border?: string }).border ?? colors.icon + '40';
  const elevatedBg = (colors as { backgroundElevated?: string }).backgroundElevated ?? colors.background;

  if (loading && users.length === 0) {
    return (
      <ThemedView style={styles.container}>
        <View style={[styles.nav, { borderBottomColor: borderColor }]}>
          <ThemedText type="subtitle" style={{ color: colors.text }}>ניהול משתמשים</ThemedText>
        </View>
        <View style={styles.centered}>
          <IconSymbol name="arrow.clockwise" size={48} color={colors.icon} />
          <ThemedText style={[styles.loadingText, { color: colors.textSecondary }]}>טוען...</ThemedText>
        </View>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      {/* NAV */}
      <View style={[styles.nav, { borderBottomColor: borderColor, backgroundColor: elevatedBg }]}>
        <View style={styles.navLeft}>
          <TouchableOpacity onPress={() => router.back()} style={styles.navIconBtn} hitSlop={12}>
            <IconSymbol name="chevron.right" size={28} color={colors.text} />
          </TouchableOpacity>
          <IconSymbol name="person.3.fill" size={28} color={colors.tint} style={{ marginRight: 10 }} />
          <ThemedText type="subtitle" style={{ color: colors.text }}>ניהול משתמשים</ThemedText>
        </View>
        <View style={styles.navRight}>
          <TouchableOpacity
            onPress={openAddStaff}
            style={[styles.addStaffBtn, { backgroundColor: colors.tint + '22', borderColor: colors.tint + '60' }]}
          >
            <IconSymbol name="person.badge.plus" size={20} color={colors.tint} />
            <ThemedText style={[styles.addStaffBtnText, { color: colors.tint }]}>הוסף Staff</ThemedText>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleLogout}
            style={[styles.logoutBtn, { backgroundColor: colors.error + '22', borderColor: colors.error + '60' }]}
          >
            <IconSymbol name="rectangle.portrait.and.arrow.right" size={22} color={colors.error} />
            <ThemedText style={[styles.logoutBtnText, { color: colors.error }]}>יציאה</ThemedText>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadUsers(); }} colors={[colors.tint]} />
        }
      >
        {isMobile ? (
          /* Mobile: cards */
          usersWithoutMe.map((u) => (
            <View
              key={u.id}
              style={[styles.card, { backgroundColor: elevatedBg, borderColor }]}
            >
              <View style={styles.cardRow}>
                <ThemedText style={[styles.cardLabel, { color: colors.textSecondary }]}>שם</ThemedText>
                <ThemedText style={[styles.cardValue, { color: colors.text }]}>{u.full_name}</ThemedText>
              </View>
              <View style={styles.cardRow}>
                <ThemedText style={[styles.cardLabel, { color: colors.textSecondary }]}>אימייל</ThemedText>
                <ThemedText style={[styles.cardValue, { color: colors.text }]}>{u.email}</ThemedText>
              </View>
              {u.factory_name ? (
                <View style={styles.cardRow}>
                  <ThemedText style={[styles.cardLabel, { color: colors.textSecondary }]}>מפעל</ThemedText>
                  <ThemedText style={[styles.cardValue, { color: colors.text }]}>{u.factory_name}</ThemedText>
                </View>
              ) : null}
              <TouchableOpacity
                style={[styles.cardRow, { marginTop: 4 }]}
                onPress={() => openRoleModal(u)}
                disabled={updatingRoleId === u.id}
                activeOpacity={0.7}
              >
                <ThemedText style={[styles.cardLabel, { color: colors.textSecondary }]}>תפקיד</ThemedText>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <ThemedText style={[styles.cardValue, { color: colors.text }]}>
                    {String(u.role || '').toLowerCase() === 'admin' ? 'Admin' : (u.role || '–')}
                  </ThemedText>
                  <IconSymbol name="chevron.down" size={18} color={colors.icon} />
                </View>
              </TouchableOpacity>
              <Pressable
                style={[styles.cardRow, styles.cardRowActive]}
                onPress={() => !(updatingId === u.id) && handleToggleActive(u)}
                disabled={updatingId === u.id}
              >
                <ThemedText style={[styles.cardLabel, { color: colors.textSecondary }]}>גישה למערכת</ThemedText>
                <View pointerEvents="none">
                  <Switch
                    value={!!u.is_active}
                    onValueChange={() => handleToggleActive(u)}
                    disabled={updatingId === u.id}
                    trackColor={{ false: colors.icon + '50', true: colors.tint + '99' }}
                    thumbColor={!!u.is_active ? colors.tint : colors.icon}
                  />
                </View>
                <ThemedText style={[styles.activeBadge, { color: !!u.is_active ? colors.success : colors.error }]}>
                  {!!u.is_active ? 'פעיל' : 'מבוטל'}
                </ThemedText>
              </Pressable>
            </View>
          ))
        ) : (
          /* Desktop: table */
          <View style={[styles.tableWrap, { backgroundColor: elevatedBg, borderColor }]}>
            <View style={[styles.tableRow, styles.tableHeader, { borderBottomColor: borderColor }]}>
              <ThemedText style={[styles.tableCell, styles.tableHeaderText, { color: colors.textSecondary }]}>#</ThemedText>
              <ThemedText style={[styles.tableCell, styles.tableHeaderText, { color: colors.textSecondary }]}>שם</ThemedText>
              <ThemedText style={[styles.tableCell, styles.tableHeaderText, { color: colors.textSecondary }]}>אימייל</ThemedText>
              <ThemedText style={[styles.tableCell, styles.tableHeaderText, { color: colors.textSecondary }]}>מפעל</ThemedText>
              <ThemedText style={[styles.tableCell, styles.tableHeaderText, { color: colors.textSecondary }]}>תפקיד</ThemedText>
              <ThemedText style={[styles.tableCell, styles.tableHeaderText, { color: colors.textSecondary }]}>גישה (פעיל/מבוטל)</ThemedText>
            </View>
            {usersWithoutMe.map((u) => (
              <View
                key={u.id}
                style={[styles.tableRow, { borderBottomColor: borderColor }]}
              >
                <ThemedText style={[styles.tableCell, { color: colors.text }]}>{u.id}</ThemedText>
                <ThemedText style={[styles.tableCell, { color: colors.text }]} numberOfLines={1}>{u.full_name}</ThemedText>
                <ThemedText style={[styles.tableCell, { color: colors.text }]} numberOfLines={1}>{u.email}</ThemedText>
                <ThemedText style={[styles.tableCell, { color: colors.text }]} numberOfLines={1}>{u.factory_name || '–'}</ThemedText>
                <TouchableOpacity
                  style={[styles.tableCell, styles.roleCell, { borderColor: colors.tint + '50' }]}
onPress={() => openRoleModal(u)}
                disabled={updatingRoleId === u.id}
                activeOpacity={0.7}
              >
                <ThemedText style={{ color: colors.text, fontSize: 15 }}>
                  {String(u.role || '').toLowerCase() === 'admin' ? 'Admin' : (u.role || '–')}
                </ThemedText>
                  <IconSymbol name="chevron.down" size={16} color={colors.icon} style={{ marginRight: 4 }} />
                </TouchableOpacity>
                <Pressable
                  style={[styles.tableCell, styles.cellActive]}
                  onPress={() => !(updatingId === u.id) && handleToggleActive(u)}
                  disabled={updatingId === u.id}
                >
                  <View pointerEvents="none">
                    <Switch
                      value={!!u.is_active}
                      onValueChange={() => handleToggleActive(u)}
                      disabled={updatingId === u.id}
                      trackColor={{ false: colors.icon + '50', true: colors.tint + '99' }}
                      thumbColor={!!u.is_active ? colors.tint : colors.icon}
                    />
                  </View>
                  <ThemedText style={[styles.activeNum, { color: !!u.is_active ? colors.success : colors.error }]}>
                    {!!u.is_active ? 'פעיל' : 'מבוטל'}
                  </ThemedText>
                </Pressable>
              </View>
            ))}
          </View>
        )}

        {usersWithoutMe.length === 0 && (
          <View style={styles.centered}>
            <IconSymbol name="person.2" size={64} color={colors.icon} />
            <ThemedText style={[styles.emptyText, { color: colors.textSecondary }]}>אין משתמשים נוספים</ThemedText>
          </View>
        )}
      </ScrollView>

      <SheetModal
        visible={!!editingRoleUser}
        onClose={closeRoleModal}
        title="שינוי תפקיד"
        size="compact"
      >
        <ThemedText style={[styles.modalHint, { color: colors.textSecondary }]}>
          Admin = גישה לניהול • Staff = צוות
        </ThemedText>
        {editingRoleUser ? (
          <>
            <ThemedText style={[styles.modalSubtitle, { color: colors.textSecondary }]}>
              {editingRoleUser.full_name}
            </ThemedText>
            <View style={styles.modalButtons}>
              {ROLE_OPTIONS.map((opt) => (
                <Pressable
                  key={opt.value}
                  style={({ pressed }) => [
                    styles.modalBtn,
                    { backgroundColor: colors.tint + (pressed ? 'cc' : '22'), borderColor: colors.tint },
                  ]}
                  onPress={() => editingRoleUser && applyRole(editingRoleUser, opt.value)}
                >
                  <ThemedText style={[styles.modalBtnText, { color: colors.tint }]}>{opt.label}</ThemedText>
                </Pressable>
              ))}
              <Pressable
                style={({ pressed }) => [
                  styles.modalBtn,
                  styles.modalBtnCancel,
                  { backgroundColor: (colors as { border?: string }).border ? (colors as { border?: string }).border + (pressed ? '99' : '44') : colors.icon + (pressed ? '44' : '22') },
                ]}
                onPress={closeRoleModal}
              >
                <ThemedText style={[styles.modalBtnText, { color: colors.textSecondary }]}>ביטול</ThemedText>
              </Pressable>
            </View>
          </>
        ) : null}
      </SheetModal>

      <SheetModal visible={showAddStaff} onClose={closeAddStaff} title="הוספת משתמש Staff" size="large">
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.addStaffKav}>
          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <TextInput
              style={[styles.input, { color: colors.text, borderColor: (colors as { border?: string }).border ?? colors.icon + '50' }]}
              placeholder="שם מלא"
              placeholderTextColor={colors.icon}
              value={addStaffForm.name}
              onChangeText={(t) => { setAddStaffForm((f) => ({ ...f, name: t })); setAddStaffError(null); }}
              autoCapitalize="words"
            />
            <TextInput
              style={[styles.input, { color: colors.text, borderColor: (colors as { border?: string }).border ?? colors.icon + '50' }]}
              placeholder="אימייל"
              placeholderTextColor={colors.icon}
              value={addStaffForm.email}
              onChangeText={(t) => { setAddStaffForm((f) => ({ ...f, email: t })); setAddStaffError(null); }}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <TextInput
              style={[styles.input, { color: colors.text, borderColor: (colors as { border?: string }).border ?? colors.icon + '50' }]}
              placeholder="סיסמה (לפחות 6 תווים)"
              placeholderTextColor={colors.icon}
              value={addStaffForm.password}
              onChangeText={(t) => { setAddStaffForm((f) => ({ ...f, password: t })); setAddStaffError(null); }}
              secureTextEntry
              autoCapitalize="none"
            />
            <TextInput
              style={[styles.input, { color: colors.text, borderColor: (colors as { border?: string }).border ?? colors.icon + '50' }]}
              placeholder="מפעל (אופציונלי)"
              placeholderTextColor={colors.icon}
              value={addStaffForm.factoryName}
              onChangeText={(t) => { setAddStaffForm((f) => ({ ...f, factoryName: t })); setAddStaffError(null); }}
              autoCapitalize="words"
            />
            {addStaffError ? (
              <View style={[styles.errorBox, { backgroundColor: colors.error + '18', borderColor: colors.error + '50', marginBottom: Spacing.base }]}>
                <IconSymbol name="exclamationmark.triangle.fill" size={20} color={colors.error} />
                <ThemedText style={[styles.errorText, { color: colors.error }]}>{addStaffError}</ThemedText>
              </View>
            ) : null}
            <View style={styles.modalButtons}>
              <Pressable
                style={[styles.modalBtn, { backgroundColor: colors.tint + '22', borderColor: colors.tint }]}
                onPress={handleAddStaff}
                disabled={addStaffLoading}
              >
                <ThemedText style={[styles.modalBtnText, { color: colors.tint }]}>
                  {addStaffLoading ? 'שומר...' : 'הוסף'}
                </ThemedText>
              </Pressable>
              <Pressable
                style={[styles.modalBtn, styles.modalBtnCancel]}
                onPress={closeAddStaff}
                disabled={addStaffLoading}
              >
                <ThemedText style={[styles.modalBtnText, { color: colors.textSecondary }]}>ביטול</ThemedText>
              </Pressable>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SheetModal>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.base,
    borderBottomWidth: 1,
    ...Platform.select({ ios: { paddingTop: 50 }, default: {} }),
  },
  navLeft: { flexDirection: 'row', alignItems: 'center' },
  navRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  navIconBtn: { padding: Spacing.xs, marginRight: 4, ...(Platform.OS === 'web' ? { cursor: 'pointer' as const } : {}) },
  addStaffBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: Radius.md,
    borderWidth: 1,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' as const } : {}),
  },
  addStaffBtnText: { fontSize: 15, fontWeight: '600' },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: Radius.md,
    borderWidth: 1,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' as const } : {}),
  },
  logoutBtnText: { fontSize: 16, fontWeight: '600' },
  scroll: { flex: 1 },
  scrollContent: { padding: Spacing.lg, paddingBottom: 40 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 48 },
  loadingText: { marginTop: 12, fontSize: 18 },
  emptyText: { marginTop: 12, fontSize: 20 },
  card: {
    borderWidth: 1,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.base,
  },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  cardRowActive: { marginTop: 8, marginBottom: 0, paddingTop: 8, borderTopWidth: 1, borderTopColor: 'rgba(0,0,0,0.06)' },
  cardLabel: { fontSize: 14 },
  cardValue: { fontSize: 16, fontWeight: '600', flex: 1, marginLeft: 8, textAlign: 'left' },
  activeBadge: { fontSize: 18, fontWeight: '700', marginRight: 8 },
  tableWrap: {
    borderWidth: 1,
    borderRadius: Radius.lg,
    overflow: 'hidden',
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  tableHeader: { paddingVertical: 12 },
  tableHeaderText: { fontWeight: '700', fontSize: 14 },
  tableCell: {
    flex: 1,
    minWidth: 80,
    fontSize: 15,
  },
  roleCell: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: Radius.sm,
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  cellActive: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  activeNum: { fontSize: 18, fontWeight: '700', minWidth: 20 },
  modalHint: { textAlign: 'center', fontSize: 12, marginBottom: Spacing.sm, opacity: 0.9 },
  modalSubtitle: { textAlign: 'center', fontSize: 16, marginBottom: Spacing.lg },
  addStaffKav: { flexGrow: 0 },
  input: {
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: Spacing.base,
  },
  modalButtons: { gap: 10 },
  modalBtn: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
    ...(Platform.OS === 'web' ? { cursor: 'pointer' as const } : {}),
  },
  modalBtnText: { fontSize: 18, fontWeight: '600' },
  modalBtnCancel: { borderWidth: 0 },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: Spacing.sm,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  errorText: { flex: 1, fontSize: 15 },
});
