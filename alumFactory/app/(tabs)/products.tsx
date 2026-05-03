import { SheetModal } from '@/components/sheet-modal';
import { DashboardToolbar } from '@/components/dashboard-toolbar';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { DEFAULT_PROFILE_NUMBERS, DOOR_OPTIONS, getFormulaLabelsByCategory, KIP_OPTIONS, PROFILE_NUMBER_LABELS } from '@/constants/formula-labels';
import { PRODUCT_CATEGORIES, WINDOW_SERIES, type ProductCategory } from '@/constants/product-categories';
import { Colors, Typography } from '@/constants/theme';
import { useData, type CustomFormula, type Product } from '@/contexts/data-context';
import { useAuth } from '@/contexts/auth-context';
import { useLanguage } from '@/contexts/language-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { validateFormula } from '@/utils/formula-evaluator';
import React, { useRef, useState } from 'react';
import { Alert, Dimensions, Platform, ScrollView, Share, StyleSheet, Switch, TextInput, TouchableOpacity, View } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const isMobile = SCREEN_WIDTH < 768;

// Default formulas for predefined labels
const getDefaultFormula = (label: string): string => {
  const defaults: Record<string, string> = {
    'ע"ת': 'width',
    'מזוזה': 'width',
    'צד+שולב': 'length',
    'רוחב רשת': 'width',
    'גובה רשת': 'length',
    'רוחב הלגשות': 'width',
    'גובה הלגשות': 'length',
    'רוחב זגג': 'width',
    'גובה זגג': 'length',
    'זווית': 'width',
  };
  return defaults[label] || '';
};

export default function ProductsScreen() {
  const colorScheme = useColorScheme();
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const { products, addProduct, updateProduct, isLoading: dataLoading, refreshData } = useData();
  const isStaff = (user?.role || '').toString().toLowerCase() === 'staff';
  const [modalVisible, setModalVisible] = useState(false);
  const [editingProduct, setEditingProduct] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    productNum: '',
    productName: '',
    price: '',
    category: undefined as ProductCategory | undefined,
    hasCap: false,
    customFormulas: [] as CustomFormula[],
  });
  const [capToggleLoadingId, setCapToggleLoadingId] = useState<string | null>(null);
  const [formulaModalVisible, setFormulaModalVisible] = useState(false);
  const [editingFormula, setEditingFormula] = useState<CustomFormula | null>(null);
  const [selectedLabel, setSelectedLabel] = useState<string>('');
  const [formulaData, setFormulaData] = useState({
    formula: '',
    shutterEnabled: false,
    shutterWidth: '',
    shutterHeight: '',
    tarisEnabled: false,
    tarisFormula: '',
    profileNumber: '',
  });
  const formulaInputRef = useRef<TextInput>(null);
  const [formulaCursorPosition, setFormulaCursorPosition] = useState(0);
  const [formulaSelection, setFormulaSelection] = useState<{ start: number; end: number } | null>(null);
  const isProgrammaticInsertRef = useRef(false);
  const [isLoading, setIsLoading] = useState(false);

  const resetForm = () => {
    setFormData({
      productNum: '',
      productName: '',
      price: '',
      category: undefined,
      hasCap: false,
      customFormulas: [],
    });
    setEditingProduct(null);
  };

  const resetFormulaForm = () => {
    setFormulaData({
      formula: '',
      shutterEnabled: false,
      shutterWidth: '',
      shutterHeight: '',
      tarisEnabled: false,
      tarisFormula: '',
      profileNumber: '',
    });
    setEditingFormula(null);
    setSelectedLabel('');
    setFormulaCursorPosition(0);
    setFormulaSelection(null);
    isProgrammaticInsertRef.current = false;
  };

  const openAddFormulaModal = (label?: string) => {
    if (label) {
      setSelectedLabel(label);
      // Check if formula already exists for this label
      const existing = formData.customFormulas.find(f => f.label === label);
      if (existing) {
        const isShutter = label === 'תריס הזזה';
        const isTaris = label === 'תריס';
        if (isShutter) {
          // Check if shutter formulas exist
          const shutterWidth = formData.customFormulas.find(f => f.label === 'תריס הזזה רוחב');
          const shutterHeight = formData.customFormulas.find(f => f.label === 'תריס הזזה גובה');
          
          setFormulaData({ 
            formula: '', 
            shutterEnabled: true, // Always show formulas if they exist
            shutterWidth: shutterWidth?.formula || '',
            shutterHeight: shutterHeight?.formula || '',
            tarisEnabled: false,
            tarisFormula: '',
            profileNumber: '',
          });
        } else if (isTaris) {
          // Check if תריס calculation formula exists
          const tarisCalc = formData.customFormulas.find(f => f.label === 'תריס חישוב');
          
          setFormulaData({ 
            formula: '', 
            shutterEnabled: false,
            shutterWidth: '',
            shutterHeight: '',
            tarisEnabled: false,
            tarisFormula: tarisCalc?.formula || '',
            profileNumber: '',
          });
        } else {
          setFormulaData({ 
            formula: existing.formula, 
            shutterEnabled: false,
            shutterWidth: '',
            shutterHeight: '',
            tarisEnabled: false,
            tarisFormula: '',
            profileNumber: (existing as CustomFormula).profileNumber || '',
          });
        }
        setEditingFormula(existing);
        // Set cursor to end of formula
        const cursorPos = existing.formula.length;
        setFormulaCursorPosition(cursorPos);
        setFormulaSelection({ start: cursorPos, end: cursorPos });
        } else {
          // No existing formula - use default if available
          const defaultFormula = getDefaultFormula(label);
          setFormulaData({ 
            formula: defaultFormula, 
            shutterEnabled: false,
            shutterWidth: '',
            shutterHeight: '',
            tarisEnabled: false,
            tarisFormula: '',
            profileNumber: DEFAULT_PROFILE_NUMBERS[label] ?? '',
          });
          setEditingFormula(null);
          const cursorPos = defaultFormula.length;
          setFormulaCursorPosition(cursorPos);
          setFormulaSelection({ start: cursorPos, end: cursorPos });
        }
    } else {
      resetFormulaForm();
    }
    setFormulaModalVisible(true);
  };

  const closeFormulaModal = () => {
    setFormulaModalVisible(false);
    resetFormulaForm();
  };


  const handleSaveFormula = () => {
    if (!selectedLabel) {
      Alert.alert('Error', 'Please select a formula label');
      return;
    }

    const isShutter = selectedLabel === 'תריס הזזה';
    const isTaris = selectedLabel === 'תריס';
    
    // תריס הזזה is only available for חלון category
    if (isShutter && formData.category !== 'חלון') {
      Alert.alert('Error', 'תריס הזזה is only available for חלון (Window) category');
      return;
    }
    
    if (isTaris) {
      // For תריס, only save the calculation formula (yes/no is handled at measurement level)
      if (!formulaData.tarisFormula.trim()) {
        Alert.alert('Error', 'Please enter calculation formula for תריס');
        return;
      }
      
      // Validate the formula
      const validation = validateFormula(formulaData.tarisFormula);
      if (!validation.valid) {
        Alert.alert('Invalid Formula', `תריס: ${validation.error || 'Invalid formula'}`);
        return;
      }
      
      // Remove existing תריס calculation formula
      let filteredFormulas = formData.customFormulas.filter(f => f.label !== 'תריס חישוב');
      
      // Add the calculation formula
      const tarisCalcFormula: CustomFormula = {
        id: editingFormula?.id || Date.now().toString(),
        label: 'תריס חישוב',
        formula: formulaData.tarisFormula,
      };
      const updatedFormulas = [...filteredFormulas, tarisCalcFormula];
      
      setFormData({ ...formData, customFormulas: updatedFormulas });
      closeFormulaModal();
      Alert.alert('Success', editingFormula ? 'Formula updated successfully' : 'Formula added successfully');
      return;
    }
    
    if (isShutter) {
      // For תריס הזזה, only save the calculation formulas (yes/no is handled at measurement level)
      // Validate that both formulas are provided
      if (!formulaData.shutterWidth.trim() || !formulaData.shutterHeight.trim()) {
        Alert.alert('Error', 'Please enter formulas for תריס הזזה רוחב and תריס הזזה גובה');
        return;
      }
      
      // Validate each formula
      const widthValidation = validateFormula(formulaData.shutterWidth);
      if (!widthValidation.valid) {
        Alert.alert('Invalid Formula', `תריס הזזה רוחב: ${widthValidation.error || 'Invalid formula'}`);
        return;
      }
      
      const heightValidation = validateFormula(formulaData.shutterHeight);
      if (!heightValidation.valid) {
        Alert.alert('Invalid Formula', `תריס הזזה גובה: ${heightValidation.error || 'Invalid formula'}`);
        return;
      }
      
      // Remove existing תריס הזזה related formulas
      let filteredFormulas = formData.customFormulas.filter(f => 
        f.label !== 'תריס הזזה רוחב' && 
        f.label !== 'תריס הזזה גובה'
      );
      
      // Add the two shutter formulas
      const shutterFormulas: CustomFormula[] = [
        {
          id: Date.now().toString() + '_1',
          label: 'תריס הזזה רוחב',
          formula: formulaData.shutterWidth,
        },
        {
          id: Date.now().toString() + '_2',
          label: 'תריס הזזה גובה',
          formula: formulaData.shutterHeight,
        },
      ];
      const updatedFormulas = [...filteredFormulas, ...shutterFormulas];
      
      setFormData({ ...formData, customFormulas: updatedFormulas });
      closeFormulaModal();
      Alert.alert('Success', editingFormula ? 'Formula updated successfully' : 'Formula added successfully');
      return;
    }

    // For regular formulas - use default if empty
    const finalFormula = formulaData.formula.trim() || getDefaultFormula(selectedLabel);
    if (!finalFormula) {
      Alert.alert('Error', 'Please enter the calculation formula');
      return;
    }

    const validation = validateFormula(finalFormula);
    if (!validation.valid) {
      Alert.alert('Invalid Formula', validation.error || 'Please check your formula');
      return;
    }

    const profileNum = PROFILE_NUMBER_LABELS.includes(selectedLabel as any) ? (formulaData.profileNumber?.trim() || undefined) : undefined;
    const newFormula: CustomFormula = editingFormula
      ? { ...editingFormula, label: selectedLabel, formula: finalFormula, profileNumber: profileNum }
      : { id: Date.now().toString(), label: selectedLabel, formula: finalFormula, profileNumber: profileNum };

    // Remove existing formula with same label (to avoid duplicates)
    let filteredFormulas;
    if (editingFormula) {
      // When editing, remove the old formula by ID
      filteredFormulas = formData.customFormulas.filter(f => f.id !== editingFormula.id);
    } else {
      // When adding new, remove any existing formula with the same label
      filteredFormulas = formData.customFormulas.filter(f => f.label !== selectedLabel);
    }
    const updatedFormulas = [...filteredFormulas, newFormula];

    const newFormData = { ...formData, customFormulas: updatedFormulas };
    setFormData(newFormData);
    closeFormulaModal();
    Alert.alert('Success', editingFormula ? 'Formula updated successfully' : 'Formula added successfully');
  };

  const handleDeleteFormula = (formulaId: string) => {
    setFormData({
      ...formData,
      customFormulas: formData.customFormulas.filter(f => f.id !== formulaId),
    });
  };

  const closeModal = () => {
    setModalVisible(false);
    resetForm();
  };

  const handleToggleHasCap = async (product: Product, value: boolean) => {
    if (isStaff || capToggleLoadingId) return;
    if (!!product.hasCap === value) return;
    setCapToggleLoadingId(product.id);
    try {
      await updateProduct(product.id, { hasCap: value });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : String(error);
      Alert.alert(language === 'he' ? 'שגיאה' : 'Error', msg || (language === 'he' ? 'עדכון נכשל' : 'Update failed'));
    } finally {
      setCapToggleLoadingId(null);
    }
  };

  const handleSave = async () => {
    if (!formData.productNum.trim() || !formData.productName.trim() || !formData.price.trim()) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (isNaN(parseFloat(formData.price))) {
      Alert.alert('Error', 'Price must be a valid number');
      return;
    }

    setIsLoading(true);
    try {
      if (editingProduct) {
        await updateProduct(editingProduct, {
          productNum: formData.productNum,
          productName: formData.productName,
          price: formData.price,
          category: formData.category,
          hasCap: formData.hasCap,
          customFormulas: formData.customFormulas,
        });
      } else {
        const newProduct = {
          id: Date.now().toString(),
          productNum: formData.productNum,
          productName: formData.productName,
          price: formData.price,
          category: formData.category,
          hasCap: formData.hasCap,
          customFormulas: formData.customFormulas || [],
        };
        await addProduct(newProduct as Product);
      }
      // Close modal first, then show success message
      closeModal();
      // Use setTimeout to show alert after modal closes
      setTimeout(() => {
        Alert.alert('Success', editingProduct ? 'Product updated successfully' : 'Product added successfully');
      }, 300);
    } catch (error: any) {
      Alert.alert('Error', error?.message || 'Failed to save product. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const colors = Colors[colorScheme ?? 'light'];
  const [expandedProducts, setExpandedProducts] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  // First level: חלון / קיפ / דלת (category). When חלון: second level = window series.
  const [categoryFilter, setCategoryFilter] = useState<'' | ProductCategory>('');
  const [typeFilter, setTypeFilter] = useState<string>('');

  const CATEGORY_FILTER_OPTIONS: { value: '' | ProductCategory; label: string }[] = [
    { value: '', label: 'הכל' },
    { value: 'חלון', label: 'חלון' },
    { value: 'קייפ', label: 'קיפ' },
    { value: 'דלת', label: 'דלת' },
  ];

  const WINDOW_SERIES_FILTER_OPTIONS: { value: string; label: string }[] = [
    { value: '', label: 'הכל' },
    ...WINDOW_SERIES.map((series) => ({ value: series, label: series })),
    { value: 'אחר', label: 'אחר' },
  ];

  // Filter: first by category (חלון/קיפ/דלת), then by window series when category=חלון, then by search
  const filteredProducts = products.filter((product) => {
    if (categoryFilter) {
      const cat = (product.category ?? '').trim();
      if (cat !== categoryFilter) return false;
    }
    if (categoryFilter === 'חלון' && typeFilter) {
      const num = (product.productNum ?? '').toString().trim();
      const name = (product.productName ?? '').toString().trim();
      const isKis = name.includes('כיס') || num.includes('כיס');
      let matchesType = false;
      if (typeFilter === 'אחר') {
        matchesType = isKis;
      } else {
        matchesType = (name.startsWith(typeFilter) || num.startsWith(typeFilter)) && !isKis;
      }
      if (!matchesType) return false;
    }
    const query = searchQuery.toLowerCase().trim();
    if (!query) return true;
    const num = (product.productNum ?? '').toString().toLowerCase();
    const name = (product.productName ?? '').toString().toLowerCase();
    const price = (product.price ?? '').toString().toLowerCase();
    return num.includes(query) || name.includes(query) || price.includes(query);
  });

  // Print/Export function
  const handlePrint = async () => {
    try {
      let content = 'PRODUCTS REPORT\n';
      content += '='.repeat(50) + '\n\n';
      content += `Generated: ${new Date().toLocaleString()}\n`;
      content += `Total Products: ${filteredProducts.length}\n\n`;
      content += '-'.repeat(50) + '\n\n';

      filteredProducts.forEach((product, index) => {
        content += `${index + 1}. Product #${product.productNum}\n`;
        content += `   Name: ${product.productName}\n`;
        content += `   Price: ₪${(parseFloat(product.price || '0') || 0).toFixed(2)}\n`;
        if (product.customFormulas && product.customFormulas.length > 0) {
          content += `   Formulas: ${product.customFormulas.length}\n`;
        }
        content += '\n';
      });

      if (Platform.OS === 'web') {
        // For web, open print dialog
        const printWindow = window.open('', '_blank');
        if (printWindow) {
          printWindow.document.write(`
            <html>
              <head><title>Products Report</title></head>
              <body>
                <pre style="font-family: monospace; padding: 20px;">${content}</pre>
                <script>window.print();</script>
              </body>
            </html>
          `);
          printWindow.document.close();
        }
      } else {
        // For mobile, use Share API
        await Share.share({
          message: content,
          title: 'Products Report',
        });
      }
    } catch {
      Alert.alert('Error', 'Failed to generate report');
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.header}>
        <View>
          <ThemedText type="title" style={styles.title}>{t('products.title')}</ThemedText>
          {isStaff && (
            <ThemedText style={[styles.staffHint, { color: colors.textSecondary }]}>
              {language === 'he' ? 'מוצגים כל המוצרים במערכת' : 'Displaying all products in the system'}
            </ThemedText>
          )}
        </View>
      </ThemedView>

      <DashboardToolbar />

      <ThemedView style={styles.searchContainer}>
        <ThemedView style={[styles.searchInputContainer, { borderColor: colors.icon + '40' }]}>
          <IconSymbol name="magnifyingglass" size={20} color={colors.icon} style={styles.searchIcon} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Search products..."
            placeholderTextColor={colors.icon}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearButton}>
              <IconSymbol name="xmark.circle.fill" size={20} color={colors.icon} />
            </TouchableOpacity>
          )}
        </ThemedView>
        <TouchableOpacity
          style={[styles.printButton, { backgroundColor: colors.tint + '80', marginRight: 8 }]}
          onPress={refreshData}
          disabled={dataLoading}
        >
          <IconSymbol name="arrow.triangle.2.circlepath" size={20} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.printButton, { backgroundColor: colors.tint }]}
          onPress={handlePrint}
        >
          <IconSymbol name="printer" size={20} color="#fff" />
        </TouchableOpacity>
      </ThemedView>

      <View style={[styles.typeFilterRow, { borderBottomColor: colors.border || colors.icon + '30' }]}>
        {CATEGORY_FILTER_OPTIONS.map((opt) => (
          <TouchableOpacity
            key={opt.value || 'all'}
            style={[
              styles.typeFilterBtn,
              {
                backgroundColor: categoryFilter === opt.value ? (colors.tint || '#2563eb') : (colors.backgroundElevated || colors.background),
                borderColor: categoryFilter === opt.value ? (colors.tint || '#2563eb') : (colors.border || colors.icon + '40'),
              },
            ]}
            onPress={() => {
              setCategoryFilter(opt.value);
              if (opt.value !== 'חלון') setTypeFilter('');
            }}
          >
            <ThemedText style={[styles.typeFilterBtnText, { color: categoryFilter === opt.value ? '#fff' : colors.text }]}>
              {opt.label}
            </ThemedText>
          </TouchableOpacity>
        ))}
      </View>

      {categoryFilter === 'חלון' && (
        <View style={[styles.typeFilterRow, { borderBottomColor: colors.border || colors.icon + '30' }]}>
          <ThemedText style={[styles.windowSeriesLabel, { color: colors.text }]}>סדרה: </ThemedText>
          {WINDOW_SERIES_FILTER_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt.value || 'all'}
              style={[
                styles.typeFilterBtn,
                {
                  backgroundColor: typeFilter === opt.value ? (colors.tint || '#2563eb') : (colors.backgroundElevated || colors.background),
                  borderColor: typeFilter === opt.value ? (colors.tint || '#2563eb') : (colors.border || colors.icon + '40'),
                },
              ]}
              onPress={() => setTypeFilter(opt.value)}
            >
              <ThemedText style={[styles.typeFilterBtnText, { color: typeFilter === opt.value ? '#fff' : colors.text }]}>
                {opt.label}
              </ThemedText>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {dataLoading ? (
          <ThemedView style={styles.emptyContainer}>
            <IconSymbol name="arrow.clockwise" size={64} color={colors.icon} />
            <ThemedText style={styles.emptyText}>Loading products from database...</ThemedText>
            <ThemedText style={styles.emptySubtext}>Fetching data from server...</ThemedText>
          </ThemedView>
        ) : filteredProducts.length === 0 ? (
          <ThemedView style={styles.emptyContainer}>
            <IconSymbol name="cube.box" size={64} color={colors.icon} />
            <ThemedText style={styles.emptyText}>
              {searchQuery ? 'No products found' : 'No products yet'}
            </ThemedText>
            <ThemedText style={styles.emptySubtext}>
              {searchQuery ? 'Try a different search term' : 'No products in the database'}
            </ThemedText>
          </ThemedView>
        ) : (
          filteredProducts.map((product) => (
            <ThemedView 
              key={product.id} 
              style={[styles.productCard, { borderColor: colors.icon + '40' }]}
            >
              <ThemedView style={styles.productInfo}>
                <ThemedView style={styles.productTitleRow}>
                  <ThemedView style={styles.productTitleTextBlock}>
                    <ThemedText style={styles.label}>Name:</ThemedText>
                    <ThemedText style={styles.value}>{product.productName}</ThemedText>
                  </ThemedView>
                  <ThemedView style={styles.capToggleColumn}>
                    <ThemedText
                      style={[
                        styles.capToggleLabel,
                        { color: (colors as { textSecondary?: string }).textSecondary ?? colors.icon },
                      ]}
                    >
                      {t('products.hasCap')}
                    </ThemedText>
                    {isStaff ? (
                      <ThemedText style={styles.capToggleReadonly}>
                        {product.hasCap ? (language === 'he' ? 'כן' : 'Yes') : language === 'he' ? 'לא' : 'No'}
                      </ThemedText>
                    ) : (
                      <Switch
                        value={!!product.hasCap}
                        disabled={capToggleLoadingId === product.id || isLoading}
                        onValueChange={(v) => handleToggleHasCap(product, v)}
                        trackColor={{
                          false: colors.icon + '44',
                          true: (colors.tint || '#0a7ea4') + 'AA',
                        }}
                        thumbColor={colorScheme === 'dark' ? '#f0f0f0' : '#fff'}
                      />
                    )}
                  </ThemedView>
                </ThemedView>
                <ThemedView style={styles.productRow}>
                  <ThemedText style={styles.label}>Price:</ThemedText>
                  <ThemedText style={[styles.value, styles.priceText]}>
                    ₪{(parseFloat(product.price || '0') || 0).toFixed(2)}
                  </ThemedText>
                </ThemedView>
                {product.category && (
                  <ThemedView style={styles.productRow}>
                    <ThemedText style={styles.label}>Category:</ThemedText>
                    <ThemedText style={styles.value}>{product.category}</ThemedText>
                  </ThemedView>
                )}
                {product.customFormulas && product.customFormulas.length > 0 && (
                  <ThemedView style={styles.productRow}>
                    <ThemedText style={styles.label}>Custom Formulas:</ThemedText>
                    <ThemedText style={[styles.value, styles.formulaCountText]}>
                      {product.customFormulas.length} formula{product.customFormulas.length !== 1 ? 's' : ''}
                    </ThemedText>
                  </ThemedView>
                )}
              </ThemedView>

              {product.customFormulas && product.customFormulas.length > 0 && (
                <TouchableOpacity
                  style={styles.viewFormulasButton}
                  onPress={() => {
                    const newExpanded = new Set(expandedProducts);
                    if (newExpanded.has(product.id)) {
                      newExpanded.delete(product.id);
                    } else {
                      newExpanded.add(product.id);
                    }
                    setExpandedProducts(newExpanded);
                  }}
                >
                  <ThemedText style={[styles.viewFormulasButtonText, { color: colors.tint }]}>
                    {expandedProducts.has(product.id) ? 'Hide Formulas' : 'View Formulas'}
                  </ThemedText>
                  <ThemedText style={{ color: colors.tint, fontSize: 18 }}>
                    {expandedProducts.has(product.id) ? '▼' : '▶'}
                  </ThemedText>
                </TouchableOpacity>
              )}

              {expandedProducts.has(product.id) && product.customFormulas && product.customFormulas.length > 0 && (
                <ThemedView style={[styles.formulasPreview, { borderColor: colors.icon + '40' }]}>
                  <ThemedText style={styles.formulasPreviewTitle}>Custom Formulas:</ThemedText>
                  {product.customFormulas.map((formula) => (
                    <ThemedView key={formula.id} style={styles.formulaPreviewItem}>
                      <ThemedText style={styles.formulaPreviewLabel}>{formula.label}:</ThemedText>
                      <ThemedText style={styles.formulaPreviewFormula}>{formula.formula}</ThemedText>
                    </ThemedView>
                  ))}
                </ThemedView>
              )}

            </ThemedView>
          ))
        )}
      </ScrollView>

      <SheetModal
        visible={modalVisible}
        onClose={closeModal}
        title={editingProduct ? 'Edit Product' : 'Add Product'}
        size="large"
      >
            <ScrollView 
              style={styles.modalScrollView}
              contentContainerStyle={styles.modalScrollContent}
              showsVerticalScrollIndicator={true}
              nestedScrollEnabled={true}
            >
              <ThemedView style={styles.form}>
                <ThemedView style={styles.inputGroup}>
                  <ThemedText style={styles.inputLabel}>Product Number</ThemedText>
                <TextInput
                  style={[styles.input, { 
                    color: colors.text, 
                    borderColor: colors.icon,
                    backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f5f5f5'
                  }]}
                  placeholder="Enter product number"
                  placeholderTextColor={colors.icon}
                  value={formData.productNum}
                  onChangeText={(text) => setFormData({ ...formData, productNum: text })}
                />
              </ThemedView>

              <ThemedView style={styles.inputGroup}>
                <ThemedText style={styles.inputLabel}>Product Name</ThemedText>
                <TextInput
                  style={[styles.input, { 
                    color: colors.text, 
                    borderColor: colors.icon,
                    backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f5f5f5'
                  }]}
                  placeholder="Enter product name"
                  placeholderTextColor={colors.icon}
                  value={formData.productName}
                  onChangeText={(text) => setFormData({ ...formData, productName: text })}
                />
              </ThemedView>

              <ThemedView style={styles.inputGroup}>
                <ThemedText style={styles.inputLabel}>Price</ThemedText>
                <TextInput
                  style={[styles.input, { 
                    color: colors.text, 
                    borderColor: colors.icon,
                    backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f5f5f5'
                  }]}
                  placeholder="Enter price"
                  placeholderTextColor={colors.icon}
                  value={formData.price}
                  onChangeText={(text) => setFormData({ ...formData, price: text })}
                  keyboardType="decimal-pad"
                />
              </ThemedView>

              <ThemedView style={styles.inputGroup}>
                <ThemedView style={styles.switchRow}>
                  <ThemedView style={styles.switchRowLabels}>
                    <ThemedText style={styles.inputLabel}>{t('products.hasCap')}</ThemedText>
                    <ThemedText
                      style={[
                        styles.inputHint,
                        { color: (colors as { textSecondary?: string }).textSecondary ?? colors.icon },
                      ]}
                    >
                      {t('products.hasCapHint')}
                    </ThemedText>
                  </ThemedView>
                  <Switch
                    value={formData.hasCap}
                    disabled={isStaff}
                    onValueChange={(v) => setFormData({ ...formData, hasCap: v })}
                    trackColor={{
                      false: colors.icon + '44',
                      true: (colors.tint || '#0a7ea4') + 'AA',
                    }}
                    thumbColor={colorScheme === 'dark' ? '#f0f0f0' : '#fff'}
                  />
                </ThemedView>
              </ThemedView>

              <ThemedView style={styles.inputGroup}>
                <ThemedText style={styles.inputLabel}>Category</ThemedText>
                <ThemedView style={styles.categoryContainer}>
                  {PRODUCT_CATEGORIES.map((category) => (
                    <TouchableOpacity
                      key={category}
                      style={[
                        styles.categoryButton,
                        formData.category === category && { backgroundColor: colors.tint, borderColor: colors.tint },
                        { borderColor: colors.icon + '40' }
                      ]}
                      onPress={() => {
                        setFormData({ 
                          ...formData, 
                          category
                        });
                      }}
                    >
                      <ThemedText style={[
                        styles.categoryButtonText,
                        formData.category === category && { color: '#fff' }
                      ]}>
                        {category}
                      </ThemedText>
                    </TouchableOpacity>
                  ))}
                </ThemedView>
              </ThemedView>

              <ThemedView style={styles.formulasSection}>
                <ThemedText style={styles.inputLabel}>Calculation Formulas</ThemedText>
                {!formData.category && (
                  <ThemedText style={styles.formulasSectionHint}>
                    Please select a category first to see available formula labels.
                  </ThemedText>
                )}
                {formData.category && (
                  <ThemedText style={styles.formulasSectionHint}>
                    Add calculation formulas for each measurement type. Use &quot;length&quot; and &quot;width&quot; as variables.
                  </ThemedText>
                )}
                
                {formData.category && (
                  <ScrollView 
                    style={styles.predefinedFormulasScroll}
                    nestedScrollEnabled={true}
                    showsVerticalScrollIndicator={true}
                  >
                    <ThemedView style={styles.predefinedFormulasList}>
                      {/* Regular formula labels */}
                      {getFormulaLabelsByCategory(formData.category).map((label) => {
                        const existingFormula = formData.customFormulas.find(f => f.label === label);
                        const isShutter = label === 'תריס הזזה';
                        const isTaris = label === 'תריס';
                        
                        // For תריס הזזה, check if calculation formulas exist
                        let shutterFormulasExist = false;
                        if (isShutter) {
                          const shutterWidth = formData.customFormulas.find(f => f.label === 'תריס הזזה רוחב');
                          const shutterHeight = formData.customFormulas.find(f => f.label === 'תריס הזזה גובה');
                          shutterFormulasExist = !!(shutterWidth || shutterHeight);
                        }
                        
                        // For תריס, check if calculation formula exists
                        let tarisFormulaExists = false;
                        if (isTaris) {
                          const tarisCalc = formData.customFormulas.find(f => f.label === 'תריס חישוב');
                          tarisFormulaExists = !!tarisCalc;
                        }
                        
                        return (
                          <ThemedView key={label} style={[styles.predefinedFormulaItem, { borderColor: colors.icon + '40' }]}>
                            <ThemedView style={styles.predefinedFormulaContent}>
                              <ThemedText style={styles.predefinedFormulaLabel}>{label}</ThemedText>
                              {isShutter ? (
                                <ThemedView style={styles.shutterOptionContainer}>
                                  <ThemedText style={styles.shutterOptionLabel}>
                                    {shutterFormulasExist ? 'Calculation formulas set' : 'No formulas added'}
                                  </ThemedText>
                                  {shutterFormulasExist && (
                                    <ThemedView>
                                      <ThemedText style={styles.shutterMeasurementText}>
                                        2 formulas: רוחב, גובה
                                      </ThemedText>
                                    </ThemedView>
                                  )}
                                </ThemedView>
                              ) : isTaris ? (
                                <ThemedView style={styles.shutterOptionContainer}>
                                  <ThemedText style={styles.shutterOptionLabel}>
                                    {tarisFormulaExists ? 'Calculation formula set' : 'No formula added'}
                                  </ThemedText>
                                </ThemedView>
                              ) : (
                                <>
                                  {existingFormula ? (
                                    <ThemedText style={styles.predefinedFormulaValue}>{existingFormula.formula}</ThemedText>
                                  ) : (
                                    <ThemedText style={styles.predefinedFormulaPlaceholder}>No formula added</ThemedText>
                                  )}
                                </>
                              )}
                            </ThemedView>
                            <TouchableOpacity
                              style={[styles.predefinedFormulaButton, { backgroundColor: existingFormula ? colors.tint : '#fff' }]}
                              onPress={() => openAddFormulaModal(label)}
                            >
                              <IconSymbol 
                                name={existingFormula ? "pencil" : "plus"} 
                                size={16} 
                                color={existingFormula ? "#fff" : colors.text} 
                              />
                              <ThemedText style={[styles.predefinedFormulaButtonText, { color: existingFormula ? "#fff" : colors.text }]}>
                                {existingFormula ? 'Edit' : 'Add'}
                              </ThemedText>
                            </TouchableOpacity>
                            {existingFormula && (
                              <TouchableOpacity
                                style={styles.predefinedFormulaDeleteButton}
                                onPress={() => handleDeleteFormula(existingFormula.id)}
                              >
                                <IconSymbol name="trash" size={16} color="#d32f2f" />
                              </TouchableOpacity>
                            )}
                          </ThemedView>
                        );
                      })}
                      
                      {/* קייפ options: מצב 1, מצב 2 */}
                      {formData.category === 'קייפ' && KIP_OPTIONS.map((option) => {
                        const existingFormula = formData.customFormulas.find(f => f.label === option);
                        return (
                          <ThemedView key={option} style={[styles.predefinedFormulaItem, { borderColor: colors.icon + '40' }]}>
                            <ThemedView style={styles.predefinedFormulaContent}>
                              <ThemedText style={styles.predefinedFormulaLabel}>{option}</ThemedText>
                              {existingFormula ? (
                                <ThemedText style={styles.predefinedFormulaValue}>{existingFormula.formula}</ThemedText>
                              ) : (
                                <ThemedText style={styles.predefinedFormulaPlaceholder}>No formula added</ThemedText>
                              )}
                            </ThemedView>
                            <TouchableOpacity
                              style={[styles.predefinedFormulaButton, { backgroundColor: existingFormula ? colors.tint : '#fff' }]}
                              onPress={() => openAddFormulaModal(option)}
                            >
                              <IconSymbol 
                                name={existingFormula ? "pencil" : "plus"} 
                                size={16} 
                                color={existingFormula ? "#fff" : colors.text} 
                              />
                              <ThemedText style={[styles.predefinedFormulaButtonText, { color: existingFormula ? "#fff" : colors.text }]}>
                                {existingFormula ? 'Edit' : 'Add'}
                              </ThemedText>
                            </TouchableOpacity>
                            {existingFormula && (
                              <TouchableOpacity
                                style={styles.predefinedFormulaDeleteButton}
                                onPress={() => handleDeleteFormula(existingFormula.id)}
                              >
                                <IconSymbol name="trash" size={16} color="#d32f2f" />
                              </TouchableOpacity>
                            )}
                          </ThemedView>
                        );
                      })}
                      
                      {/* דלת options: 2, 3, 4 */}
                      {formData.category === 'דלת' && DOOR_OPTIONS.map((option) => {
                        const existingFormula = formData.customFormulas.find(f => f.label === option);
                        return (
                          <ThemedView key={option} style={[styles.predefinedFormulaItem, { borderColor: colors.icon + '40' }]}>
                            <ThemedView style={styles.predefinedFormulaContent}>
                              <ThemedText style={styles.predefinedFormulaLabel}>{option}</ThemedText>
                              {existingFormula ? (
                                <ThemedText style={styles.predefinedFormulaValue}>{existingFormula.formula}</ThemedText>
                              ) : (
                                <ThemedText style={styles.predefinedFormulaPlaceholder}>No formula added</ThemedText>
                              )}
                            </ThemedView>
                            <TouchableOpacity
                              style={[styles.predefinedFormulaButton, { backgroundColor: existingFormula ? colors.tint : '#fff' }]}
                              onPress={() => openAddFormulaModal(option)}
                            >
                              <IconSymbol 
                                name={existingFormula ? "pencil" : "plus"} 
                                size={16} 
                                color={existingFormula ? "#fff" : colors.text} 
                              />
                              <ThemedText style={[styles.predefinedFormulaButtonText, { color: existingFormula ? "#fff" : colors.text }]}>
                                {existingFormula ? 'Edit' : 'Add'}
                              </ThemedText>
                            </TouchableOpacity>
                            {existingFormula && (
                              <TouchableOpacity
                                style={styles.predefinedFormulaDeleteButton}
                                onPress={() => handleDeleteFormula(existingFormula.id)}
                              >
                                <IconSymbol name="trash" size={16} color="#d32f2f" />
                              </TouchableOpacity>
                            )}
                          </ThemedView>
                        );
                      })}
                    </ThemedView>
                </ScrollView>
                )}
              </ThemedView>

              <ThemedView style={styles.modalActions}>
                  <TouchableOpacity
                    style={[
                      styles.modalButton, 
                      { backgroundColor: colorScheme === 'dark' ? '#3a3a3a' : '#fff' }
                    ]}
                    onPress={closeModal}
                    disabled={isLoading}
                  >
                    <ThemedText style={styles.modalButtonText}>Cancel</ThemedText>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.modalButton, { backgroundColor: colors.tint, opacity: isLoading ? 0.6 : 1 }]}
                    onPress={handleSave}
                    disabled={isLoading}
                  >
                    <ThemedText style={[styles.modalButtonText, { color: '#fff' }]}>
                      {isLoading ? 'Saving...' : (editingProduct ? 'Update' : 'Add')}
                    </ThemedText>
                  </TouchableOpacity>
                </ThemedView>
              </ThemedView>
            </ScrollView>
      </SheetModal>

      {/* Formula Modal */}
      <SheetModal
        visible={formulaModalVisible}
        onClose={() => {
          setFormulaModalVisible(false);
          resetFormulaForm();
        }}
        title={editingFormula ? 'Edit Formula' : 'Add Formula'}
        size="large"
      >
        <ScrollView
          style={styles.modalScrollView}
          contentContainerStyle={styles.modalScrollContent}
          showsVerticalScrollIndicator
          nestedScrollEnabled
          keyboardShouldPersistTaps="handled"
        >
            <ThemedView style={styles.form}>
              <ThemedView style={styles.inputGroup}>
                <ThemedText style={styles.inputLabel}>Measurement Type</ThemedText>
                <ThemedView style={[styles.labelDisplay, { 
                  backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f5f5f5',
                  borderColor: colors.icon
                }]}>
                  <ThemedText style={[styles.labelDisplayText, { color: colors.text }]}>
                    {selectedLabel || 'Select a measurement type'}
                  </ThemedText>
                </ThemedView>
                {!selectedLabel && formData.category && (
                  <ScrollView style={styles.labelPickerScroll} nestedScrollEnabled>
                    <ThemedView style={styles.labelPicker}>
                      {getFormulaLabelsByCategory(formData.category).map((label: string) => (
                        <TouchableOpacity
                          key={label}
                          style={[styles.labelOption, { 
                            backgroundColor: colorScheme === 'dark' ? '#3a3a3a' : '#fff',
                            borderColor: colors.icon
                          }]}
                          onPress={() => {
                            setSelectedLabel(label);
                            const existing = formData.customFormulas.find(f => f.label === label);
                            if (existing) {
                              const isShutter = label === 'תריס הזזה';
                              const isTaris = label === 'תריס';
                              if (isShutter) {
                                // Check if shutter formulas exist
                                const shutterWidth = formData.customFormulas.find(f => f.label === 'תריס הזזה רוחב');
                                const shutterHeight = formData.customFormulas.find(f => f.label === 'תריס הזזה גובה');
                                
                                setFormulaData({ 
                                  formula: existing.formula, 
                                  shutterEnabled: existing.formula === 'yes',
                                  shutterWidth: shutterWidth?.formula || '',
                                  shutterHeight: shutterHeight?.formula || '',
                                  tarisEnabled: false,
                                  tarisFormula: '',
                                  profileNumber: '',
                                });
                              } else if (isTaris) {
                                // Check if תריס calculation formula exists
                                const tarisCalc = formData.customFormulas.find(f => f.label === 'תריס חישוב');
                                
                                setFormulaData({ 
                                  formula: existing.formula, 
                                  shutterEnabled: false,
                                  shutterWidth: '',
                                  shutterHeight: '',
                                  tarisEnabled: existing.formula === 'yes',
                                  tarisFormula: tarisCalc?.formula || '',
                                  profileNumber: '',
                                });
                              } else {
                                setFormulaData({ 
                                  formula: existing.formula, 
                                  shutterEnabled: false,
                                  shutterWidth: '',
                                  shutterHeight: '',
                                  tarisEnabled: false,
                                  tarisFormula: '',
                                  profileNumber: (existing as CustomFormula).profileNumber || '',
                                });
                              }
                              setEditingFormula(existing);
        } else {
          // No existing formula - use default if available
          const defaultFormula = getDefaultFormula(label);
          setFormulaData({ 
            formula: defaultFormula, 
            shutterEnabled: false,
            shutterWidth: '',
            shutterHeight: '',
            tarisEnabled: false,
            tarisFormula: '',
            profileNumber: DEFAULT_PROFILE_NUMBERS[label] ?? '',
          });
          setEditingFormula(null);
        }
                          }}
                        >
                          <ThemedText style={styles.labelOptionText}>{label}</ThemedText>
                        </TouchableOpacity>
                      ))}
                    </ThemedView>
                  </ScrollView>
                )}
              </ThemedView>

              {/* Special handling for תריס - available for all categories - only calculation formula */}
              {selectedLabel === 'תריס' ? (
                <ThemedView style={styles.inputGroup}>
                  <ThemedText style={styles.inputLabel}>תריס חישוב (Shutter Calculation) *</ThemedText>
                  <ThemedText style={[styles.inputHint, { color: colors.icon, marginBottom: 8 }]}>
                    Note: Yes/No selection will be done when adding measurements (for חלון category only)
                  </ThemedText>
                  <ThemedView style={styles.formulaInputContainer}>
                    <TextInput
                      ref={formulaInputRef}
                      style={[styles.input, styles.formulaInput, { 
                        color: colors.text, 
                        borderColor: colors.icon,
                        backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f5f5f5',
                        textAlign: 'left',
                      }]}
                      placeholder="e.g., length - 200, width + 50, (width - 30) / 2"
                      placeholderTextColor={colors.icon}
                      value={formulaData.tarisFormula}
                      onChangeText={(text) => {
                        setFormulaData({ ...formulaData, tarisFormula: text });
                        if (!isProgrammaticInsertRef.current) {
                          setFormulaSelection(null);
                        }
                      }}
                      onSelectionChange={(e) => {
                        const { start } = e.nativeEvent.selection;
                        setFormulaCursorPosition(start);
                        if (!isProgrammaticInsertRef.current) {
                          setFormulaSelection(null);
                        }
                      }}
                      selection={formulaSelection || undefined}
                      autoCapitalize="none"
                      autoCorrect={false}
                      keyboardType="default"
                    />
                  </ThemedView>
                  
                  {/* Quick Insert Buttons */}
                  <ThemedView style={styles.formulaButtonsContainer}>
                    <ThemedText style={styles.formulaButtonsLabel}>Quick Insert:</ThemedText>
                    <ThemedView style={styles.formulaButtonsRow}>
                      <TouchableOpacity
                        style={[styles.formulaInsertButton, { backgroundColor: colors.tint + '20', borderColor: colors.tint }]}
                        onPress={() => {
                          isProgrammaticInsertRef.current = true;
                          const insertText = 'length';
                          const newFormula = formulaData.tarisFormula.slice(0, formulaCursorPosition) + 
                                            insertText + 
                                            formulaData.tarisFormula.slice(formulaCursorPosition);
                          const newCursorPos = formulaCursorPosition + insertText.length;
                          setFormulaData({ ...formulaData, tarisFormula: newFormula });
                          setFormulaCursorPosition(newCursorPos);
                          setFormulaSelection({ start: newCursorPos, end: newCursorPos });
                          setTimeout(() => {
                            formulaInputRef.current?.focus();
                            isProgrammaticInsertRef.current = false;
                          }, 100);
                        }}
                      >
                        <ThemedText style={[styles.formulaInsertButtonText, { color: colors.tint }]}>length</ThemedText>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.formulaInsertButton, { backgroundColor: colors.tint + '20', borderColor: colors.tint }]}
                        onPress={() => {
                          isProgrammaticInsertRef.current = true;
                          const insertText = 'width';
                          const newFormula = formulaData.tarisFormula.slice(0, formulaCursorPosition) + 
                                            insertText + 
                                            formulaData.tarisFormula.slice(formulaCursorPosition);
                          const newCursorPos = formulaCursorPosition + insertText.length;
                          setFormulaData({ ...formulaData, tarisFormula: newFormula });
                          setFormulaCursorPosition(newCursorPos);
                          setFormulaSelection({ start: newCursorPos, end: newCursorPos });
                          setTimeout(() => {
                            formulaInputRef.current?.focus();
                            isProgrammaticInsertRef.current = false;
                          }, 100);
                        }}
                      >
                        <ThemedText style={[styles.formulaInsertButtonText, { color: colors.tint }]}>width</ThemedText>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.formulaOperatorButton, { backgroundColor: colorScheme === 'dark' ? '#3a3a3a' : '#fff' }]}
                        onPress={() => {
                          isProgrammaticInsertRef.current = true;
                          const insertText = '+';
                          const newFormula = formulaData.tarisFormula.slice(0, formulaCursorPosition) + 
                                            insertText + 
                                            formulaData.tarisFormula.slice(formulaCursorPosition);
                          const newCursorPos = formulaCursorPosition + insertText.length;
                          setFormulaData({ ...formulaData, tarisFormula: newFormula });
                          setFormulaCursorPosition(newCursorPos);
                          setFormulaSelection({ start: newCursorPos, end: newCursorPos });
                          setTimeout(() => {
                            formulaInputRef.current?.focus();
                            isProgrammaticInsertRef.current = false;
                          }, 100);
                        }}
                      >
                        <ThemedText style={styles.formulaOperatorButtonText}>+</ThemedText>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.formulaOperatorButton, { backgroundColor: colorScheme === 'dark' ? '#3a3a3a' : '#fff' }]}
                        onPress={() => {
                          isProgrammaticInsertRef.current = true;
                          const insertText = '-';
                          const newFormula = formulaData.tarisFormula.slice(0, formulaCursorPosition) + 
                                            insertText + 
                                            formulaData.tarisFormula.slice(formulaCursorPosition);
                          const newCursorPos = formulaCursorPosition + insertText.length;
                          setFormulaData({ ...formulaData, tarisFormula: newFormula });
                          setFormulaCursorPosition(newCursorPos);
                          setFormulaSelection({ start: newCursorPos, end: newCursorPos });
                          setTimeout(() => {
                            formulaInputRef.current?.focus();
                            isProgrammaticInsertRef.current = false;
                          }, 100);
                        }}
                      >
                        <ThemedText style={styles.formulaOperatorButtonText}>-</ThemedText>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.formulaOperatorButton, { backgroundColor: colorScheme === 'dark' ? '#3a3a3a' : '#fff' }]}
                        onPress={() => {
                          isProgrammaticInsertRef.current = true;
                          const insertText = '*';
                          const newFormula = formulaData.tarisFormula.slice(0, formulaCursorPosition) + 
                                            insertText + 
                                            formulaData.tarisFormula.slice(formulaCursorPosition);
                          const newCursorPos = formulaCursorPosition + insertText.length;
                          setFormulaData({ ...formulaData, tarisFormula: newFormula });
                          setFormulaCursorPosition(newCursorPos);
                          setFormulaSelection({ start: newCursorPos, end: newCursorPos });
                          setTimeout(() => {
                            formulaInputRef.current?.focus();
                            isProgrammaticInsertRef.current = false;
                          }, 100);
                        }}
                      >
                        <ThemedText style={styles.formulaOperatorButtonText}>×</ThemedText>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.formulaOperatorButton, { backgroundColor: colorScheme === 'dark' ? '#3a3a3a' : '#fff' }]}
                        onPress={() => {
                          isProgrammaticInsertRef.current = true;
                          const insertText = '/';
                          const newFormula = formulaData.tarisFormula.slice(0, formulaCursorPosition) + 
                                            insertText + 
                                            formulaData.tarisFormula.slice(formulaCursorPosition);
                          const newCursorPos = formulaCursorPosition + insertText.length;
                          setFormulaData({ ...formulaData, tarisFormula: newFormula });
                          setFormulaCursorPosition(newCursorPos);
                          setFormulaSelection({ start: newCursorPos, end: newCursorPos });
                          setTimeout(() => {
                            formulaInputRef.current?.focus();
                            isProgrammaticInsertRef.current = false;
                          }, 100);
                        }}
                      >
                        <ThemedText style={styles.formulaOperatorButtonText}>÷</ThemedText>
                      </TouchableOpacity>
                    </ThemedView>
                    <ThemedView style={styles.formulaButtonsRow}>
                      <TouchableOpacity
                        style={[styles.formulaOperatorButton, { backgroundColor: colorScheme === 'dark' ? '#3a3a3a' : '#fff' }]}
                        onPress={() => {
                          isProgrammaticInsertRef.current = true;
                          const insertText = '(';
                          const newFormula = formulaData.tarisFormula.slice(0, formulaCursorPosition) + 
                                            insertText + 
                                            formulaData.tarisFormula.slice(formulaCursorPosition);
                          const newCursorPos = formulaCursorPosition + insertText.length;
                          setFormulaData({ ...formulaData, tarisFormula: newFormula });
                          setFormulaCursorPosition(newCursorPos);
                          setFormulaSelection({ start: newCursorPos, end: newCursorPos });
                          setTimeout(() => {
                            formulaInputRef.current?.focus();
                            isProgrammaticInsertRef.current = false;
                          }, 100);
                        }}
                      >
                        <ThemedText style={styles.formulaOperatorButtonText}>(</ThemedText>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.formulaOperatorButton, { backgroundColor: colorScheme === 'dark' ? '#3a3a3a' : '#fff' }]}
                        onPress={() => {
                          isProgrammaticInsertRef.current = true;
                          const insertText = ')';
                          const newFormula = formulaData.tarisFormula.slice(0, formulaCursorPosition) + 
                                            insertText + 
                                            formulaData.tarisFormula.slice(formulaCursorPosition);
                          const newCursorPos = formulaCursorPosition + insertText.length;
                          setFormulaData({ ...formulaData, tarisFormula: newFormula });
                          setFormulaCursorPosition(newCursorPos);
                          setFormulaSelection({ start: newCursorPos, end: newCursorPos });
                          setTimeout(() => {
                            formulaInputRef.current?.focus();
                            isProgrammaticInsertRef.current = false;
                          }, 100);
                        }}
                      >
                        <ThemedText style={styles.formulaOperatorButtonText}>)</ThemedText>
                      </TouchableOpacity>
                    </ThemedView>
                  </ThemedView>
                  
                  <ThemedText style={styles.formulaHint}>
                    Click buttons above to insert variables and operators. Examples: length - 200, width + 50, (width - 30) / 2
                  </ThemedText>
                </ThemedView>
              ) : selectedLabel === 'תריס הזזה' && formData.category === 'חלון' ? (
                <ThemedView style={styles.inputGroup}>
                  <ThemedText style={styles.inputLabel}>תריס הזזה (Sliding Shutter) Formulas *</ThemedText>
                  <ThemedText style={[styles.inputHint, { color: colors.icon, marginBottom: 8 }]}>
                    Note: Yes/No selection will be done when adding measurements (for חלון category only). Set up calculation formulas here.
                  </ThemedText>
                  <>
                    <ThemedView style={styles.inputGroup}>
                      <ThemedText style={styles.inputLabel}>תריס הזזה רוחב (Shutter Width) *</ThemedText>
                        <TextInput
                          style={[styles.input, { 
                            color: colors.text, 
                            borderColor: colors.icon,
                            backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f5f5f5'
                          }]}
                          placeholder="e.g., width - 50, length - 100"
                          placeholderTextColor={colors.icon}
                          value={formulaData.shutterWidth}
                          onChangeText={(text) => setFormulaData({ ...formulaData, shutterWidth: text })}
                        />
                      </ThemedView>
                      <ThemedView style={styles.inputGroup}>
                        <ThemedText style={styles.inputLabel}>תריס הזזה גובה (Shutter Height) *</ThemedText>
                        <TextInput
                          style={[styles.input, { 
                            color: colors.text, 
                            borderColor: colors.icon,
                            backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f5f5f5'
                          }]}
                          placeholder="e.g., length - 50, width - 100"
                          placeholderTextColor={colors.icon}
                          value={formulaData.shutterHeight}
                          onChangeText={(text) => setFormulaData({ ...formulaData, shutterHeight: text })}
                        />
                      </ThemedView>
                    </>
                  </ThemedView>
              ) : (
                <ThemedView style={styles.inputGroup}>
                  <ThemedText style={styles.inputLabel}>Calculation Formula *</ThemedText>
                  <ThemedView style={styles.formulaInputContainer}>
                    <TextInput
                      ref={formulaInputRef}
                      style={[styles.input, styles.formulaInput, { 
                        color: colors.text, 
                        borderColor: colors.icon,
                        backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f5f5f5',
                        textAlign: 'left',
                      }]}
                      placeholder="e.g., length - 200, width + 50, (width - 30) / 2"
                      placeholderTextColor={colors.icon}
                      value={formulaData.formula}
                      onChangeText={(text) => {
                        setFormulaData({ ...formulaData, formula: text });
                        // If this is natural typing (not programmatic), don't interfere with cursor
                        if (!isProgrammaticInsertRef.current) {
                          setFormulaSelection(null); // Let React Native handle cursor
                        }
                      }}
                      onSelectionChange={(e) => {
                        const { start } = e.nativeEvent.selection;
                        setFormulaCursorPosition(start);
                        // Only update selection if we're not doing programmatic insert
                        if (!isProgrammaticInsertRef.current) {
                          setFormulaSelection(null);
                        }
                      }}
                      selection={formulaSelection || undefined}
                      autoCapitalize="none"
                      autoCorrect={false}
                      keyboardType="default"
                    />
                  </ThemedView>
                  
                  {PROFILE_NUMBER_LABELS.includes(selectedLabel as any) && (
                    <ThemedView style={styles.inputGroup}>
                      <ThemedText style={styles.inputLabel}>מספר מס פרופיל</ThemedText>
                      <TextInput
                        style={[styles.input, {
                          color: colors.text,
                          borderColor: colors.icon,
                          backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f5f5f5',
                        }]}
                        placeholder="מס פרופיל"
                        placeholderTextColor={colors.icon}
                        value={formulaData.profileNumber}
                        onChangeText={(text) => setFormulaData({ ...formulaData, profileNumber: text })}
                        autoCapitalize="none"
                        autoCorrect={false}
                      />
                    </ThemedView>
                  )}
                  
                  {/* Quick Insert Buttons */}
                <ThemedView style={styles.formulaButtonsContainer}>
                  <ThemedText style={styles.formulaButtonsLabel}>Quick Insert:</ThemedText>
                  <ThemedView style={styles.formulaButtonsRow}>
                    <TouchableOpacity
                      style={[styles.formulaInsertButton, { backgroundColor: colors.tint + '20', borderColor: colors.tint }]}
                      onPress={() => {
                        isProgrammaticInsertRef.current = true;
                        const insertText = 'length';
                        const newFormula = formulaData.formula.slice(0, formulaCursorPosition) + 
                                          insertText + 
                                          formulaData.formula.slice(formulaCursorPosition);
                        const newCursorPos = formulaCursorPosition + insertText.length;
                        setFormulaData({ ...formulaData, formula: newFormula });
                        setFormulaCursorPosition(newCursorPos);
                        setFormulaSelection({ start: newCursorPos, end: newCursorPos });
                        // Focus the input and set cursor position
                        setTimeout(() => {
                          formulaInputRef.current?.focus();
                          isProgrammaticInsertRef.current = false;
                        }, 100);
                      }}
                    >
                      <ThemedText style={[styles.formulaInsertButtonText, { color: colors.tint }]}>length</ThemedText>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.formulaInsertButton, { backgroundColor: colors.tint + '20', borderColor: colors.tint }]}
                      onPress={() => {
                        isProgrammaticInsertRef.current = true;
                        const insertText = 'width';
                        const newFormula = formulaData.formula.slice(0, formulaCursorPosition) + 
                                          insertText + 
                                          formulaData.formula.slice(formulaCursorPosition);
                        const newCursorPos = formulaCursorPosition + insertText.length;
                        setFormulaData({ ...formulaData, formula: newFormula });
                        setFormulaCursorPosition(newCursorPos);
                        setFormulaSelection({ start: newCursorPos, end: newCursorPos });
                        setTimeout(() => {
                          formulaInputRef.current?.focus();
                          isProgrammaticInsertRef.current = false;
                        }, 100);
                      }}
                    >
                      <ThemedText style={[styles.formulaInsertButtonText, { color: colors.tint }]}>width</ThemedText>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.formulaOperatorButton, { backgroundColor: colorScheme === 'dark' ? '#3a3a3a' : '#fff' }]}
                      onPress={() => {
                        isProgrammaticInsertRef.current = true;
                        const insertText = '+';
                        const newFormula = formulaData.formula.slice(0, formulaCursorPosition) + 
                                          insertText + 
                                          formulaData.formula.slice(formulaCursorPosition);
                        const newCursorPos = formulaCursorPosition + insertText.length;
                        setFormulaData({ ...formulaData, formula: newFormula });
                        setFormulaCursorPosition(newCursorPos);
                        setFormulaSelection({ start: newCursorPos, end: newCursorPos });
                        setTimeout(() => {
                          formulaInputRef.current?.focus();
                          isProgrammaticInsertRef.current = false;
                        }, 100);
                      }}
                    >
                      <ThemedText style={styles.formulaOperatorButtonText}>+</ThemedText>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.formulaOperatorButton, { backgroundColor: colorScheme === 'dark' ? '#3a3a3a' : '#fff' }]}
                      onPress={() => {
                        isProgrammaticInsertRef.current = true;
                        const insertText = '-';
                        const newFormula = formulaData.formula.slice(0, formulaCursorPosition) + 
                                          insertText + 
                                          formulaData.formula.slice(formulaCursorPosition);
                        const newCursorPos = formulaCursorPosition + insertText.length;
                        setFormulaData({ ...formulaData, formula: newFormula });
                        setFormulaCursorPosition(newCursorPos);
                        setFormulaSelection({ start: newCursorPos, end: newCursorPos });
                        setTimeout(() => {
                          formulaInputRef.current?.focus();
                          isProgrammaticInsertRef.current = false;
                        }, 100);
                      }}
                    >
                      <ThemedText style={styles.formulaOperatorButtonText}>-</ThemedText>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.formulaOperatorButton, { backgroundColor: colorScheme === 'dark' ? '#3a3a3a' : '#fff' }]}
                      onPress={() => {
                        isProgrammaticInsertRef.current = true;
                        const insertText = '*';
                        const newFormula = formulaData.formula.slice(0, formulaCursorPosition) + 
                                          insertText + 
                                          formulaData.formula.slice(formulaCursorPosition);
                        const newCursorPos = formulaCursorPosition + insertText.length;
                        setFormulaData({ ...formulaData, formula: newFormula });
                        setFormulaCursorPosition(newCursorPos);
                        setFormulaSelection({ start: newCursorPos, end: newCursorPos });
                        setTimeout(() => {
                          formulaInputRef.current?.focus();
                          isProgrammaticInsertRef.current = false;
                        }, 100);
                      }}
                    >
                      <ThemedText style={styles.formulaOperatorButtonText}>×</ThemedText>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.formulaOperatorButton, { backgroundColor: colorScheme === 'dark' ? '#3a3a3a' : '#fff' }]}
                      onPress={() => {
                        isProgrammaticInsertRef.current = true;
                        const insertText = '/';
                        const newFormula = formulaData.formula.slice(0, formulaCursorPosition) + 
                                          insertText + 
                                          formulaData.formula.slice(formulaCursorPosition);
                        const newCursorPos = formulaCursorPosition + insertText.length;
                        setFormulaData({ ...formulaData, formula: newFormula });
                        setFormulaCursorPosition(newCursorPos);
                        setFormulaSelection({ start: newCursorPos, end: newCursorPos });
                        setTimeout(() => {
                          formulaInputRef.current?.focus();
                          isProgrammaticInsertRef.current = false;
                        }, 100);
                      }}
                    >
                      <ThemedText style={styles.formulaOperatorButtonText}>÷</ThemedText>
                    </TouchableOpacity>
                  </ThemedView>
                  <ThemedView style={styles.formulaButtonsRow}>
                    <TouchableOpacity
                      style={[styles.formulaOperatorButton, { backgroundColor: colorScheme === 'dark' ? '#3a3a3a' : '#fff' }]}
                      onPress={() => {
                        isProgrammaticInsertRef.current = true;
                        const insertText = '(';
                        const newFormula = formulaData.formula.slice(0, formulaCursorPosition) + 
                                          insertText + 
                                          formulaData.formula.slice(formulaCursorPosition);
                        const newCursorPos = formulaCursorPosition + insertText.length;
                        setFormulaData({ ...formulaData, formula: newFormula });
                        setFormulaCursorPosition(newCursorPos);
                        setFormulaSelection({ start: newCursorPos, end: newCursorPos });
                        setTimeout(() => {
                          formulaInputRef.current?.focus();
                          isProgrammaticInsertRef.current = false;
                        }, 100);
                      }}
                    >
                      <ThemedText style={styles.formulaOperatorButtonText}>(</ThemedText>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.formulaOperatorButton, { backgroundColor: colorScheme === 'dark' ? '#3a3a3a' : '#fff' }]}
                      onPress={() => {
                        isProgrammaticInsertRef.current = true;
                        const insertText = ')';
                        const newFormula = formulaData.formula.slice(0, formulaCursorPosition) + 
                                          insertText + 
                                          formulaData.formula.slice(formulaCursorPosition);
                        const newCursorPos = formulaCursorPosition + insertText.length;
                        setFormulaData({ ...formulaData, formula: newFormula });
                        setFormulaCursorPosition(newCursorPos);
                        setFormulaSelection({ start: newCursorPos, end: newCursorPos });
                        setTimeout(() => {
                          formulaInputRef.current?.focus();
                          isProgrammaticInsertRef.current = false;
                        }, 100);
                      }}
                    >
                      <ThemedText style={styles.formulaOperatorButtonText}>)</ThemedText>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.formulaOperatorButton, { backgroundColor: colorScheme === 'dark' ? '#3a3a3a' : '#fff' }]}
                      onPress={() => {
                        isProgrammaticInsertRef.current = true;
                        const insertText = ' ';
                        const newFormula = formulaData.formula.slice(0, formulaCursorPosition) + 
                                          insertText + 
                                          formulaData.formula.slice(formulaCursorPosition);
                        const newCursorPos = formulaCursorPosition + insertText.length;
                        setFormulaData({ ...formulaData, formula: newFormula });
                        setFormulaCursorPosition(newCursorPos);
                        setFormulaSelection({ start: newCursorPos, end: newCursorPos });
                        setTimeout(() => {
                          formulaInputRef.current?.focus();
                          isProgrammaticInsertRef.current = false;
                        }, 100);
                      }}
                    >
                      <ThemedText style={styles.formulaOperatorButtonText}>Space</ThemedText>
                    </TouchableOpacity>
                  </ThemedView>
                </ThemedView>
                
                <ThemedText style={styles.formulaHint}>
                  Click buttons above to insert variables and operators. Examples: length - 200, width + 50, (width - 30) / 2
                </ThemedText>
                </ThemedView>
              )}

            <ThemedView style={styles.modalActions}>
                <TouchableOpacity
                  style={[
                    styles.modalButton, 
                    { backgroundColor: colorScheme === 'dark' ? '#3a3a3a' : '#fff' }
                  ]}
                  onPress={closeFormulaModal}
                >
                  <ThemedText style={styles.modalButtonText}>Cancel</ThemedText>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.modalButton, 
                    { backgroundColor: selectedLabel ? colors.tint : '#ccc' }
                  ]}
                  onPress={handleSaveFormula}
                  disabled={!selectedLabel}
                >
                  <ThemedText style={[styles.modalButtonText, { color: '#fff' }]}>
                    {editingFormula ? 'Update' : 'Add'}
                  </ThemedText>
                </TouchableOpacity>
            </ThemedView>
            </ThemedView>
        </ScrollView>
      </SheetModal>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  staffHint: { fontSize: 14, marginTop: 2, opacity: 0.9 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
    gap: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
  },
  title: {
    fontSize: isMobile ? 28 : 36,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: isMobile ? 12 : 14,
    paddingHorizontal: isMobile ? 20 : 24,
    borderRadius: 12,
    gap: 8,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 6,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  addButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  searchContainer: {
    flexDirection: 'row',
    paddingHorizontal: isMobile ? 12 : 20,
    paddingVertical: isMobile ? 10 : 12,
    gap: isMobile ? 8 : 12,
    alignItems: 'center',
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 16,
    minHeight: 48,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 18,
    paddingVertical: 0,
  },
  clearButton: {
    padding: 4,
    marginLeft: 8,
  },
  printButton: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  typeFilterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    paddingHorizontal: isMobile ? 12 : 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  typeFilterBtn: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  typeFilterBtnText: {
    fontSize: 16,
    fontWeight: '600',
  },
  windowSeriesLabel: {
    fontSize: 15,
    fontWeight: '600',
    alignSelf: 'center',
    marginRight: 4,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: isMobile ? 12 : 20,
    gap: isMobile ? 12 : 16,
    paddingBottom: isMobile ? 30 : 40,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: isMobile ? 60 : 80,
    paddingHorizontal: isMobile ? 24 : 40,
  },
  emptyText: {
    fontSize: isMobile ? 24 : 28,
    fontWeight: '700',
    marginTop: isMobile ? 20 : 24,
    letterSpacing: -0.3,
  },
  emptySubtext: {
    fontSize: isMobile ? 16 : 18,
    marginTop: isMobile ? 10 : 12,
    opacity: 0.6,
    textAlign: 'center',
  },
  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
  },
  categoryButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  productCard: {
    padding: isMobile ? 16 : 20,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: isMobile ? 12 : 16,
    gap: isMobile ? 12 : 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  productInfo: {
    gap: 12,
  },
  productTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 4,
  },
  productTitleTextBlock: {
    flex: 1,
    minWidth: 0,
  },
  capToggleColumn: {
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 2,
    minWidth: 72,
  },
  capToggleLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
    textAlign: 'center',
  },
  capToggleReadonly: {
    fontSize: 16,
    fontWeight: '600',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 4,
  },
  switchRowLabels: {
    flex: 1,
    paddingEnd: 8,
  },
  inputHint: {
    fontSize: 12,
    marginTop: 4,
    lineHeight: 16,
  },
  productRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  label: {
    fontSize: isMobile ? 15 : 16,
    fontWeight: '600',
    opacity: 0.65,
    letterSpacing: 0.2,
  },
  value: {
    fontSize: isMobile ? 17 : 18,
    fontWeight: '600',
    letterSpacing: 0.1,
  },
  priceText: {
    fontSize: isMobile ? 18 : 20,
    fontWeight: '700',
    color: '#0a7ea4',
    letterSpacing: 0.3,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    gap: 8,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  editButton: {
    backgroundColor: '#0a7ea4',
  },
  deleteButton: {
    backgroundColor: '#d32f2f',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  modalOverlay: {
    flex: 1,
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: isMobile ? 12 : 20,
  },
  modalContent: {
    borderRadius: isMobile ? 20 : 24,
    padding: isMobile ? 20 : 28,
    width: '100%',
    maxWidth: isMobile ? '100%' : 520,
    maxHeight: '90%',
    minHeight: isMobile ? 280 : 320,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.35,
        shadowRadius: 24,
      },
      android: {
        elevation: 24,
      },
    }),
  },
  modalScrollView: {
    flex: 1,
  },
  modalScrollContent: {
    flexGrow: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    opacity: 0.1,
  },
  form: {
    gap: 20,
  },
  inputGroup: {
    gap: 10,
  },
  inputLabel: {
    fontSize: 17,
    fontWeight: '600',
    letterSpacing: 0.2,
    marginBottom: 2,
  },
  formulaInputContainer: {},
  formulaInput: {
    textAlign: 'left',
    writingDirection: 'ltr' as any,
  },
  input: {
    borderWidth: 1.5,
    borderRadius: 12,
    padding: 16,
    fontSize: 18,
    minHeight: 52,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: 'rgba(128, 128, 128, 0.2)',
  },
  modalButton: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  formulasSection: {
    marginTop: 16,
    gap: 12,
  },
  formulasHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  addFormulaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    gap: 4,
  },
  addFormulaButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  noFormulasText: {
    fontSize: 12,
    opacity: 0.7,
    fontStyle: 'italic',
    padding: 8,
  },
  formulasList: {
    gap: 8,
  },
  formulaItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  formulaItemContent: {
    flex: 1,
    gap: 4,
  },
  formulaLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  formulaText: {
    fontSize: 14,
    opacity: 0.7,
    fontFamily: Typography.fontFamily,
  },
  formulaActions: {
    flexDirection: 'row',
    gap: 8,
  },
  formulaActionButton: {
    padding: 4,
  },
  formulaButtonsContainer: {
    marginTop: 12,
    gap: 8,
  },
  formulaButtonsLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  formulaButtonsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  formulaInsertButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1.5,
  },
  formulaInsertButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  formulaOperatorButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 6,
    minWidth: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  formulaOperatorButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  formulaHint: {
    fontSize: 11,
    opacity: 0.6,
    marginTop: 4,
    fontStyle: 'italic',
  },
  formulaCountText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0a7ea4',
  },
  viewFormulasButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    marginTop: 8,
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
  },
  viewFormulasButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  formulasPreview: {
    marginTop: 8,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    gap: 8,
  },
  formulasPreviewTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  formulaPreviewItem: {
    paddingVertical: 6,
    gap: 4,
  },
  formulaPreviewLabel: {
    fontSize: 13,
    fontWeight: '600',
    opacity: 0.8,
  },
  formulaPreviewFormula: {
    fontSize: 14,
    fontFamily: Typography.fontFamily,
    opacity: 0.7,
    marginLeft: 8,
  },
  formulasPreviewHint: {
    fontSize: 11,
    opacity: 0.6,
    fontStyle: 'italic',
    marginTop: 4,
  },
  formulasSectionHint: {
    fontSize: 12,
    opacity: 0.7,
    marginBottom: 12,
    fontStyle: 'italic',
  },
  predefinedFormulasScroll: {
    maxHeight: 300,
    marginTop: 8,
  },
  predefinedFormulasList: {
    gap: 8,
  },
  predefinedFormulaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    gap: 8,
  },
  predefinedFormulaContent: {
    flex: 1,
    gap: 4,
  },
  predefinedFormulaLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  predefinedFormulaValue: {
    fontSize: 14,
    fontFamily: Typography.fontFamily,
    opacity: 0.8,
  },
  predefinedFormulaPlaceholder: {
    fontSize: 12,
    opacity: 0.5,
    fontStyle: 'italic',
  },
  shutterOptionContainer: {
    gap: 8,
    marginTop: 8,
  },
  shutterOptionLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  shutterMeasurementText: {
    fontSize: 12,
    opacity: 0.7,
    marginTop: 4,
  },
  shutterToggleContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  shutterToggleButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterToggleText: {
    fontSize: 16,
    fontWeight: '600',
  },
  predefinedFormulaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    gap: 4,
  },
  predefinedFormulaButtonText: {
    fontSize: 12,
    fontWeight: '600',
  },
  predefinedFormulaDeleteButton: {
    padding: 4,
  },
  labelDisplay: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 8,
  },
  labelDisplayText: {
    fontSize: 16,
    fontWeight: '600',
  },
  labelPickerScroll: {
    maxHeight: 200,
  },
  labelPicker: {
    gap: 8,
  },
  labelOption: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  labelOptionText: {
    fontSize: 14,
    fontWeight: '500',
  },
});

