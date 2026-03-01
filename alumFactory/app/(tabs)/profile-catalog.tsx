/**
 * קטלוג פרופילים – העלאת תמונות חתך לפי מספר פרופיל
 * Profile catalog: upload cross-section image per profile number
 */

import { useRouter } from 'expo-router';
import React, { useMemo, useRef } from 'react';
import {
  Alert,
  Dimensions,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { DashboardToolbar } from '@/components/dashboard-toolbar';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { DEFAULT_PROFILE_NUMBERS } from '@/constants/formula-labels';
import { getProfileNumbersBySeries, PROFILE_SERIES_OPTIONS, useProfileCatalog, type ProfileSeries } from '@/1700/profile-catalog';
import { Colors, Spacing, Radius } from '@/constants/theme';
import { useLanguage } from '@/contexts/language-context';
import { useColorScheme } from '@/hooks/use-color-scheme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const isMobile = SCREEN_WIDTH < 768;

export default function ProfileCatalogScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { language } = useLanguage();
  const { catalog, getProfile, setProfile, removeProfile } = useProfileCatalog();
  const [selectedSeries, setSelectedSeries] = React.useState<ProfileSeries>('1700');

  const profileNumbers = useMemo(
    () =>
      getProfileNumbersBySeries(
        selectedSeries,
        selectedSeries === '1700' ? Object.values(DEFAULT_PROFILE_NUMBERS) : undefined
      ),
    [selectedSeries]
  );

  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const handleFileSelect = (profileNumber: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target?.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setProfile(profileNumber, { imageBase64: dataUrl }).catch(() => {
        Alert.alert(
          language === 'he' ? 'שגיאה' : 'Error',
          language === 'he' ? 'שמירת התמונה נכשלה' : 'Failed to save image'
        );
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const triggerFileInput = (profileNumber: string) => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      let input = fileInputRefs.current[profileNumber];
      if (!input) {
        input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.style.display = 'none';
        document.body.appendChild(input);
        fileInputRefs.current[profileNumber] = input;
        input.addEventListener('change', (ev) => handleFileSelect(profileNumber, ev as unknown as React.ChangeEvent<HTMLInputElement>));
      }
      input.click();
    } else {
      Alert.alert(
        language === 'he' ? 'העלאת תמונה' : 'Upload image',
        language === 'he' ? 'במכשיר זה השתמש במסך המוצרים או ייבא נתונים מהמחשב.' : 'On this device use the products screen or import data from computer.'
      );
    }
  };

  const handleRemove = async (profileNumber: string) => {
    await setProfile(profileNumber, { imageBase64: undefined });
  };

  const updateWeightOrPerimeter = (profileNumber: string, field: 'weightGramsPerMeter' | 'perimeterMm', value: string) => {
    const num = value === '' ? undefined : parseFloat(value);
    if (field === 'weightGramsPerMeter') setProfile(profileNumber, { weightGramsPerMeter: num });
    else setProfile(profileNumber, { perimeterMm: num });
  };

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.headerWrap, { borderBottomColor: colors.border || colors.icon + '30' }]}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <IconSymbol name="chevron.right" size={24} color={colors.tint} />
            <ThemedText style={[styles.backLabel, { color: colors.tint }]}>
              {language === 'he' ? 'חזרה' : 'Back'}
            </ThemedText>
          </TouchableOpacity>
          <ThemedText type="title" style={[styles.title, { color: colors.text }]}>
            {language === 'he' ? 'קטלוג פרופילים – תמונות חתך' : 'Profile catalog – cross-section images'}
          </ThemedText>
        </View>
        <ThemedText style={[styles.subtitle, { color: colors.textSecondary || colors.icon }]}>
          {language === 'he' ? 'העלה תמונת חתך לכל מספר פרופיל. התמונות נשמרות במכשיר.' : 'Upload a cross-section image for each profile number. Images are stored locally.'}
        </ThemedText>
      </View>

      <DashboardToolbar />

      <View style={[styles.filterRow, { borderBottomColor: colors.border || colors.icon + '30' }]}>
        {PROFILE_SERIES_OPTIONS.map((opt) => (
          <TouchableOpacity
            key={opt.value}
            style={[
              styles.filterBtn,
              {
                backgroundColor: selectedSeries === opt.value ? (colors.tint || '#2563eb') : (colors.backgroundElevated || colors.background),
                borderColor: selectedSeries === opt.value ? (colors.tint || '#2563eb') : (colors.border || colors.icon + '40'),
              },
            ]}
            onPress={() => setSelectedSeries(opt.value)}
          >
            <ThemedText style={[styles.filterBtnText, { color: selectedSeries === opt.value ? '#fff' : colors.text }]}>
              {opt.label}
            </ThemedText>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <View style={styles.grid}>
          {profileNumbers.map((num) => {
            const item = getProfile(num);
            const hasImage = !!item?.imageBase64;
            return (
              <View key={num} style={[styles.card, { backgroundColor: colors.backgroundElevated || colors.background, borderColor: colors.border || colors.icon + '30' }]}>
                <ThemedText style={[styles.profileNum, { color: colors.text }]}>{num}</ThemedText>
                <View style={styles.imageSlot}>
                  {hasImage ? (
                    <>
                      <Image source={{ uri: item!.imageBase64! }} style={styles.thumb} resizeMode="contain" />
                      <TouchableOpacity style={[styles.removeBtn, { backgroundColor: colors.error || '#dc2626' }]} onPress={() => handleRemove(num)}>
                        <IconSymbol name="xmark" size={16} color="#fff" />
                      </TouchableOpacity>
                    </>
                  ) : (
                    <TouchableOpacity
                      style={[styles.uploadArea, { borderColor: colors.tint + '60', backgroundColor: colors.tint + '12' }]}
                      onPress={() => triggerFileInput(num)}
                    >
                      <IconSymbol name="photo.badge.plus" size={36} color={colors.tint} />
                      <ThemedText style={[styles.uploadText, { color: colors.tint }]}>
                        {language === 'he' ? 'העלה תמונה' : 'Upload'}
                      </ThemedText>
                    </TouchableOpacity>
                  )}
                </View>
                {hasImage && (
                  <TouchableOpacity
                    style={[styles.deleteImageButton, { backgroundColor: colors.error || '#dc2626' }]}
                    onPress={() => handleRemove(num)}
                  >
                    <IconSymbol name="trash" size={18} color="#fff" />
                    <ThemedText style={styles.deleteImageButtonText}>
                      {language === 'he' ? 'מחק תמונה' : 'Delete image'}
                    </ThemedText>
                  </TouchableOpacity>
                )}
                <View style={styles.fields}>
                  <View style={styles.fieldRow}>
                    <ThemedText style={[styles.fieldLabel, { color: colors.textSecondary || colors.icon }]}>
                      {language === 'he' ? 'משקל גרם/מ' : 'g/m'}
                    </ThemedText>
                    <TextInput
                      style={[styles.input, { color: colors.text, borderColor: colors.border || colors.icon + '40' }]}
                      placeholder="—"
                      placeholderTextColor={colors.icon}
                      keyboardType="numeric"
                      value={item?.weightGramsPerMeter != null ? String(item.weightGramsPerMeter) : ''}
                      onChangeText={(v) => updateWeightOrPerimeter(num, 'weightGramsPerMeter', v)}
                    />
                  </View>
                  <View style={styles.fieldRow}>
                    <ThemedText style={[styles.fieldLabel, { color: colors.textSecondary || colors.icon }]}>
                      {language === 'he' ? 'היקף מ"מ' : 'perim mm'}
                    </ThemedText>
                    <TextInput
                      style={[styles.input, { color: colors.text, borderColor: colors.border || colors.icon + '40' }]}
                      placeholder="—"
                      placeholderTextColor={colors.icon}
                      keyboardType="numeric"
                      value={item?.perimeterMm != null ? String(item.perimeterMm) : ''}
                      onChangeText={(v) => updateWeightOrPerimeter(num, 'perimeterMm', v)}
                    />
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerWrap: {
    paddingTop: 56,
    paddingBottom: Spacing.lg,
    paddingHorizontal: Spacing.xl,
    borderBottomWidth: 1,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, marginBottom: Spacing.sm },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  backLabel: { fontSize: 18, fontWeight: '600' },
  title: { fontSize: 24, flex: 1 },
  subtitle: { fontSize: 16, opacity: 0.9 },
  filterRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
  },
  filterBtn: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: Radius.md,
    borderWidth: 1.5,
  },
  filterBtnText: { fontSize: 18, fontWeight: '600' },
  scroll: { flex: 1 },
  scrollContent: { padding: Spacing.xl, paddingBottom: 80 },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.lg,
    justifyContent: 'flex-start',
  },
  card: {
    width: isMobile ? '100%' : 200,
    maxWidth: 220,
    padding: Spacing.base,
    borderRadius: Radius.lg,
    borderWidth: 1,
    alignItems: 'center',
  },
  profileNum: { fontSize: 20, fontWeight: '700', marginBottom: Spacing.sm },
  imageSlot: { width: '100%', aspectRatio: 1.2, marginBottom: Spacing.sm, position: 'relative' },
  thumb: { width: '100%', height: '100%', borderRadius: Radius.sm },
  removeBtn: { position: 'absolute', top: 4, right: 4, width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  deleteImageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    marginBottom: Spacing.sm,
    width: '100%',
  },
  deleteImageButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  uploadArea: {
    width: '100%',
    height: '100%',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadText: { fontSize: 14, fontWeight: '600', marginTop: 4 },
  fields: { width: '100%', gap: 6 },
  fieldRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  fieldLabel: { fontSize: 14 },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 16,
    minWidth: 70,
    textAlign: 'right',
  },
});
