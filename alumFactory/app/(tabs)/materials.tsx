import { DashboardToolbar } from '@/components/dashboard-toolbar';
import { LanguageSwitcher } from '@/components/language-switcher';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useData } from '@/contexts/data-context';
import { useLanguage } from '@/contexts/language-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useRouter } from 'expo-router';
import { evaluateFormula } from '@/utils/formula-evaluator';
import React, { useMemo, useState } from 'react';
import { Alert, Dimensions, Modal, Platform, ScrollView, Share, StyleSheet, TextInput, TouchableOpacity } from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const isMobile = SCREEN_WIDTH < 768;

interface MaterialItem {
  type: string;
  quantity: number; // in meters
  quantityInMt: number; // in מ"ט (1 מ"ט = 6 meters)
}

export default function MaterialsScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { orders, measurements, products, getOrderById, getCustomerById, isLoading } = useData();
  const { t, language } = useLanguage();
  const [selectedOrderId, setSelectedOrderId] = useState<string>('');
  const [orderPickerVisible, setOrderPickerVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [materialViewMode, setMaterialViewMode] = useState<'glass' | 'all'>('all');

  // Set RTL for Hebrew
  React.useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.documentElement.dir = language === 'he' ? 'rtl' : 'ltr';
      document.documentElement.lang = language;
    }
  }, [language]);

  // Convert meters to מ"ט (1 מ"ט = 6 meters)
  const metersToMt = (meters: number): number => {
    return meters / 6;
  };

  // Calculate materials for selected order
  const allMaterials = useMemo(() => {
    if (!selectedOrderId) return [];

    const orderMeasurements = measurements.filter(m => m.orderId === selectedOrderId);
    const materialsMap: Record<string, number> = {};

    orderMeasurements.forEach(measurement => {
      const product = products.find(p => p.productName === measurement.productName);
      if (!product) return;

      const width = parseFloat(measurement.width) || 0;
      const length = parseFloat(measurement.length) || 0;

      if (width <= 0 || length <= 0) return;

      // Convert mm to meters
      const widthMeters = width / 1000;
      const lengthMeters = length / 1000;

      // Calculate perimeter (for profiles/frames) - this is the total length needed
      const perimeterMeters = (widthMeters + lengthMeters) * 2;

      // Calculate area (for glass/sheets) - in square meters
      const areaMeters = widthMeters * lengthMeters;

      // Add materials based on product category and type
      if (product.category === 'חלון' || product.category === 'דלת') {
        // Main profile - use perimeter
        materialsMap['פרופיל ראשי'] = (materialsMap['פרופיל ראשי'] || 0) + perimeterMeters;
        
        // Glass - calculate using formulas if available, otherwise use simple area
        let glassArea = areaMeters; // Default to simple area calculation
        
        if (product.customFormulas && product.customFormulas.length > 0) {
          // Look for glass-related formulas
          const glassWidthFormula = product.customFormulas.find(f => 
            f.label && (f.label.includes('זכוכית רוחב') || f.label.includes('glasWidth') || f.label.toLowerCase().includes('glass width'))
          );
          const glassLengthFormula = product.customFormulas.find(f => 
            f.label && (f.label.includes('זכוכית אורך') || f.label.includes('glasLength') || f.label.toLowerCase().includes('glass length'))
          );

          // Calculate glass dimensions using formulas if available
          let glassWidth = width;
          let glassLength = length;
          
          if (glassWidthFormula && glassWidthFormula.formula) {
            try {
              const result = evaluateFormula(glassWidthFormula.formula, length, width);
              if (typeof result === 'number' && !isNaN(result) && isFinite(result) && result > 0) {
                glassWidth = result;
              }
            } catch (error) {
              // Use default if formula fails
            }
          }

          if (glassLengthFormula && glassLengthFormula.formula) {
            try {
              const result = evaluateFormula(glassLengthFormula.formula, length, width);
              if (typeof result === 'number' && !isNaN(result) && isFinite(result) && result > 0) {
                glassLength = result;
              }
            } catch (error) {
              // Use default if formula fails
            }
          }

          // Calculate glass area from calculated dimensions
          glassArea = (glassWidth / 1000) * (glassLength / 1000);
        }
        
        materialsMap['זכוכית'] = (materialsMap['זכוכית'] || 0) + glassArea;
      } else if (product.category === 'קייפ') {
        // For קייפ, use length
        materialsMap['פרופיל קייפ'] = (materialsMap['פרופיל קייפ'] || 0) + lengthMeters;
      } else {
        // Default: use perimeter for profiles
        materialsMap['פרופילים'] = (materialsMap['פרופילים'] || 0) + perimeterMeters;
      }

      // Add specific materials based on product name/number
      const productNameLower = measurement.productName.toLowerCase();
      const productNumLower = (product.productNum || '').toLowerCase();

      if (productNameLower.includes('7000') || productNumLower.includes('7000')) {
        materialsMap['פרופיל 7000'] = (materialsMap['פרופיל 7000'] || 0) + perimeterMeters;
      }
      if (productNameLower.includes('1700') || productNumLower.includes('1700')) {
        materialsMap['פרופיל 1700'] = (materialsMap['פרופיל 1700'] || 0) + perimeterMeters;
      }
      if (productNameLower.includes('7300') || productNumLower.includes('7300')) {
        materialsMap['פרופיל 7300'] = (materialsMap['פרופיל 7300'] || 0) + perimeterMeters;
      }
      if (productNameLower.includes('2000') || productNumLower.includes('2000')) {
        materialsMap['פרופיל 2000'] = (materialsMap['פרופיל 2000'] || 0) + perimeterMeters;
      }

      // Note: Glass is already calculated above for windows and doors, so we don't need to add it again here

      // Calculate materials from custom formulas
      if (product.customFormulas && product.customFormulas.length > 0) {
        product.customFormulas.forEach(formula => {
          if (!formula.label || !formula.formula) return;
          
          const formulaStr = formula.formula.trim();
          // Skip empty formulas, 'yes'/'no' values, and special cases
          if (!formulaStr || formulaStr === 'no' || formulaStr === 'yes') return;
          if (formula.label === 'תריס הזזה' || formula.label === 'תריס' || formula.label === 'סוג תריס') return;
          
          try {
            // Evaluate formula and convert from mm to meters
            const result = evaluateFormula(formulaStr, length, width);
            if (typeof result === 'number' && !isNaN(result) && isFinite(result) && result > 0) {
              // Convert mm to meters for length-based materials
              const resultInMeters = result / 1000;
              materialsMap[formula.label] = (materialsMap[formula.label] || 0) + resultInMeters;
            }
          } catch (error) {
            // Skip invalid formulas
            console.warn('Failed to evaluate formula:', formula.label, error);
          }
        });
      }
    });

    // Convert to array and calculate מ"ט
    return Object.entries(materialsMap)
      .map(([type, quantity]) => ({
        type,
        quantity, // in meters
        quantityInMt: metersToMt(quantity), // in מ"ט
      }))
      .sort((a, b) => a.type.localeCompare(b.type));
  }, [selectedOrderId, measurements, products]);

  // Calculate individual glass measurements for glass view using formulas from products
  const glassMeasurements = useMemo(() => {
    if (!selectedOrderId) return [];

    const orderMeasurements = measurements.filter(m => m.orderId === selectedOrderId);
    const glassItems: Array<{
      id: string;
      productName: string;
      width: number;
      length: number;
      widthMm: number;
      lengthMm: number;
      glassWidth: number;
      glassLength: number;
      areaMeters: number;
      areaMt: number;
    }> = [];

    orderMeasurements.forEach(measurement => {
      const product = products.find(p => p.productName === measurement.productName);
      if (!product) return;

      // Only include windows and doors (products that have glass)
      if (product.category !== 'חלון' && product.category !== 'דלת') return;

      const width = parseFloat(measurement.width) || 0;
      const length = parseFloat(measurement.length) || 0;

      if (width <= 0 || length <= 0) return;

      // Try to find glass formulas from customFormulas
      let glassWidth = width;
      let glassLength = length;

      if (product.customFormulas && product.customFormulas.length > 0) {
        // Look for glass-related formulas
        const glassWidthFormula = product.customFormulas.find(f => 
          f.label && (f.label.includes('זכוכית רוחב') || f.label.includes('glasWidth') || f.label.toLowerCase().includes('glass width'))
        );
        const glassLengthFormula = product.customFormulas.find(f => 
          f.label && (f.label.includes('זכוכית אורך') || f.label.includes('glasLength') || f.label.toLowerCase().includes('glass length'))
        );

        // Calculate glass dimensions using formulas if available
        if (glassWidthFormula && glassWidthFormula.formula) {
          try {
            const result = evaluateFormula(glassWidthFormula.formula, length, width);
            if (typeof result === 'number' && !isNaN(result) && isFinite(result) && result > 0) {
              glassWidth = result;
            }
          } catch (error) {
            console.warn('Failed to evaluate glass width formula:', error);
          }
        }

        if (glassLengthFormula && glassLengthFormula.formula) {
          try {
            const result = evaluateFormula(glassLengthFormula.formula, length, width);
            if (typeof result === 'number' && !isNaN(result) && isFinite(result) && result > 0) {
              glassLength = result;
            }
          } catch (error) {
            console.warn('Failed to evaluate glass length formula:', error);
          }
        }
      }

      // Convert mm to meters for area calculation
      const glassWidthMeters = glassWidth / 1000;
      const glassLengthMeters = glassLength / 1000;

      // Calculate area (for glass/sheets) - in square meters
      const areaMeters = glassWidthMeters * glassLengthMeters;

      glassItems.push({
        id: measurement.id,
        productName: measurement.productName,
        width: width / 1000, // Original width in meters (for display)
        length: length / 1000, // Original length in meters (for display)
        widthMm: width, // Original width in mm
        lengthMm: length, // Original length in mm
        glassWidth: glassWidth, // Calculated glass width in mm
        glassLength: glassLength, // Calculated glass length in mm
        areaMeters: areaMeters,
        areaMt: metersToMt(areaMeters),
      });
    });

    return glassItems;
  }, [selectedOrderId, measurements, products]);

  // Filter materials based on view mode
  const materials = useMemo(() => {
    if (materialViewMode === 'glass') {
      return allMaterials.filter(m => m.type === 'זכוכית');
    }
    return allMaterials;
  }, [allMaterials, materialViewMode]);

  // Filter orders based on search
  const filteredOrders = orders.filter((order) => {
    const customer = getCustomerById(order.customerId);
    const query = searchQuery.toLowerCase();
    return (
      order.orderName.toLowerCase().includes(query) ||
      order.date.toLowerCase().includes(query) ||
      (customer && customer.name.toLowerCase().includes(query))
    );
  });

  const selectedOrder = selectedOrderId ? getOrderById(selectedOrderId) : null;
  const selectedCustomer = selectedOrder ? getCustomerById(selectedOrder.customerId) : null;

  // Print function
  const handlePrint = async () => {
    if (!selectedOrder) {
      Alert.alert(language === 'he' ? 'שגיאה' : 'Error', t('materials.printError'));
      return;
    }

    try {
      const isHebrew = language === 'he';
      let content = isHebrew ? 'הזמנת חומרים\n' : 'Materials Order\n';
      content += '='.repeat(50) + '\n\n';
      content += `${isHebrew ? 'הזמנה' : 'Order'}: ${selectedOrder.orderName}\n`;
      content += `${isHebrew ? 'תאריך' : 'Date'}: ${selectedOrder.date}\n`;
      if (selectedCustomer) {
        content += `${isHebrew ? 'לקוח' : 'Customer'}: ${selectedCustomer.name}\n`;
        content += `${isHebrew ? 'טלפון' : 'Phone'}: ${selectedCustomer.phone}\n`;
        content += `${isHebrew ? 'כתובת' : 'Address'}: ${selectedCustomer.address}\n`;
      }
      content += `\n${isHebrew ? 'נוצר' : 'Created'}: ${new Date().toLocaleString(isHebrew ? 'he-IL' : 'en-US')}\n`;
      content += '\n' + '='.repeat(50) + '\n\n';
      const viewModeLabel = materialViewMode === 'glass' 
        ? (isHebrew ? 'רשימת זכוכית:\n' : 'Glass List:\n')
        : (isHebrew ? 'רשימת חומרים:\n' : 'Materials List:\n');
      content += viewModeLabel;
      content += '-'.repeat(50) + '\n\n';

      if (materialViewMode === 'glass') {
        // Glass view - show individual measurements
        if (glassMeasurements.length === 0) {
          content += isHebrew ? 'אין מדידות זכוכית להזמנה זו.\n' : 'No glass measurements for this order.\n';
        } else {
          content += isHebrew 
            ? '#\t\tמוצר\t\tרוחב זכוכית (מ"מ)\t\tאורך זכוכית (מ"מ)\t\tשטח (מ"ר)\t\tמ"ט\n'
            : '#\t\tProduct\t\tGlass Width (mm)\t\tGlass Length (mm)\t\tArea (m²)\t\tמ"ט\n';
          content += '-'.repeat(80) + '\n';
          
          glassMeasurements.forEach((item, index) => {
            const mtValue = item.areaMt % 1 === 0 
              ? item.areaMt.toString() 
              : item.areaMt.toFixed(1);
            content += `${index + 1}\t\t${item.productName}\t\t${item.glassWidth.toFixed(1)}\t\t${item.glassLength.toFixed(1)}\t\t${item.areaMeters.toFixed(2)} מ"ר\t\t${mtValue} מ"ט\n`;
          });

          const totalArea = glassMeasurements.reduce((sum, m) => sum + m.areaMeters, 0);
          const totalMt = glassMeasurements.reduce((sum, m) => sum + m.areaMt, 0);
          const totalMtValue = totalMt % 1 === 0 ? totalMt.toString() : totalMt.toFixed(1);
          content += '\n' + '-'.repeat(80) + '\n';
          content += isHebrew
            ? `סה"כ:\t\t\t\t\t\t${totalArea.toFixed(2)} מ"ר\t\t${totalMtValue} מ"ט\n`
            : `Total:\t\t\t\t\t\t${totalArea.toFixed(2)} m²\t\t${totalMtValue} מ"ט\n`;
        }
      } else {
        // All materials view
        if (materials.length === 0) {
          content += isHebrew ? 'אין חומרים להזמנה עבור הזמנה זו.\n' : 'No materials to order for this order.\n';
        } else {
          content += isHebrew 
            ? 'סוג חומר\t\tכמות (מ"ט)\t\tכמות (מטר)\n'
            : 'Material Type\t\tQuantity (מ"ט)\t\tQuantity (Meters)\n';
          content += '-'.repeat(50) + '\n';
          
          materials.forEach((material, index) => {
            const mtValue = material.quantityInMt % 1 === 0 
              ? material.quantityInMt.toString() 
              : material.quantityInMt.toFixed(1);
            content += `${index + 1}. ${material.type}\t\t${mtValue} מ"ט\t\t${material.quantity.toFixed(2)} מטר\n`;
          });

          const totalMt = materials.reduce((sum, m) => sum + m.quantityInMt, 0);
          const totalMeters = materials.reduce((sum, m) => sum + m.quantity, 0);
          const totalMtValue = totalMt % 1 === 0 ? totalMt.toString() : totalMt.toFixed(1);
          content += '\n' + '-'.repeat(50) + '\n';
          content += isHebrew
            ? `סה"כ:\t\t${totalMtValue} מ"ט\t\t${totalMeters.toFixed(2)} מטר\n`
            : `Total:\t\t${totalMtValue} מ"ט\t\t${totalMeters.toFixed(2)} Meters\n`;
        }
      }

      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        const printWindow = window.open('', '_blank');
        if (printWindow) {
          printWindow.document.write(`
            <html dir="rtl">
              <head>
                <title>הזמנת חומרים</title>
                <style>
                  body { font-family: Arial, sans-serif; padding: 20px; direction: rtl; }
                  pre { font-family: 'Courier New', monospace; white-space: pre-wrap; }
                </style>
              </head>
              <body>
                <pre>${content}</pre>
                <script>window.print();</script>
              </body>
            </html>
          `);
          printWindow.document.close();
        }
      } else {
        await Share.share({
          message: content,
          title: language === 'he' ? 'הזמנת חומרים' : 'Materials Order',
        });
      }
    } catch (error) {
      Alert.alert(
        language === 'he' ? 'שגיאה' : 'Error',
        language === 'he' ? 'נכשל ביצירת הדפסה' : 'Failed to generate print'
      );
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="title" style={styles.title}>{t('materials.title')}</ThemedText>
        <LanguageSwitcher />
      </ThemedView>

      <DashboardToolbar />

      <TouchableOpacity
        style={[styles.profileCatalogLink, { borderColor: colors.tint + '50', backgroundColor: colors.tint + '10' }]}
        onPress={() => router.push('/(tabs)/profile-catalog')}
      >
        <IconSymbol name="photo.stack" size={22} color={colors.tint} />
        <ThemedText style={[styles.profileCatalogLinkText, { color: colors.tint }]}>
          {language === 'he' ? 'קטלוג פרופילים – תמונות חתך' : 'Profile catalog – cross-section images'}
        </ThemedText>
      </TouchableOpacity>

      <ThemedView style={styles.searchContainer}>
        <ThemedView style={[styles.searchInputContainer, { borderColor: colors.icon + '40' }]}>
          <IconSymbol name="magnifyingglass" size={20} color={colors.icon} style={styles.searchIcon} />
          <TextInput
            style={[styles.searchInput, { color: colors.text, textAlign: language === 'he' ? 'right' : 'left' }]}
            placeholder={language === 'he' ? 'חפש הזמנות...' : 'Search orders...'}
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
      </ThemedView>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <ThemedView style={styles.orderSelector}>
          <ThemedText style={styles.sectionTitle}>{t('materials.selectOrder')}:</ThemedText>
          <TouchableOpacity
            style={[styles.orderButton, { 
              borderColor: colors.icon + '40',
              backgroundColor: selectedOrderId ? colors.tint + '10' : 'transparent'
            }]}
            onPress={() => setOrderPickerVisible(true)}
          >
            <ThemedText style={[styles.orderButtonText, { 
              color: selectedOrderId ? colors.tint : colors.icon 
            }]}>
              {selectedOrder ? `${selectedOrder.orderName} - ${selectedOrder.date}` : t('materials.selectOrderPlaceholder')}
            </ThemedText>
            <IconSymbol name="chevron.down" size={20} color={colors.icon} />
          </TouchableOpacity>
        </ThemedView>

        {selectedOrder && (
          <>
            <ThemedView style={styles.orderInfo}>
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

            {/* Material View Mode Selector */}
            <ThemedView style={styles.viewModeSelector}>
              <ThemedText style={styles.sectionTitle}>{language === 'he' ? 'סוג הזמנה:' : 'Order Type:'}</ThemedText>
              <ThemedView style={styles.viewModeButtons}>
                <TouchableOpacity
                  style={[
                    styles.viewModeButton,
                    {
                      backgroundColor: materialViewMode === 'glass' ? colors.tint : 'transparent',
                      borderColor: materialViewMode === 'glass' ? colors.tint : colors.icon + '40',
                    },
                  ]}
                  onPress={() => setMaterialViewMode('glass')}
                >
                  <IconSymbol 
                    name="square.stack.3d.up.fill" 
                    size={20} 
                    color={materialViewMode === 'glass' ? '#fff' : colors.icon} 
                  />
                  <ThemedText
                    style={[
                      styles.viewModeButtonText,
                      { color: materialViewMode === 'glass' ? '#fff' : colors.text },
                    ]}
                  >
                    {language === 'he' ? 'זכוכית' : 'Glass'}
                  </ThemedText>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.viewModeButton,
                    {
                      backgroundColor: materialViewMode === 'all' ? colors.tint : 'transparent',
                      borderColor: materialViewMode === 'all' ? colors.tint : colors.icon + '40',
                    },
                  ]}
                  onPress={() => setMaterialViewMode('all')}
                >
                  <IconSymbol 
                    name="cube.box.fill" 
                    size={20} 
                    color={materialViewMode === 'all' ? '#fff' : colors.icon} 
                  />
                  <ThemedText
                    style={[
                      styles.viewModeButtonText,
                      { color: materialViewMode === 'all' ? '#fff' : colors.text },
                    ]}
                  >
                    {language === 'he' ? 'כל החומרים' : 'All Materials'}
                  </ThemedText>
                </TouchableOpacity>
              </ThemedView>
            </ThemedView>
          </>
        )}

        {selectedOrder && materialViewMode === 'glass' && glassMeasurements.length > 0 && (
          <>
            <ThemedView style={styles.materialsHeader}>
              <ThemedText style={styles.sectionTitle}>{language === 'he' ? 'רשימת זכוכית - מדידות:' : 'Glass List - Measurements:'}</ThemedText>
              <TouchableOpacity
                style={[styles.printButton, { backgroundColor: colors.tint }]}
                onPress={handlePrint}
              >
                <IconSymbol name="printer" size={20} color="#fff" />
                <ThemedText style={styles.printButtonText}>{t('common.print')}</ThemedText>
              </TouchableOpacity>
            </ThemedView>

            <ThemedView style={styles.materialsTable}>
              <ThemedView style={styles.tableHeader}>
                <ThemedText style={[styles.tableHeaderText, { flex: 1 }]}>#</ThemedText>
                <ThemedText style={[styles.tableHeaderText, { flex: 2 }]}>{language === 'he' ? 'מוצר' : 'Product'}</ThemedText>
                <ThemedText style={[styles.tableHeaderText, { flex: 1.5 }]}>{language === 'he' ? 'רוחב זכוכית (מ"מ)' : 'Glass Width (mm)'}</ThemedText>
                <ThemedText style={[styles.tableHeaderText, { flex: 1.5 }]}>{language === 'he' ? 'אורך זכוכית (מ"מ)' : 'Glass Length (mm)'}</ThemedText>
                <ThemedText style={[styles.tableHeaderText, { flex: 1 }]}>{language === 'he' ? 'שטח (מ"ר)' : 'Area (m²)'}</ThemedText>
                <ThemedText style={[styles.tableHeaderText, { flex: 1 }]}>{t('materials.quantityMt')}</ThemedText>
              </ThemedView>

              {glassMeasurements.map((item, index) => (
                <ThemedView 
                  key={item.id} 
                  style={[
                    styles.tableRow,
                    { borderColor: colors.icon + '30' },
                    index % 2 === 0 && { backgroundColor: colors.tint + '05' }
                  ]}
                >
                  <ThemedText style={[styles.tableCell, { flex: 1, fontWeight: '600' }]}>{index + 1}</ThemedText>
                  <ThemedText style={[styles.tableCell, { flex: 2 }]}>{item.productName}</ThemedText>
                  <ThemedText style={[styles.tableCell, { flex: 1.5 }]}>{item.glassWidth.toFixed(1)}</ThemedText>
                  <ThemedText style={[styles.tableCell, { flex: 1.5 }]}>{item.glassLength.toFixed(1)}</ThemedText>
                  <ThemedText style={[styles.tableCell, { flex: 1 }]}>
                    {item.areaMeters.toFixed(2)} {language === 'he' ? 'מ"ר' : 'm²'}
                  </ThemedText>
                  <ThemedText style={[styles.tableCell, { flex: 1, fontWeight: '600' }]}>
                    {item.areaMt % 1 === 0 
                      ? `${item.areaMt} מ"ט` 
                      : `${item.areaMt.toFixed(1)} מ"ט`}
                  </ThemedText>
                </ThemedView>
              ))}

              <ThemedView style={[styles.tableFooter, { borderColor: colors.tint, backgroundColor: colors.tint + '10' }]}>
                <ThemedText style={[styles.tableFooterText, { flex: 6, fontWeight: '700' }]}>{t('materials.total')}:</ThemedText>
                <ThemedText style={[styles.tableFooterText, { flex: 1, fontWeight: '700', color: colors.tint }]}>
                  {(() => {
                    const totalArea = glassMeasurements.reduce((sum, m) => sum + m.areaMeters, 0);
                    return `${totalArea.toFixed(2)} ${language === 'he' ? 'מ"ר' : 'm²'}`;
                  })()}
                </ThemedText>
                <ThemedText style={[styles.tableFooterText, { flex: 1, fontWeight: '700', color: colors.tint }]}>
                  {(() => {
                    const totalMt = glassMeasurements.reduce((sum, m) => sum + m.areaMt, 0);
                    return totalMt % 1 === 0 ? `${totalMt} מ"ט` : `${totalMt.toFixed(1)} מ"ט`;
                  })()}
                </ThemedText>
              </ThemedView>
            </ThemedView>
          </>
        )}

        {selectedOrder && materialViewMode === 'all' && materials.length > 0 && (
          <>
            <ThemedView style={styles.materialsHeader}>
              <ThemedText style={styles.sectionTitle}>{t('materials.materialsList')}:</ThemedText>
              <TouchableOpacity
                style={[styles.printButton, { backgroundColor: colors.tint }]}
                onPress={handlePrint}
              >
                <IconSymbol name="printer" size={20} color="#fff" />
                <ThemedText style={styles.printButtonText}>{t('common.print')}</ThemedText>
              </TouchableOpacity>
            </ThemedView>

            <ThemedView style={styles.materialsTable}>
              <ThemedView style={styles.tableHeader}>
                <ThemedText style={[styles.tableHeaderText, { flex: 2 }]}>{t('materials.materialType')}</ThemedText>
                <ThemedText style={[styles.tableHeaderText, { flex: 1 }]}>{t('materials.quantityMt')}</ThemedText>
                <ThemedText style={[styles.tableHeaderText, { flex: 1 }]}>{t('materials.quantityMeters')}</ThemedText>
              </ThemedView>

              {materials.map((material, index) => (
                <ThemedView 
                  key={index} 
                  style={[
                    styles.tableRow,
                    { borderColor: colors.icon + '30' },
                    index % 2 === 0 && { backgroundColor: colors.tint + '05' }
                  ]}
                >
                  <ThemedText style={[styles.tableCell, { flex: 2 }]}>{material.type}</ThemedText>
                  <ThemedText style={[styles.tableCell, { flex: 1, fontWeight: '600' }]}>
                    {material.quantityInMt % 1 === 0 
                      ? `${material.quantityInMt} מ"ט` 
                      : `${material.quantityInMt.toFixed(1)} מ"ט`}
                  </ThemedText>
                  <ThemedText style={[styles.tableCell, { flex: 1 }]}>
                    {material.quantity.toFixed(2)} {language === 'he' ? 'מטר' : 'm'}
                  </ThemedText>
                </ThemedView>
              ))}

              <ThemedView style={[styles.tableFooter, { borderColor: colors.tint, backgroundColor: colors.tint + '10' }]}>
                <ThemedText style={[styles.tableFooterText, { flex: 2, fontWeight: '700' }]}>{t('materials.total')}:</ThemedText>
                <ThemedText style={[styles.tableFooterText, { flex: 1, fontWeight: '700', color: colors.tint }]}>
                  {(() => {
                    const totalMt = materials.reduce((sum, m) => sum + m.quantityInMt, 0);
                    return totalMt % 1 === 0 ? `${totalMt} מ"ט` : `${totalMt.toFixed(1)} מ"ט`;
                  })()}
                </ThemedText>
                <ThemedText style={[styles.tableFooterText, { flex: 1, fontWeight: '700', color: colors.tint }]}>
                  {materials.reduce((sum, m) => sum + m.quantity, 0).toFixed(2)} {language === 'he' ? 'מטר' : 'm'}
                </ThemedText>
              </ThemedView>
            </ThemedView>
          </>
        )}

        {selectedOrder && materialViewMode === 'glass' && glassMeasurements.length === 0 && (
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

        {selectedOrder && materialViewMode === 'all' && materials.length === 0 && (
          <ThemedView style={styles.emptyContainer}>
            <IconSymbol name="cube.box" size={64} color={colors.icon} />
            <ThemedText style={styles.emptyText}>{t('materials.noMaterials')}</ThemedText>
            <ThemedText style={styles.emptySubtext}>
              {t('materials.addMeasurements')}
            </ThemedText>
          </ThemedView>
        )}

        {!selectedOrder && (
          <ThemedView style={styles.emptyContainer}>
            <IconSymbol name="cube.box" size={64} color={colors.icon} />
            <ThemedText style={styles.emptyText}>{t('materials.selectOrderFirst')}</ThemedText>
            <ThemedText style={styles.emptySubtext}>
              {t('materials.clickToSelect')}
            </ThemedText>
          </ThemedView>
        )}
      </ScrollView>

      {/* Order Picker Modal */}
      <Modal
        visible={orderPickerVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setOrderPickerVisible(false)}
      >
        <ThemedView style={styles.modalOverlay}>
          <ThemedView lightColor="#fff" darkColor={Colors.dark.background} style={styles.pickerModalContent}>
            <ThemedView style={styles.modalHeader}>
              <ThemedText type="subtitle">{t('materials.selectOrder')}</ThemedText>
              <TouchableOpacity onPress={() => setOrderPickerVisible(false)}>
                <IconSymbol name="xmark.circle.fill" size={28} color={colors.icon} />
              </TouchableOpacity>
            </ThemedView>
            {filteredOrders.length === 0 ? (
              <ThemedView style={styles.emptyPickerContainer}>
                <ThemedText style={styles.emptyPickerText}>{t('orders.noOrders')}</ThemedText>
                <ThemedText style={styles.emptyPickerSubtext}>{t('orders.addFirst')}</ThemedText>
              </ThemedView>
            ) : (
              <ScrollView>
                {filteredOrders.map((order) => {
                  const customer = getCustomerById(order.customerId);
                  return (
                    <TouchableOpacity
                      key={order.id}
                      style={[
                        styles.orderOption,
                        selectedOrderId === order.id && { backgroundColor: colors.tint + '20' }
                      ]}
                      onPress={() => {
                        setSelectedOrderId(order.id);
                        setOrderPickerVisible(false);
                      }}
                    >
                      <ThemedView>
                        <ThemedText style={styles.orderOptionText}>{order.orderName}</ThemedText>
                        <ThemedText style={styles.orderOptionSubtext}>
                          {customer?.name || 'ללא לקוח'} • {order.date}
                        </ThemedText>
                      </ThemedView>
                      {selectedOrderId === order.id && (
                        <IconSymbol name="chevron.right" size={20} color={colors.tint} />
                      )}
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            )}
          </ThemedView>
        </ThemedView>
      </Modal>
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
    padding: 20,
    paddingTop: 60,
    paddingBottom: 16,
  },
  title: {
    marginBottom: 4,
  },
  profileCatalogLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: 20,
    marginBottom: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  profileCatalogLinkText: {
    fontSize: 18,
    fontWeight: '600',
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  searchInputContainer: {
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
    fontSize: 16,
    paddingVertical: 0,
    textAlign: 'right',
  },
  clearButton: {
    padding: 4,
    marginLeft: 8,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    gap: 20,
  },
  orderSelector: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  orderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1.5,
    borderRadius: 12,
    padding: 16,
    minHeight: 56,
  },
  orderButtonText: {
    fontSize: 16,
    fontWeight: '500',
  },
  orderInfo: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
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
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderTopWidth: 2,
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'flex-end',
  },
  pickerModalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.1)',
  },
  orderOption: {
    padding: 16,
    borderRadius: 8,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderOptionText: {
    fontSize: 16,
    fontWeight: '600',
  },
  orderOptionSubtext: {
    fontSize: 14,
    opacity: 0.7,
    marginTop: 4,
  },
  emptyPickerContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyPickerText: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  emptyPickerSubtext: {
    fontSize: 14,
    opacity: 0.7,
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
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  viewModeButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
