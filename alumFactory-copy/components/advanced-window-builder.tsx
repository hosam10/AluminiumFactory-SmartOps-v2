import React, { useMemo, useState, useEffect } from 'react';
import {
  Dimensions,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { RAL_COLORS, type RALColor } from '@/constants/ral-colors';
import {
  WINGS_OPTIONS,
  FIXED_OPTIONS,
  type FixedSection,
  type PartPartitions,
} from '@/constants/window-types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const PREVIEW_MAX = Math.min(320, SCREEN_WIDTH - 48);
const FRAME_THICKNESS = 14;
const PARTITION_THICKNESS = 3;
const GLASS_COLOR = '#B8D4E8';

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function createEmptyPart(): PartPartitions {
  return { vertical: [], horizontal: [] };
}

export interface AdvancedWindowBuilderProps {
  /** סוג חלון נבחר – מגיע מהמודל (רשימה למעלה) */
  selectedWindowType?: string | null;
}

export function AdvancedWindowBuilder(props: AdvancedWindowBuilderProps) {
  const { selectedWindowType: selectedWindowTypeProp = null } = props;
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const selectedWindowType = selectedWindowTypeProp;

  const [wingsCount, setWingsCount] = useState<2 | 3 | 4 | null>(null);
  const [fixedSection, setFixedSection] = useState<FixedSection>('none');
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
  const [selectedColor, setSelectedColor] = useState<RALColor | null>(null);
  const [partPartitions, setPartPartitions] = useState<PartPartitions[]>([]);

  const numWidth = useMemo(() => (width ? parseFloat(width.replace(/,/g, '.')) : 0), [width]);
  const numHeight = useMemo(() => (height ? parseFloat(height.replace(/,/g, '.')) : 0), [height]);
  const aspectRatio = numHeight > 0 ? numWidth / numHeight : 1;
  const previewHeight = Math.min(PREVIEW_MAX / aspectRatio, 280);
  const frameHex = selectedColor?.hex ?? '#E8E4D9';

  const partCount = wingsCount ? wingsCount + (fixedSection !== 'none' ? 1 : 0) : 0;
  const partLabels = useMemo(() => {
    if (!wingsCount) return [];
    const labels: string[] = [];
    if (fixedSection === 'top') labels.push('קבוע עליון');
    for (let i = 0; i < wingsCount; i++) labels.push(`כנף ${i + 1}`);
    if (fixedSection === 'bottom') labels.push('קבוע תחתון');
    return labels;
  }, [wingsCount, fixedSection]);

  useEffect(() => {
    if (partCount <= 0) {
      setPartPartitions([]);
      return;
    }
    setPartPartitions((prev) => {
      const next = Array.from({ length: partCount }, (_, i) => prev[i] ?? createEmptyPart());
      return next.slice(0, partCount);
    });
  }, [partCount]);

  const updatePartPartitions = (partIndex: number, updater: (p: PartPartitions) => PartPartitions) => {
    setPartPartitions((prev) => {
      const next = [...prev];
      next[partIndex] = updater(next[partIndex] ?? createEmptyPart());
      return next;
    });
  };

  const addPartition = (
    partIndex: number,
    kind: 'vertical' | 'horizontal',
    value: number = 50
  ) => {
    updatePartPartitions(partIndex, (p) => {
      const arr = [...p[kind], value].sort((a, b) => a - b);
      return { ...p, [kind]: arr };
    });
  };
  const removePartition = (partIndex: number, kind: 'vertical' | 'horizontal', index: number) => {
    updatePartPartitions(partIndex, (p) => ({
      ...p,
      [kind]: p[kind].filter((_, i) => i !== index),
    }));
  };
  const setPartitionValue = (
    partIndex: number,
    kind: 'vertical' | 'horizontal',
    lineIndex: number,
    value: number
  ) => {
    const v = clamp(value, 2, 98);
    updatePartPartitions(partIndex, (p) => {
      const arr = [...p[kind]];
      arr[lineIndex] = v;
      arr.sort((a, b) => a - b);
      return { ...p, [kind]: arr };
    });
  };

  return (
    <View style={styles.wrapper}>
      {!selectedWindowType ? (
        <ThemedView style={[styles.section, { borderColor: colors.icon + '30' }]}>
          <ThemedText style={styles.hint}>בחר סוג חלון מהרשימה למעלה ↑</ThemedText>
        </ThemedView>
      ) : null}

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={true}
      >
      {/* שלב 2: מספר כנפיים – מוצג רק אחרי בחירת סוג */}
      {selectedWindowType && (
        <ThemedView style={[styles.section, { borderColor: colors.icon + '30' }]}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            2. כמה כנפיים? (2 / 3 / 4 כנפיים)
          </ThemedText>
          <View style={styles.optionsRow}>
            {WINGS_OPTIONS.map(({ value, label }) => {
              const isSelected = wingsCount === value;
              return (
                <TouchableOpacity
                  key={value}
                  onPress={() => {
                    setWingsCount(value);
                    setFixedSection('none');
                  }}
                  style={[
                    styles.optionChip,
                    {
                      borderColor: isSelected ? colors.tint : colors.icon + '40',
                      backgroundColor: isSelected ? colors.tint + '20' : 'transparent',
                    },
                  ]}
                >
                  <ThemedText
                    style={[styles.optionChipText, isSelected && { color: colors.tint, fontWeight: '600' }]}
                  >
                    {label}
                  </ThemedText>
                </TouchableOpacity>
              );
            })}
          </View>
        </ThemedView>
      )}

      {/* שלב 3: קבוע מלמעלה או מלמטה – מוצג רק אחרי בחירת כנפיים */}
      {wingsCount !== null && (
        <ThemedView style={[styles.section, { borderColor: colors.icon + '30' }]}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            3. האם יש קבוע? (מלמעלה / מלמטה / ללא)
          </ThemedText>
          <View style={styles.optionsRow}>
            {FIXED_OPTIONS.map(({ value, label }) => {
              const isSelected = fixedSection === value;
              return (
                <TouchableOpacity
                  key={value}
                  onPress={() => setFixedSection(value)}
                  style={[
                    styles.optionChip,
                    {
                      borderColor: isSelected ? colors.tint : colors.icon + '40',
                      backgroundColor: isSelected ? colors.tint + '20' : 'transparent',
                    },
                  ]}
                >
                  <ThemedText
                    style={[styles.optionChipText, isSelected && { color: colors.tint, fontWeight: '600' }]}
                  >
                    {label}
                  </ThemedText>
                </TouchableOpacity>
              );
            })}
          </View>
        </ThemedView>
      )}

      {/* שלב 4: מידות + צבע */}
      <ThemedView style={[styles.section, { borderColor: colors.icon + '30' }]}>
        <ThemedText type="subtitle" style={styles.sectionTitle}>
          מידות (ס״מ) וצבע מסגרת (RAL)
        </ThemedText>
        <View style={styles.row}>
          <View style={styles.inputWrap}>
            <ThemedText style={styles.label}>רוחב</ThemedText>
            <TextInput
              style={[styles.input, {
                color: colors.text,
                borderColor: colors.icon + '50',
                backgroundColor: colorScheme === 'dark' ? colors.background + 'cc' : '#f8f9fa',
              }]}
              placeholder="0"
              placeholderTextColor={colors.icon}
              value={width}
              onChangeText={setWidth}
              keyboardType="decimal-pad"
            />
          </View>
          <View style={styles.inputWrap}>
            <ThemedText style={styles.label}>גובה</ThemedText>
            <TextInput
              style={[styles.input, {
                color: colors.text,
                borderColor: colors.icon + '50',
                backgroundColor: colorScheme === 'dark' ? colors.background + 'cc' : '#f8f9fa',
              }]}
              placeholder="0"
              placeholderTextColor={colors.icon}
              value={height}
              onChangeText={setHeight}
              keyboardType="decimal-pad"
            />
          </View>
        </View>
        <View style={styles.colorGrid}>
          {RAL_COLORS.map((ral) => {
            const isSelected = selectedColor?.code === ral.code;
            return (
              <TouchableOpacity
                key={ral.code}
                onPress={() => setSelectedColor(ral)}
                style={[
                  styles.colorItem,
                  {
                    borderColor: isSelected ? colors.tint : colors.icon + '40',
                    borderWidth: isSelected ? 3 : 1,
                  },
                ]}
              >
                <View style={[styles.colorSwatch, { backgroundColor: ral.hex }]} />
                <ThemedText style={styles.colorName} numberOfLines={1}>
                  {ral.name}
                </ThemedText>
                <ThemedText style={styles.colorCode}>{ral.code}</ThemedText>
              </TouchableOpacity>
            );
          })}
        </View>
      </ThemedView>

      {/* שלב 5: מחיצות לכל חלק בנפרד */}
      {partCount > 0 && (
        <ThemedView style={[styles.section, { borderColor: colors.icon + '30' }]}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            4. מחיצות לכל חלק בנפרד (כל כנף וקבוע – אחוז 0–100)
          </ThemedText>
          {partLabels.map((label, partIndex) => (
            <View key={partIndex} style={styles.partBlock}>
              <ThemedText style={[styles.partLabel, { color: colors.tint, backgroundColor: colors.tint + '22' }]}>{label}</ThemedText>
              <View style={styles.partitionColumn}>
                <ThemedText style={styles.label}>מחיצות ברוחב</ThemedText>
                {(partPartitions[partIndex]?.vertical ?? []).map((p, i) => (
                  <View key={`v-${i}`} style={styles.partitionRow}>
                    <TextInput
                      style={[styles.partitionInput, {
                        color: colors.text,
                        borderColor: colors.icon + '50',
                        backgroundColor: colorScheme === 'dark' ? colors.background + 'cc' : '#f8f9fa',
                      }]}
                      value={String(Math.round(p))}
                      onChangeText={(t) =>
                        setPartitionValue(partIndex, 'vertical', i, parseFloat(t) || 0)
                      }
                      keyboardType="number-pad"
                    />
                    <ThemedText style={styles.percentLabel}>%</ThemedText>
                    <TouchableOpacity
                      style={[styles.stepperBtn, { backgroundColor: colors.tint + '30' }]}
                      onPress={() => setPartitionValue(partIndex, 'vertical', i, p - 5)}
                    >
                      <ThemedText style={styles.stepperText}>←</ThemedText>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.stepperBtn, { backgroundColor: colors.tint + '30' }]}
                      onPress={() => setPartitionValue(partIndex, 'vertical', i, p + 5)}
                    >
                      <ThemedText style={styles.stepperText}>→</ThemedText>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.removeBtn, { backgroundColor: '#ff444420' }]}
                      onPress={() => removePartition(partIndex, 'vertical', i)}
                    >
                      <ThemedText style={styles.removeBtnText}>×</ThemedText>
                    </TouchableOpacity>
                  </View>
                ))}
                <TouchableOpacity
                  style={[styles.addPartitionBtn, { borderColor: colors.tint }]}
                  onPress={() => addPartition(partIndex, 'vertical')}
                >
                  <ThemedText style={[styles.addPartitionBtnText, { color: colors.tint }]}>
                    + מחיצה ברוחב
                  </ThemedText>
                </TouchableOpacity>
              </View>
              <View style={[styles.partitionColumn, { marginTop: 8 }]}>
                <ThemedText style={styles.label}>מחיצות בגובה</ThemedText>
                {(partPartitions[partIndex]?.horizontal ?? []).map((p, i) => (
                  <View key={`h-${i}`} style={styles.partitionRow}>
                    <TextInput
                      style={[styles.partitionInput, {
                        color: colors.text,
                        borderColor: colors.icon + '50',
                        backgroundColor: colorScheme === 'dark' ? colors.background + 'cc' : '#f8f9fa',
                      }]}
                      value={String(Math.round(p))}
                      onChangeText={(t) =>
                        setPartitionValue(partIndex, 'horizontal', i, parseFloat(t) || 0)
                      }
                      keyboardType="number-pad"
                    />
                    <ThemedText style={styles.percentLabel}>%</ThemedText>
                    <TouchableOpacity
                      style={[styles.stepperBtn, { backgroundColor: colors.tint + '30' }]}
                      onPress={() => setPartitionValue(partIndex, 'horizontal', i, p - 5)}
                    >
                      <ThemedText style={styles.stepperText}>↑</ThemedText>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.stepperBtn, { backgroundColor: colors.tint + '30' }]}
                      onPress={() => setPartitionValue(partIndex, 'horizontal', i, p + 5)}
                    >
                      <ThemedText style={styles.stepperText}>↓</ThemedText>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.removeBtn, { backgroundColor: '#ff444420' }]}
                      onPress={() => removePartition(partIndex, 'horizontal', i)}
                    >
                      <ThemedText style={styles.removeBtnText}>×</ThemedText>
                    </TouchableOpacity>
                  </View>
                ))}
                <TouchableOpacity
                  style={[styles.addPartitionBtn, { borderColor: colors.tint }]}
                  onPress={() => addPartition(partIndex, 'horizontal')}
                >
                  <ThemedText style={[styles.addPartitionBtnText, { color: colors.tint }]}>
                    + מחיצה בגובה
                  </ThemedText>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </ThemedView>
      )}

      {/* תצוגה מקדימה */}
      {partCount > 0 && (
        <ThemedView style={[styles.section, { borderColor: colors.icon + '30' }]}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            תצוגת החלון – מסגרת + זכוכית + מחיצות לכל חלק
          </ThemedText>
          <View style={styles.previewWrapper}>
            <View
              style={[
                styles.previewFrame,
                {
                  width: PREVIEW_MAX,
                  height: previewHeight,
                  borderWidth: FRAME_THICKNESS,
                  borderColor: frameHex,
                  backgroundColor: GLASS_COLOR,
                },
              ]}
            >
              {/* שורות: קבוע עליון (אם יש) | כנפיים | קבוע תחתון (אם יש) */}
              <View style={styles.previewGrid}>
                {fixedSection === 'top' && (
                  <View style={styles.previewRow}>
                    <View style={[styles.previewCell, { flex: 1 }]}>
                      <PartCellPreview part={partPartitions[0]} frameHex={frameHex} />
                    </View>
                  </View>
                )}
                <View style={styles.previewRow}>
                  {Array.from({ length: wingsCount ?? 0 }).map((_, i) => {
                    const partIndex = fixedSection === 'top' ? i + 1 : i;
                    return (
                      <View key={i} style={[styles.previewCell, { flex: 1 }]}>
                        <PartCellPreview
                          part={partPartitions[partIndex] ?? createEmptyPart()}
                          frameHex={frameHex}
                        />
                      </View>
                    );
                  })}
                </View>
                {fixedSection === 'bottom' && (
                  <View style={styles.previewRow}>
                    <View style={[styles.previewCell, { flex: 1 }]}>
                      <PartCellPreview
                        part={partPartitions[partCount - 1]}
                        frameHex={frameHex}
                      />
                    </View>
                  </View>
                )}
              </View>
            </View>
          </View>
          {(!numWidth || !numHeight) && (
            <ThemedText style={styles.previewHint}>הזן רוחב וגובה לפרופורציות</ThemedText>
          )}
        </ThemedView>
      )}
      </ScrollView>
    </View>
  );
}

function PartCellPreview({
  part,
  frameHex,
}: {
  part: PartPartitions;
  frameHex: string;
}) {
  return (
    <View style={StyleSheet.absoluteFill}>
      {(part.vertical ?? []).map((p, i) => (
        <View
          key={`v-${i}`}
          style={[
            styles.partitionLineVertical,
            {
              left: `${p}%`,
              width: PARTITION_THICKNESS,
              backgroundColor: frameHex,
              transform: [{ translateX: -PARTITION_THICKNESS / 2 }],
            },
          ]}
        />
      ))}
      {(part.horizontal ?? []).map((p, i) => (
        <View
          key={`h-${i}`}
          style={[
            styles.partitionLineHorizontal,
            {
              top: `${p}%`,
              height: PARTITION_THICKNESS,
              backgroundColor: frameHex,
              transform: [{ translateY: -PARTITION_THICKNESS / 2 }],
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { flex: 1, paddingHorizontal: 16, paddingTop: 8 },
  scroll: { flex: 1, minHeight: 200 },
  scrollContent: { paddingBottom: 40, gap: 20, flexGrow: 1 },
  section: { borderWidth: 1, borderRadius: 12, padding: 16 },
  sectionFirst: { marginTop: 0, marginBottom: 16 },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 14,
    letterSpacing: 0.2,
  },
  hint: {
    fontSize: 15,
    opacity: 0.85,
    textAlign: 'center',
    paddingVertical: 8,
  },
  windowTypeList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 8,
  },
  row: { flexDirection: 'row', gap: 16, flexWrap: 'wrap' },
  inputWrap: { flex: 1, minWidth: 120 },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    letterSpacing: 0.25,
    opacity: 0.95,
  },
  input: {
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 17,
    fontWeight: '500',
    minHeight: 52,
  },
  optionsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  optionChip: {
    borderWidth: 2,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  optionChipWindow: {
    minWidth: 90,
    minHeight: 44,
    paddingVertical: 12,
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionChipText: { fontSize: 15, fontWeight: '500' },
  optionChipTextWindow: { fontSize: 15, fontWeight: '500', textAlign: 'center' },
  colorGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  colorItem: {
    width: '30%',
    minWidth: 100,
    maxWidth: 140,
    borderRadius: 10,
    overflow: 'hidden',
    alignItems: 'center',
    paddingBottom: 8,
  },
  colorSwatch: { width: '100%', height: 44 },
  colorName: { fontSize: 13, fontWeight: '600', marginTop: 6, paddingHorizontal: 4 },
  colorCode: { fontSize: 11, opacity: 0.75, marginTop: 2, fontWeight: '500' },
  partBlock: { marginBottom: 18, paddingBottom: 18, borderBottomWidth: 1, borderBottomColor: 'rgba(0,0,0,0.08)' },
  partLabel: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    alignSelf: 'flex-start',
    letterSpacing: 0.2,
  },
  partitionColumn: { gap: 8 },
  partitionRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  partitionInput: {
    borderWidth: 2,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    width: 56,
    minHeight: 44,
    fontSize: 17,
    fontWeight: '600',
    textAlign: 'center',
  },
  percentLabel: { fontSize: 16, fontWeight: '700', opacity: 0.9 },
  stepperBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepperText: { fontSize: 20, fontWeight: '600' },
  addPartitionBtn: {
    borderWidth: 2,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    alignSelf: 'flex-start',
  },
  addPartitionBtnText: { fontSize: 14, fontWeight: '600' },
  removeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeBtnText: { fontSize: 20, fontWeight: '700', color: '#ff4444' },
  previewWrapper: { alignItems: 'center', justifyContent: 'center', minHeight: 120 },
  previewFrame: { borderRadius: 4, overflow: 'hidden' },
  previewGrid: { flex: 1, width: '100%', flexDirection: 'column' },
  previewRow: { flex: 1, flexDirection: 'row', width: '100%' },
  previewCell: { minWidth: 20, minHeight: 24, overflow: 'hidden' },
  partitionLineVertical: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    height: '100%',
  },
  partitionLineHorizontal: {
    position: 'absolute',
    left: 0,
    right: 0,
    width: '100%',
  },
  previewHint: { fontSize: 13, opacity: 0.6, textAlign: 'center', marginTop: 8 },
});
