import React, { useMemo, useState, useEffect, useRef } from 'react';
import {
  Alert,
  Dimensions,
  Modal,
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
  DEFAULT_WINDOW_TYPES,
  type FixedSection,
  type PartPartitions,
} from '@/constants/window-types';
import { useData } from '@/contexts/data-context';
import { captureRef } from '@/utils/view-shot-capture';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const PREVIEW_MAX = Math.min(320, SCREEN_WIDTH - 48);
const FRAME_THICKNESS = 14;
const PARTITION_THICKNESS = 3;
/** בתצוגת החלון: קו מרכזי ומחיצות עבים ובצבע שחור */
const PREVIEW_LINE_THICKNESS = 6;
const PREVIEW_LINE_COLOR = '#000';
const GLASS_COLOR = '#B8D4E8';

const GLASS_TYPES = [
  '4 מ"מ שקוף',
  '4 אנטיסאן אפור',
  '4 ציצילה',
  '4 נצרת',
  'בטחון שקוף 3+3',
  'בטחון אפור 3+3',
  'בטחון מט 3+3',
  'בטחון שקוף 4+4',
  'בטחון מט 4+4',
  'בטחון אפור 4+4',
  'בטחון שקוף 5+5',
  'בטחון שקוף 6+6',
  'בטחון אפור 5+5',
  'בטחון אפור 6+6',
  'מראות 4 מ"מ',
  'מראות 6 מ"מ',
  'בידודית 4-6-4 שקוף',
  'בידודית 4-6-4 אפור',
  'בידודית 4-6-4 מט',
  'בידודית 4-8-4 שקוף',
  'בידודית 6-12-6 מחוסם שקוף',
  'בידודית 4-16-4 מחוסם שקוף',
  'בידודית 4-6-4 מחוסם שקוף',
  '8 מ"מ מחוסם',
  '10 מ"מ מחוסם',
  '12 מ"מ מחוסם',
  '6-12-6 אפור מחוסם',
];

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function createEmptyPart(): PartPartitions {
  return { vertical: [], horizontal: [] };
}

type WingsCount = 2 | 3 | 4 | 6;

/** מפיק מספר כנפיים וסוג קבוע (עליון/תחתון/ללא) משם המוצר */
function parseWindowConfigFromProductName(name: string | null): { wingsCount: WingsCount; fixedSection: FixedSection } {
  if (!name || typeof name !== 'string') return { wingsCount: 2, fixedSection: 'none' };
  const n = name;
  let fixedSection: FixedSection = 'none';
  if (n.includes('קבוע תחתון')) fixedSection = 'bottom';
  else if (n.includes('קבוע עליון')) fixedSection = 'top';
  // רק "X כנפיים" או "X כנפים" קובע; אם לא כתוב – ברירת מחדל 2. תומך בספרה (כולל בלי רווח), במספר בעברית.
  const hasWings = (num: number, ...hebrewWords: string[]) => {
    const withYod = `${num} כנפיים`;
    const noYod = `${num} כנפים`;
    const noSpace = `${num}כנפ`; // 4כנפיים / 4כנפים
    if (n.includes(withYod) || n.includes(noYod) || n.includes(noSpace)) return true;
    for (const h of hebrewWords) {
      if (n.includes(h + ' כנפיים') || n.includes(h + ' כנפים')) return true;
    }
    return false;
  };
  let wingsCount: WingsCount = 2;
  if (hasWings(6, 'שש')) wingsCount = 6;
  else if (hasWings(4, 'ארבע')) wingsCount = 4;
  else if (hasWings(3, 'שלוש')) wingsCount = 3;
  else if (hasWings(2, 'שתי', 'שתיים')) wingsCount = 2;
  return { wingsCount, fixedSection };
}

export interface AdvancedWindowBuilderProps {
  orderId?: string | number | null;
  onSuccess?: () => void;
  /** סוג חלון נבחר – מגיע מהמודל (רשימה למעלה) */
  selectedWindowType?: string | null;
}

export function AdvancedWindowBuilder(props: AdvancedWindowBuilderProps) {
  const { orderId = null, onSuccess, selectedWindowType: selectedWindowTypeProp = null } = props;
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { products, addMeasurement } = useData();
  const previewRef = useRef<View>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [internalSelectedProduct, setInternalSelectedProduct] = useState<string | null>(null);
  const [productSelectOpen, setProductSelectOpen] = useState(false);
  const [productSearchFilter, setProductSearchFilter] = useState('');
  const selectedWindowType = selectedWindowTypeProp ?? internalSelectedProduct;

  const windowProductNames = useMemo(() => {
    const list = Array.isArray(products) ? products : [];
    const fromDb = list.filter((p: { category?: string }) => p.category === 'חלון').map((p: { productName: string }) => p.productName);
    if (fromDb.length > 0) return fromDb;
    return DEFAULT_WINDOW_TYPES;
  }, [products]);

  const filteredWindowProductNames = useMemo(() => {
    const q = (productSearchFilter || '').trim().replace(/\s+/g, ' ');
    if (!q) return windowProductNames;
    const words = q.split(/\s+/).filter(Boolean);
    return windowProductNames.filter((name) => {
      const n = name.trim();
      return words.every((word) => n.includes(word));
    });
  }, [windowProductNames, productSearchFilter]);

  const { wingsCount, fixedSection } = useMemo(
    () => parseWindowConfigFromProductName(selectedWindowType),
    [selectedWindowType]
  );
  const partCount = selectedWindowType ? wingsCount + (fixedSection !== 'none' ? 1 : 0) : 0;

  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
  const [fixedLength, setFixedLength] = useState('');
  const [selectedGlassType, setSelectedGlassType] = useState<string | null>(null);
  const [glassSelectOpen, setGlassSelectOpen] = useState(false);
  const [selectedColor, setSelectedColor] = useState<RALColor | null>(null);
  const [partPartitions, setPartPartitions] = useState<PartPartitions[]>([]);
  /** אילו חלקים פתוחים (מחיצות) – ברירת מחדל כולם סגורים */
  const [expandedParts, setExpandedParts] = useState<Record<number, boolean>>({});

  const numWidth = useMemo(() => (width ? parseFloat(width.replace(/,/g, '.')) : 0), [width]);
  const numHeight = useMemo(() => (height ? parseFloat(height.replace(/,/g, '.')) : 0), [height]);
  const aspectRatio = numHeight > 0 ? numWidth / numHeight : 1;
  const previewHeight = Math.min(PREVIEW_MAX / aspectRatio, 280);
  const frameHex = selectedColor?.hex ?? '#E8E4D9';

  const partLabels = useMemo(() => {
    if (!wingsCount) return [];
    const labels: string[] = [];
    if (fixedSection === 'top') labels.push('קבוע עליון');
    for (let i = 0; i < wingsCount; i++) labels.push(`כנף ${i + 1}`);
    if (fixedSection === 'bottom') labels.push('קבוע תחתון');
    return labels;
  }, [wingsCount, fixedSection]);

  /** מוצר דלת 7600 באוהאוס – 3 חציצים אופקיים בכל כנף (ברירת מחדל) */
  const is7600Bauhaus3Dividers = Boolean(
    selectedWindowType &&
    String(selectedWindowType).includes('7600') &&
    (String(selectedWindowType).includes('רשת באוהאוס') || String(selectedWindowType).includes('באוהאוס')) &&
    String(selectedWindowType).includes('3 חציצים')
  );

  useEffect(() => {
    if (partCount <= 0) {
      setPartPartitions([]);
      return;
    }
    const defaultHorizontal = is7600Bauhaus3Dividers && wingsCount === 2 && fixedSection === 'none' ? [25, 50, 75] : [];
    setPartPartitions((prev) => {
      const next = Array.from({ length: partCount }, (_, i) => {
        if (defaultHorizontal.length > 0) {
          return { vertical: prev[i]?.vertical ?? [], horizontal: defaultHorizontal };
        }
        return prev[i] ?? createEmptyPart();
      });
      return next.slice(0, partCount);
    });
  }, [partCount, selectedWindowType, is7600Bauhaus3Dividers, wingsCount, fixedSection]);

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
    const v = clamp(value, 0, 100);
    updatePartPartitions(partIndex, (p) => {
      const arr = [...p[kind]];
      arr[lineIndex] = v;
      arr.sort((a, b) => a - b);
      return { ...p, [kind]: arr };
    });
  };

  const handleSaveMeasurement = async () => {
    setSaveError(null);
    if (!orderId) {
      setSaveError('יש לבחור הזמנה');
      return;
    }
    if (!selectedWindowType) {
      setSaveError('יש לבחור סוג חלון');
      return;
    }
    const w = width.trim();
    const h = height.trim();
    if (!w || !h) {
      setSaveError('יש להזין רוחב וגובה');
      return;
    }
    if (!selectedGlassType || selectedGlassType.trim() === '') {
      setSaveError('יש לבחור סוג זכוכית');
      return;
    }
    setSaving(true);
    setSaveError(null);
    let imageBase64: string | undefined;
    if (previewRef.current) {
      try {
        const captured = await captureRef(previewRef.current, {
          format: 'png',
          quality: 1,
          result: 'base64',
          captureId: 'window-preview-capture',
        } as Parameters<typeof captureRef>[1]);
        if (captured && typeof captured === 'string') {
          imageBase64 = captured.startsWith('data:') ? captured.replace(/^data:image\/\w+;base64,/, '') : captured;
        }
      } catch {
        // תמונה אופציונלית
      }
    }
    try {
      await addMeasurement({
        id: '',
        productName: selectedWindowType,
        orderId: String(orderId),
        width: w,
        length: h,
        fixedLength: fixedSection !== 'none' && fixedLength.trim() ? fixedLength.trim() : undefined,
        glassType: selectedGlassType ?? undefined,
        ralColorCode: selectedColor?.code ?? undefined,
        ralColorName: selectedColor?.name ?? undefined,
        imageBase64,
      });
      onSuccess?.();
    } catch (e) {
      const errMsg = e instanceof Error ? e.message : 'שגיאה בשמירה';
      setSaveError(errMsg);
      Alert.alert('שגיאה', errMsg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.wrapper}>
      {/* שלב 1: סוג חלון */}
      <ThemedView style={[styles.section, styles.sectionStep, { borderColor: colors.icon + '22' }]}>
        <View style={[styles.sectionTitleRow, { backgroundColor: colors.tint + '18' }]}>
          <ThemedText type="subtitle" style={[styles.sectionTitleNumber, { backgroundColor: colors.tint + '28', color: colors.tint }]}>1</ThemedText>
          <ThemedText type="subtitle" style={styles.sectionTitleText}>סוג חלון</ThemedText>
        </View>
        <ThemedText style={styles.label}>בחר מוצר</ThemedText>
        <TouchableOpacity
          onPress={() => setProductSelectOpen(true)}
          style={[styles.selectTrigger, { borderColor: colors.icon + '40', backgroundColor: colors.background }]}
        >
          <ThemedText style={[styles.selectTriggerText, { color: selectedWindowType ? colors.text : colors.icon }]} numberOfLines={2}>
            {selectedWindowType || '— בחר סוג חלון —'}
          </ThemedText>
          <ThemedText style={[styles.selectChevron, { color: colors.icon }]}>▾</ThemedText>
        </TouchableOpacity>
        {selectedWindowType && (
          <TouchableOpacity
            onPress={() => setInternalSelectedProduct(null)}
            style={[styles.clearBtn, { borderColor: colors.icon + '60' }]}
          >
            <ThemedText style={[styles.clearBtnText, { color: colors.icon }]}>נקה בחירה</ThemedText>
          </TouchableOpacity>
        )}
      </ThemedView>

      <Modal visible={productSelectOpen} transparent animationType="fade">
        <TouchableOpacity style={styles.selectOverlay} activeOpacity={1} onPress={() => { setProductSelectOpen(false); setProductSearchFilter(''); }}>
          <TouchableOpacity activeOpacity={1} onPress={() => {}} style={styles.selectModalCenter}>
            <ThemedView lightColor="#fff" darkColor={Colors.dark.background} style={[styles.selectDropdown, { borderColor: colors.icon + '30' }]}>
              <ThemedText type="subtitle" style={styles.selectModalTitle}>בחר סוג חלון</ThemedText>
              <ThemedText style={[styles.selectFilterLabel, { color: colors.icon }]}>חיפוש / סינון</ThemedText>
              <TextInput
              style={[styles.selectFilterInput, { color: colors.text, borderColor: colors.icon + '40', backgroundColor: colors.background }]}
              placeholder="הקלד לסינון רשימה..."
              placeholderTextColor={colors.icon}
              value={productSearchFilter}
              onChangeText={setProductSearchFilter}
              textAlign="right"
              placeholderTextAlign="right"
            />
            <ScrollView style={styles.selectScroll} keyboardShouldPersistTaps="handled">
              {filteredWindowProductNames.length === 0 ? (
                <ThemedText style={[styles.selectFilterEmpty, { color: colors.icon }]}>אין תוצאות</ThemedText>
              ) : (
                filteredWindowProductNames.map((name) => (
                  <TouchableOpacity
                    key={name}
                    onPress={() => {
                      setInternalSelectedProduct(name);
                      setProductSelectOpen(false);
                      setProductSearchFilter('');
                    }}
                    style={[styles.selectOption, { borderColor: colors.icon + '30', backgroundColor: selectedWindowType === name ? colors.tint + '15' : 'transparent' }]}
                  >
                    <ThemedText style={[styles.selectOptionText, selectedWindowType === name && { color: colors.tint, fontWeight: '600' }]} numberOfLines={2}>{name}</ThemedText>
                  </TouchableOpacity>
                ))
              )}
            </ScrollView>
            <TouchableOpacity onPress={() => { setProductSelectOpen(false); setProductSearchFilter(''); }} style={[styles.selectCloseBtn, { borderColor: colors.icon }]}>
              <ThemedText style={[styles.addPartitionBtnText, { color: colors.icon }]}>סגור</ThemedText>
            </TouchableOpacity>
            </ThemedView>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={true}
      >
      {/* שלב 2: מידות, זכוכית וצבע */}
      <ThemedView style={[styles.section, styles.sectionStep, { borderColor: colors.icon + '22' }]}>
        <View style={[styles.sectionTitleRow, { backgroundColor: colors.tint + '18' }]}>
          <ThemedText type="subtitle" style={[styles.sectionTitleNumber, { backgroundColor: colors.tint + '28', color: colors.tint }]}>2</ThemedText>
          <ThemedText type="subtitle" style={styles.sectionTitleText}>מידות, זכוכית וצבע מסגרת</ThemedText>
        </View>

        <ThemedText style={styles.subsectionLabel}>{'מידות (ס"מ)'}</ThemedText>
        <View style={styles.row}>
          <View style={styles.inputWrap}>
            <ThemedText style={styles.label}>רוחב</ThemedText>
            <TextInput
              style={[styles.input, { color: colors.text, borderColor: colors.icon + '40' }]}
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
              style={[styles.input, { color: colors.text, borderColor: colors.icon + '40' }]}
              placeholder="0"
              placeholderTextColor={colors.icon}
              value={height}
              onChangeText={setHeight}
              keyboardType="decimal-pad"
            />
          </View>
          {fixedSection !== 'none' && (
            <View style={styles.inputWrap}>
              <ThemedText style={styles.label}>מידת קבוע ({fixedSection === 'top' ? 'עליון' : 'תחתון'})</ThemedText>
              <TextInput
                style={[styles.input, { color: colors.text, borderColor: colors.icon + '40' }]}
                placeholder="0"
                placeholderTextColor={colors.icon}
                value={fixedLength}
                onChangeText={setFixedLength}
                keyboardType="decimal-pad"
              />
            </View>
          )}
        </View>

        <ThemedText style={styles.subsectionLabel}>סוג זכוכית *</ThemedText>
        <TouchableOpacity
          onPress={() => setGlassSelectOpen(true)}
          style={[styles.selectTrigger, { borderColor: colors.icon + '40', backgroundColor: colors.background }]}
        >
          <ThemedText style={[styles.selectTriggerText, { color: selectedGlassType ? colors.text : colors.icon }]} numberOfLines={2}>
            {selectedGlassType || '— בחר סוג זכוכית —'}
          </ThemedText>
          <ThemedText style={[styles.selectChevron, { color: colors.icon }]}>▾</ThemedText>
        </TouchableOpacity>
        {selectedGlassType && (
          <TouchableOpacity onPress={() => setSelectedGlassType(null)} style={[styles.clearBtn, { borderColor: colors.icon + '60' }]}>
            <ThemedText style={[styles.clearBtnText, { color: colors.icon }]}>נקה בחירה</ThemedText>
          </TouchableOpacity>
        )}

        <Modal visible={glassSelectOpen} transparent animationType="fade">
          <TouchableOpacity style={styles.selectOverlay} activeOpacity={1} onPress={() => setGlassSelectOpen(false)}>
            <ThemedView lightColor="#fff" darkColor={Colors.dark.background} style={[styles.selectDropdown, { borderColor: colors.icon + '40' }]} onStartShouldSetResponder={() => true}>
              <ThemedText type="subtitle" style={styles.sectionTitle}>בחר סוג זכוכית</ThemedText>
              <ScrollView style={styles.selectScroll} keyboardShouldPersistTaps="handled">
                {GLASS_TYPES.map((name) => (
                  <TouchableOpacity
                    key={name}
                    onPress={() => { setSelectedGlassType(name); setGlassSelectOpen(false); }}
                    style={[styles.selectOption, { borderColor: colors.icon + '30', backgroundColor: selectedGlassType === name ? colors.tint + '15' : 'transparent' }]}
                  >
                    <ThemedText style={[styles.selectOptionText, selectedGlassType === name && { color: colors.tint, fontWeight: '600' }]}>{name}</ThemedText>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              <TouchableOpacity onPress={() => setGlassSelectOpen(false)} style={[styles.selectCloseBtn, { borderColor: colors.icon }]}>
                <ThemedText style={[styles.addPartitionBtnText, { color: colors.icon }]}>סגור</ThemedText>
              </TouchableOpacity>
            </ThemedView>
          </TouchableOpacity>
        </Modal>

        <ThemedText style={styles.subsectionLabel}>צבע מסגרת (RAL)</ThemedText>
        <View style={styles.colorGrid}>
          {RAL_COLORS.map((ral) => {
            const isSelected = selectedColor?.code === ral.code;
            return (
              <TouchableOpacity
                key={ral.code}
                onPress={() => setSelectedColor(ral)}
                style={[styles.colorItem, { borderColor: isSelected ? colors.tint : colors.icon + '40', borderWidth: isSelected ? 3 : 1 }]}
              >
                <View style={[styles.colorSwatch, { backgroundColor: ral.hex }]} />
                <ThemedText style={styles.colorName} numberOfLines={1}>{ral.name}</ThemedText>
                <ThemedText style={styles.colorCode}>{ral.code}</ThemedText>
              </TouchableOpacity>
            );
          })}
        </View>
      </ThemedView>

      {/* שלב 3: מחיצות */}
      {partCount > 0 && (
        <ThemedView style={[styles.section, styles.sectionStep, { borderColor: colors.icon + '22' }]}>
          <View style={[styles.sectionTitleRow, { backgroundColor: colors.tint + '18' }]}>
            <ThemedText type="subtitle" style={[styles.sectionTitleNumber, { backgroundColor: colors.tint + '28', color: colors.tint }]}>3</ThemedText>
            <ThemedText type="subtitle" style={styles.sectionTitleText}>מחיצות לכל חלק (אחוז 0–100)</ThemedText>
          </View>
          <ThemedText style={[styles.subsectionLabel, styles.previewInStep3Label]}>תצוגת חלון – לשינוי מחיצות</ThemedText>
          <View style={styles.previewWrapper}>
            <View
              style={[
                styles.previewFrame,
                styles.previewFrameModern,
                {
                  width: PREVIEW_MAX,
                  height: previewHeight,
                  borderWidth: FRAME_THICKNESS,
                  borderColor: frameHex,
                  backgroundColor: GLASS_COLOR,
                  shadowColor: '#000',
                  elevation: 8,
                },
              ]}
            >
              <View style={styles.previewGrid}>
                {fixedSection === 'top' && (
                  <View style={[styles.previewRow, styles.previewRowFixed, { backgroundColor: '#e8f0f8', borderBottomWidth: 2, borderBottomColor: frameHex }]}>
                    <View style={[styles.previewCell, styles.previewCellFixed, { flex: 1 }]}>
                      <PartCellPreview part={partPartitions[0] ?? createEmptyPart()} frameHex={frameHex} />
                      <View style={[StyleSheet.absoluteFill, styles.previewCellLabelWrap]} pointerEvents="none">
                        <ThemedText style={styles.previewFixedLabel}>קבוע עליון</ThemedText>
                      </View>
                    </View>
                  </View>
                )}
                <View style={[styles.previewRow, styles.previewRowWings]}>
                  {Array.from({ length: wingsCount ?? 0 }).flatMap((_, i) => {
                    const partIndex = fixedSection === 'top' ? i + 1 : i;
                    const wingCell = (
                      <View key={`wing-${i}`} style={[styles.previewCell, styles.previewCellWing, { flex: 1 }]}>
                        <PartCellPreview
                          part={partPartitions[partIndex] ?? createEmptyPart()}
                          frameHex={frameHex}
                        />
                        <View style={[StyleSheet.absoluteFill, styles.previewCellLabelWrap]} pointerEvents="none">
                          <ThemedText style={styles.previewWingLabel}>כנף {i + 1}</ThemedText>
                        </View>
                      </View>
                    );
                    const divider = i < (wingsCount ?? 1) - 1 ? (
                      <View key={`div-${i}`} style={{ width: PREVIEW_LINE_THICKNESS, backgroundColor: PREVIEW_LINE_COLOR, alignSelf: 'stretch' }} />
                    ) : null;
                    return divider ? [wingCell, divider] : [wingCell];
                  })}
                </View>
                {fixedSection === 'bottom' && (
                  <View style={[styles.previewRow, styles.previewRowFixed, { backgroundColor: '#e8f0f8', borderTopWidth: 2, borderTopColor: frameHex }]}>
                    <View style={[styles.previewCell, styles.previewCellFixed, { flex: 1 }]}>
                      <PartCellPreview
                        part={partPartitions[partCount - 1] ?? createEmptyPart()}
                        frameHex={frameHex}
                      />
                      <View style={[StyleSheet.absoluteFill, styles.previewCellLabelWrap]} pointerEvents="none">
                        <ThemedText style={styles.previewFixedLabel}>קבוע תחתון</ThemedText>
                      </View>
                    </View>
                  </View>
                )}
              </View>
            </View>
          </View>
          {partLabels.map((label, partIndex) => {
            const isExpanded = expandedParts[partIndex] === true;
            const isLast = partIndex === partLabels.length - 1;
            return (
              <View key={partIndex} style={[styles.partBlock, isLast && styles.partBlockLast]}>
                <TouchableOpacity
                  style={[styles.partHeaderRow, { borderColor: colors.icon + '40', backgroundColor: isExpanded ? colors.tint + '12' : 'transparent' }]}
                  onPress={() => setExpandedParts((prev) => ({ ...prev, [partIndex]: !prev[partIndex] }))}
                  activeOpacity={0.7}
                >
                  <ThemedText style={[styles.partLabel, { color: colors.tint }]}>{label}</ThemedText>
                  <ThemedText style={[styles.partChevron, { color: colors.icon }]}>{isExpanded ? '▴' : '▾'}</ThemedText>
                </TouchableOpacity>
                {isExpanded && (
                  <View style={styles.partExpandedContent}>
                    <View style={styles.partitionColumn}>
                      <ThemedText style={styles.label}>מחיצות ברוחב (%)</ThemedText>
                      {(partPartitions[partIndex]?.vertical ?? []).map((p, i) => (
                        <View key={`v-${i}`} style={styles.partitionRow}>
                          <TextInput
                            style={[styles.partitionInput, { color: colors.text, borderColor: colors.icon + '50' }]}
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
                      <ThemedText style={styles.label}>מחיצות בגובה (%)</ThemedText>
                      {(partPartitions[partIndex]?.horizontal ?? []).map((p, i) => (
                        <View key={`h-${i}`} style={styles.partitionRow}>
                          <TextInput
                            style={[styles.partitionInput, { color: colors.text, borderColor: colors.icon + '50' }]}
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
                )}
              </View>
            );
          })}
        </ThemedView>
      )}

      {/* שלב 4: תצוגה ושמירה */}
      {partCount > 0 && (
        <ThemedView style={[styles.section, styles.sectionStep, styles.previewSection, { borderColor: colors.icon + '22' }]}>
          <View style={[styles.sectionTitleRow, { backgroundColor: colors.tint + '18' }]}>
            <ThemedText type="subtitle" style={[styles.sectionTitleNumber, { backgroundColor: colors.tint + '28', color: colors.tint }]}>4</ThemedText>
            <ThemedText type="subtitle" style={styles.sectionTitleText}>תצוגה ושמירה</ThemedText>
          </View>
          <View style={styles.previewHeaderRow}>
            <View style={[styles.previewBadge, { backgroundColor: colors.tint + '22' }]}>
              <ThemedText style={[styles.previewBadgeText, { color: colors.tint }]}>
                {wingsCount} כנפיים
              </ThemedText>
            </View>
            {fixedSection !== 'none' && (
              <View style={[styles.previewBadge, styles.previewBadgeFixed, { backgroundColor: frameHex + '99' }]}>
                <ThemedText style={styles.previewBadgeText}>
                  {fixedSection === 'top' ? 'קבוע עליון' : 'קבוע תחתון'}
                </ThemedText>
              </View>
            )}
          </View>
          <ThemedText style={styles.subsectionLabel}>תצוגת חלון</ThemedText>
          <View style={styles.previewWrapper}>
            <View
              ref={previewRef}
              nativeID="window-preview-capture"
              collapsable={false}
              style={[
                styles.previewFrame,
                styles.previewFrameModern,
                {
                  width: PREVIEW_MAX,
                  height: previewHeight,
                  borderWidth: FRAME_THICKNESS,
                  borderColor: frameHex,
                  backgroundColor: GLASS_COLOR,
                  shadowColor: '#000',
                  elevation: 8,
                },
              ]}
            >
              <View style={styles.previewGrid}>
                {fixedSection === 'top' && (
                  <View style={[styles.previewRow, styles.previewRowFixed, { backgroundColor: '#e8f0f8', borderBottomWidth: 2, borderBottomColor: frameHex }]}>
                    <View style={[styles.previewCell, styles.previewCellFixed, { flex: 1 }]}>
                      <PartCellPreview part={partPartitions[0] ?? createEmptyPart()} frameHex={frameHex} />
                      <View style={[StyleSheet.absoluteFill, styles.previewCellLabelWrap]} pointerEvents="none">
                        <ThemedText style={styles.previewFixedLabel}>קבוע עליון</ThemedText>
                      </View>
                    </View>
                  </View>
                )}
                <View style={[styles.previewRow, styles.previewRowWings]}>
                  {Array.from({ length: wingsCount ?? 0 }).flatMap((_, i) => {
                    const partIndex = fixedSection === 'top' ? i + 1 : i;
                    const wingCell = (
                      <View key={`wing-${i}`} style={[styles.previewCell, styles.previewCellWing, { flex: 1 }]}>
                        <PartCellPreview
                          part={partPartitions[partIndex] ?? createEmptyPart()}
                          frameHex={frameHex}
                        />
                        <View style={[StyleSheet.absoluteFill, styles.previewCellLabelWrap]} pointerEvents="none">
                          <ThemedText style={styles.previewWingLabel}>כנף {i + 1}</ThemedText>
                        </View>
                      </View>
                    );
                    // קו עבה בין כנפיים – שחור, עבה (2, 3, 4 או 6 כנפיים)
                    const divider = i < (wingsCount ?? 1) - 1 ? (
                      <View key={`div-${i}`} style={{ width: PREVIEW_LINE_THICKNESS, backgroundColor: PREVIEW_LINE_COLOR, alignSelf: 'stretch' }} />
                    ) : null;
                    return divider ? [wingCell, divider] : [wingCell];
                  })}
                </View>
                {fixedSection === 'bottom' && (
                  <View style={[styles.previewRow, styles.previewRowFixed, { backgroundColor: '#e8f0f8', borderTopWidth: 2, borderTopColor: frameHex }]}>
                    <View style={[styles.previewCell, styles.previewCellFixed, { flex: 1 }]}>
                      <PartCellPreview
                        part={partPartitions[partCount - 1] ?? createEmptyPart()}
                        frameHex={frameHex}
                      />
                      <View style={[StyleSheet.absoluteFill, styles.previewCellLabelWrap]} pointerEvents="none">
                        <ThemedText style={styles.previewFixedLabel}>קבוע תחתון</ThemedText>
                      </View>
                    </View>
                  </View>
                )}
              </View>
            </View>
          </View>
          {(!numWidth || !numHeight) && (
            <ThemedText style={styles.previewHint}>הזן רוחב וגובה לפרופורציות</ThemedText>
          )}
          <View style={styles.saveBlock}>
            <TouchableOpacity
              onPress={handleSaveMeasurement}
              disabled={saving}
              style={[styles.saveMeasurementBtn, { backgroundColor: colors.tint, opacity: saving ? 0.7 : 1 }]}
            >
              <ThemedText style={styles.saveMeasurementBtnText}>
                {saving ? 'שומר...' : 'שמור מדידה'}
              </ThemedText>
            </TouchableOpacity>
            {saveError && (
              <ThemedText style={[styles.saveErrorText, { color: '#c00' }]}>{saveError}</ThemedText>
            )}
          </View>
        </ThemedView>
      )}
      </ScrollView>
    </View>
  );
}

function PartCellPreview({
  part,
  frameHex,
  lineColor,
  lineThickness,
}: {
  part: PartPartitions | undefined;
  frameHex: string;
  lineColor?: string;
  lineThickness?: number;
}) {
  const safePart = part ?? createEmptyPart();
  const strokeColor = lineColor ?? frameHex;
  const thickness = lineThickness ?? PARTITION_THICKNESS;
  return (
    <View style={StyleSheet.absoluteFill}>
      {(safePart.vertical ?? []).map((p, i) => (
        <View
          key={`v-${i}`}
          style={[
            styles.partitionLineVertical,
            {
              left: `${p}%`,
              width: thickness,
              backgroundColor: strokeColor,
              transform: [{ translateX: -thickness / 2 }],
            },
          ]}
        />
      ))}
      {(safePart.horizontal ?? []).map((p, i) => (
        <View
          key={`h-${i}`}
          style={[
            styles.partitionLineHorizontal,
            {
              top: `${p}%`,
              height: thickness,
              backgroundColor: strokeColor,
              transform: [{ translateY: -thickness / 2 }],
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { flex: 1, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 },
  scroll: { flex: 1, minHeight: 200 },
  scrollContent: { paddingBottom: 48, gap: 20, flexGrow: 1 },
  section: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 0,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionStep: { padding: 20 },
  sectionFirst: { marginTop: 0, marginBottom: 16 },
  sectionTitle: { marginBottom: 12 },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 18,
    marginHorizontal: -20,
    marginTop: -20,
    marginBottom: 16,
    paddingLeft: 20,
    paddingRight: 20,
  },
  sectionTitleNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.06)',
    textAlign: 'center',
    lineHeight: 32,
    marginEnd: 12,
    fontWeight: '700',
    fontSize: 16,
  },
  sectionTitleText: { flex: 1, marginBottom: 0, fontSize: 16 },
  subsectionLabel: { fontSize: 14, fontWeight: '600', marginTop: 16, marginBottom: 8, opacity: 0.92 },
  previewInStep3Label: { marginBottom: 12 },
  clearBtn: { borderWidth: 1.5, borderRadius: 12, paddingVertical: 10, paddingHorizontal: 16, alignSelf: 'flex-start', marginTop: 10 },
  clearBtnText: { fontSize: 15, fontWeight: '600' },
  hint: { fontSize: 14, opacity: 0.8, textAlign: 'center' },
  selectTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    minHeight: 52,
  },
  selectTriggerText: { fontSize: 16, flex: 1 },
  selectChevron: { fontSize: 12, marginRight: 8 },
  selectOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  selectModalCenter: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
  },
  selectDropdown: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 20,
    width: '100%',
    maxHeight: '85%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 12,
  },
  selectModalTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
    textAlign: 'center',
  },
  selectFilterLabel: { fontSize: 13, marginBottom: 6, fontWeight: '600' },
  selectFilterInput: {
    borderWidth: 1.5,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 14,
  },
  selectFilterEmpty: { fontSize: 15, textAlign: 'center', paddingVertical: 24 },
  selectScroll: { maxHeight: 360 },
  selectOption: {
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  selectOptionText: { fontSize: 16 },
  selectCloseBtn: {
    borderWidth: 2,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 20,
    alignSelf: 'center',
    marginTop: 16,
    minWidth: 100,
  },
  windowTypeList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 8,
  },
  row: { flexDirection: 'row', gap: 18, flexWrap: 'wrap' },
  inputWrap: { flex: 1, minWidth: 120 },
  label: { fontSize: 14, marginBottom: 8, opacity: 0.92, fontWeight: '500' },
  input: {
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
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
  optionChipText: { fontSize: 14 },
  optionChipTextWindow: { fontSize: 15, textAlign: 'center' },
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
  colorName: { fontSize: 12, marginTop: 6, paddingHorizontal: 4 },
  colorCode: { fontSize: 11, opacity: 0.7, marginTop: 2 },
  partBlock: { marginBottom: 12, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(0,0,0,0.08)' },
  partBlockLast: { marginBottom: 0, paddingBottom: 0, borderBottomWidth: 0 },
  partHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 0,
  },
  partLabel: { fontSize: 16, fontWeight: '600', flex: 1 },
  partChevron: { fontSize: 18, fontWeight: '700', marginLeft: 8 },
  partExpandedContent: { marginTop: 12 },
  partitionColumn: { gap: 8 },
  partitionRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  partitionInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    width: 52,
    fontSize: 16,
    textAlign: 'center',
  },
  percentLabel: { fontSize: 16, opacity: 0.8 },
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
  previewSection: { overflow: 'hidden' },
  previewHeaderRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12, alignItems: 'center' },
  previewBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  previewBadgeText: { fontSize: 13, fontWeight: '600' },
  previewBadgeFixed: { opacity: 0.95 },
  previewWrapper: { alignItems: 'center', justifyContent: 'center', minHeight: 120 },
  previewFrame: { borderRadius: 4, overflow: 'hidden' },
  previewFrameModern: {
    borderRadius: 12,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
  },
  previewGrid: { flex: 1, width: '100%', flexDirection: 'column' },
  previewRow: { flex: 1, flexDirection: 'row', width: '100%' },
  previewRowFixed: { minHeight: 32 },
  previewRowWings: { flex: 1 },
  previewCell: { minWidth: 20, minHeight: 24, overflow: 'hidden' },
  previewCellFixed: { position: 'relative' },
  previewCellWing: { position: 'relative' },
  previewCellLabelWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewFixedLabel: {
    fontSize: 10,
    fontWeight: '600',
    textAlign: 'center',
    opacity: 0.85,
  },
  previewWingLabel: {
    fontSize: 9,
    fontWeight: '600',
    textAlign: 'center',
    opacity: 0.7,
  },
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
  previewHint: { fontSize: 14, opacity: 0.65, textAlign: 'center', marginTop: 10 },
  saveBlock: { marginTop: 24 },
  saveMeasurementBtn: {
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  saveMeasurementBtnText: { fontSize: 17, fontWeight: '700', color: '#fff' },
  saveErrorText: { fontSize: 14, marginTop: 10, textAlign: 'center' },
});
