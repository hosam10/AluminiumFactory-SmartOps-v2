import { DashboardToolbar } from '@/components/dashboard-toolbar';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import {
  DOOR_OPTIONS,
  getFormulaLabelsByCategory,
  KIP_OPTIONS
} from '@/constants/formula-labels';
import { PRODUCT_CATEGORIES, type ProductCategory } from '@/constants/product-categories';
import { Colors } from '@/constants/theme';
import { useData } from '@/contexts/data-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { evaluateFormula } from '@/utils/formula-evaluator';
import React, { useState } from 'react';
import { Alert, Dimensions, FlatList, Modal, Platform, ScrollView, Share, StyleSheet, TextInput, TouchableOpacity } from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const isMobile = SCREEN_WIDTH < 768;

export default function MeasurementsScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { customers, orders, measurements, products, addMeasurement, updateMeasurement, deleteMeasurement, getOrderById, getCustomerById, isLoading: dataLoading, refreshData } = useData();
  const [isLoading, setIsLoading] = useState(false);
  const [expandedMeasurements, setExpandedMeasurements] = useState<Set<string>>(new Set());
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [selectedOrderId, setSelectedOrderId] = useState<string>('');
  const [modalVisible, setModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [customerPickerVisible, setCustomerPickerVisible] = useState(false);
  const [orderPickerVisible, setOrderPickerVisible] = useState(false);
  const [deleteConfirmModalVisible, setDeleteConfirmModalVisible] = useState(false);
  const [measurementToDelete, setMeasurementToDelete] = useState<string | null>(null);

  // Map calculation keys to predefined Hebrew labels
  // Helper function to get calculated values for a measurement
  // Only calculates values for formulas that have actual values (not empty)
  const getCalculatedValues = (measurement: any) => {
    const product = products.find(p => p.productName === measurement.productName);
    const length = parseFloat(measurement.length);
    const width = parseFloat(measurement.width);
    
    if (isNaN(length) || isNaN(width) || !product) {
      return {};
    }
    
    let calculatedValues: Record<string, number | string> = {};
    
    // Handle תריס הזזה from measurement data
    if (measurement.tarisHazaza) {
      calculatedValues['תריס הזזה'] = measurement.tarisHazaza;
      // If yes, calculate the formulas
      if (measurement.tarisHazaza === 'yes') {
        const shutterWidth = product.customFormulas?.find(f => f.label === 'תריס הזזה רוחב');
        const shutterHeight = product.customFormulas?.find(f => f.label === 'תריס הזזה גובה');
        
        if (shutterWidth?.formula) {
          try {
            const result = evaluateFormula(shutterWidth.formula, length, width);
            if (typeof result === 'number' && !isNaN(result) && isFinite(result)) {
              calculatedValues['תריס הזזה רוחב'] = result;
            }
          } catch {}
        }
        if (shutterHeight?.formula) {
          try {
            const result = evaluateFormula(shutterHeight.formula, length, width);
            if (typeof result === 'number' && !isNaN(result) && isFinite(result)) {
              calculatedValues['תריס הזזה גובה'] = result;
            }
          } catch {}
        }
      }
    }
    
    // Handle תריס from measurement data
    if (measurement.taris) {
      calculatedValues['תריס'] = measurement.taris;
      // If yes, calculate the תריס חישוב formula
      if (measurement.taris === 'yes') {
        const tarisCalc = product.customFormulas?.find(f => f.label === 'תריס חישוב');
        if (tarisCalc && tarisCalc.formula) {
          try {
            const result = evaluateFormula(tarisCalc.formula, length, width);
            if (typeof result === 'number' && !isNaN(result) && isFinite(result)) {
              calculatedValues['תריס חישוב'] = result;
            }
          } catch {
            // If evaluation fails, don't add value
          }
        }
      }
    }
    
    // Handle סוג תריס (only add if תריס is 'yes')
    if (measurement.taris === 'yes' && measurement.tarisType) {
      calculatedValues['סוג תריס'] = measurement.tarisType;
    }
    
    // Only calculate values for formulas that are defined and have values
    if (product.customFormulas && product.customFormulas.length > 0) {
      product.customFormulas.forEach(formula => {
        if (!formula.label) return;
        
        const formulaStr = formula.formula || '';
        const isFormulaEmpty = !formulaStr.trim() || formulaStr.trim() === 'no';
        
        // Skip תריס הזזה and תריס - they are handled separately from measurement data
        if (formula.label === 'תריס הזזה' || formula.label === 'תריס') {
          return;
        }
        
        // Calculate all other formulas (including תריס הזזה רוחב, תריס הזזה גובה)
        if (!isFormulaEmpty) {
          // Formula is not empty, try to evaluate it
          try {
            const result = evaluateFormula(formulaStr, length, width);
            if (typeof result === 'number' && !isNaN(result) && isFinite(result)) {
              calculatedValues[formula.label] = result;
            }
          } catch {
            // If evaluation fails, don't add value (will show '-' in table)
          }
        }
        // If formula is empty, don't calculate - leave it undefined (will show '-' in table)
      });
    }
    
    return calculatedValues;
  };

  // Print/Export function with table format - separate table for each category
  const handlePrint = async () => {
    try {
      // Group measurements by product category
      const measurementsByCategory: Record<string, typeof finalFilteredMeasurements> = {};
      
      finalFilteredMeasurements.forEach(measurement => {
        const product = products.find(p => p.productName === measurement.productName);
        const category = product?.category || 'אחר';
        
        if (!measurementsByCategory[category]) {
          measurementsByCategory[category] = [];
        }
        measurementsByCategory[category].push(measurement);
      });

      // Generate HTML table for better PDF formatting
      let htmlContent = `
        <!DOCTYPE html>
        <html dir="rtl" lang="he">
        <head>
          <meta charset="UTF-8">
          <title>Measurements Report</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              padding: 20px;
              direction: rtl;
              color: #000;
            }
            h1 {
              text-align: center;
              margin-bottom: 10px;
            }
            h2 {
              text-align: center;
              margin-top: 30px;
              margin-bottom: 10px;
              color: #0a7ea4;
              font-size: 18px;
            }
            .header-info {
              text-align: center;
              margin-bottom: 20px;
              color: #000;
            }
            .header-info p {
              color: #000;
              margin: 4px 0;
            }
            .header-info strong {
              color: #000;
              font-weight: bold;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 20px;
              margin-bottom: 30px;
              font-size: 12px;
            }
            th, td {
              border: 1px solid black;
              padding: 8px;
              text-align: center;
              color: #000;
            }
            th {
              background-color: #0a7ea4;
              color: white;
              font-weight: bold;
            }
            tr:nth-child(even) {
              background-color: #f9f9f9;
            }
            .product-name {
              font-weight: bold;
              text-align: right;
            }
          </style>
        </head>
        <body>
          <h1>דוח מדידות</h1>
          <div class="header-info">
            <p><strong>תאריך יצירה:</strong> ${new Date().toLocaleString('he-IL')}</p>
            ${selectedCustomer ? `<p><strong>לקוח:</strong> ${selectedCustomer.name}</p>` : ''}
            ${selectedOrder ? `<p><strong>הזמנה:</strong> ${selectedOrder.orderName}</p>` : ''}
            <p><strong>סה"כ מדידות:</strong> ${finalFilteredMeasurements.length}</p>
          </div>
      `;

      // Create a separate table for each category
      Object.keys(measurementsByCategory).forEach(category => {
        const categoryMeasurements = measurementsByCategory[category];
        
        // Get formula labels for this category
        const categoryLabels = getFormulaLabelsByCategory(category as any);
        const allCategoryLabels = new Set<string>();
        
        // Add predefined labels for this category
        categoryLabels.forEach(label => allCategoryLabels.add(label));
        
        // Add category-specific options
        if (category === 'קייפ') {
          KIP_OPTIONS.forEach(label => allCategoryLabels.add(label));
        } else if (category === 'דלת') {
          DOOR_OPTIONS.forEach(label => allCategoryLabels.add(label));
        }
        
        // Add 'תריס הזזה' and 'תריס' for חלון category (always show yes/no columns)
        if (category === 'חלון') {
          allCategoryLabels.add('תריס הזזה'); // yes/no
          allCategoryLabels.add('תריס'); // yes/no
        }
        
        // Also add any custom formula labels from products in this category
        // But only add calculation columns if the corresponding yes/no is 'yes'
        categoryMeasurements.forEach(measurement => {
          const product = products.find(p => p.productName === measurement.productName);
          if (product?.customFormulas && product.customFormulas.length > 0) {
            product.customFormulas.forEach(formula => {
              if (formula.label) {
                // Only add 'תריס הזזה רוחב' and 'תריס הזזה גובה' if 'תריס הזזה' is 'yes'
                if ((formula.label === 'תריס הזזה רוחב' || formula.label === 'תריס הזזה גובה')) {
                  if (measurement.tarisHazaza === 'yes') {
                    allCategoryLabels.add(formula.label);
                  }
                }
                // Only add 'תריס חישוב' if 'תריס' is 'yes'
                else if (formula.label === 'תריס חישוב') {
                  if (measurement.taris === 'yes') {
                    allCategoryLabels.add(formula.label);
                  }
                }
                // Add all other formulas
                else {
                  allCategoryLabels.add(formula.label);
                }
              }
            });
          }
          
          // Add 'סוג תריס' only if 'תריס' is 'yes'
          if (measurement.taris === 'yes' && measurement.tarisType) {
            allCategoryLabels.add('סוג תריס');
          }
        });
        
        // Define the desired order for formula labels
        const labelOrder = [
          'גובה הלגשות',
          'גובה זגג',
          'גובה רשת',
          'זווית',
          'מזוזה',
          'ע"ת',
          'צד+שולב',
          'רוחב הלגשות',
          'רוחב זגג',
          'רוחב רשת',
          'תריס הזזה', // yes/no
          'תריס הזזה גובה',
          'תריס הזזה רוחב',
          'תריס', // yes/no
          'תריס חישוב', // calculation (numeric)
          'סוג תריס', // אור/מקוצף
        ];
        
        // Don't filter out any labels - show all user choices
        const filteredLabels = Array.from(allCategoryLabels);
        
        // Sort formula labels according to the specified order
        const formulaLabels = filteredLabels.sort((a, b) => {
          const indexA = labelOrder.indexOf(a);
          const indexB = labelOrder.indexOf(b);
          
          // If both are in the order list, sort by their position
          if (indexA !== -1 && indexB !== -1) {
            return indexA - indexB;
          }
          // If only A is in the list, A comes first
          if (indexA !== -1) return -1;
          // If only B is in the list, B comes first
          if (indexB !== -1) return 1;
          // If neither is in the list, sort alphabetically
          return a.localeCompare(b);
        });
        
        // Add category title
        htmlContent += `<h2>${category}</h2>`;
        
        // Create table for this category
        htmlContent += `
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>מוצר</th>
                <th>רוחב</th>
                <th>אורך</th>
                ${formulaLabels.map(label => {
                  if (label === 'תריס הזזה') return '<th>תריס הזזה</th>'; // yes/no
                  if (label === 'תריס') return '<th>תריס</th>'; // yes/no
                  if (label === 'תריס חישוב') return '<th>תריס חישוב</th>'; // Calculation formula (numeric)
                  if (label === 'סוג תריס') return '<th>סוג התריס</th>'; // אור/מקוצף
                  return `<th>${label}</th>`;
                }).join('')}
              </tr>
            </thead>
            <tbody>
        `;

        categoryMeasurements.forEach((measurement, index) => {
          const calculatedValues = getCalculatedValues(measurement);
          const valueCells = formulaLabels.map(label => {
            const value = calculatedValues[label];
            // Special handling for תריס הזזה (yes/no) - show as text
            if (label === 'תריס הזזה' && (value === 'yes' || value === 'no')) {
              return `<td>${value}</td>`;
            }
            // Special handling for תריס (yes/no) - show as text
            if (label === 'תריס' && (value === 'yes' || value === 'no')) {
              return `<td>${value}</td>`;
            }
            // Special handling for סוג תריס - show as text
            if (label === 'סוג תריס') {
              return `<td>${value || '-'}</td>`;
            }
            // For numeric values (including תריס חישוב), format with 2 decimal places
            return `<td>${value !== undefined && typeof value === 'number' ? value.toFixed(2) : '-'}</td>`;
          }).join('');

          htmlContent += `
            <tr>
              <td>${index + 1}</td>
              <td class="product-name">${measurement.productName}</td>
              <td>${measurement.width}</td>
              <td>${measurement.length}</td>
              ${valueCells}
            </tr>
          `;
        });

        htmlContent += `
            </tbody>
          </table>
        `;
      });

      htmlContent += `
        </body>
        </html>
      `;

      if (Platform.OS === 'web') {
        try {
          const printWindow = window.open('', '_blank');
          if (printWindow) {
            printWindow.document.write(htmlContent);
            printWindow.document.close();
            // Wait a bit for content to load, then print
            setTimeout(() => {
              try {
                printWindow.print();
              } catch (printError) {
                console.warn('Print dialog error:', printError);
              }
            }, 250);
          }
        } catch (windowError) {
          console.warn('Window open error:', windowError);
          // Fallback: try to show content in current window
          Alert.alert('Info', 'Please allow popups to print the report');
        }
      } else {
        // For mobile, create a text version with separate tables for each category
        let textContent = 'דוח מדידות\n';
        textContent += '='.repeat(60) + '\n\n';
        textContent += `תאריך יצירה: ${new Date().toLocaleString('he-IL')}\n`;
        if (selectedCustomer) {
          textContent += `לקוח: ${selectedCustomer.name}\n`;
        }
        if (selectedOrder) {
          textContent += `הזמנה: ${selectedOrder.orderName}\n`;
        }
        textContent += `סה"כ מדידות: ${finalFilteredMeasurements.length}\n\n`;
        textContent += '='.repeat(60) + '\n\n';

        // Group measurements by category (same as HTML version)
        const measurementsByCategory: Record<string, typeof finalFilteredMeasurements> = {};
        
        finalFilteredMeasurements.forEach(measurement => {
          const product = products.find(p => p.productName === measurement.productName);
          const category = product?.category || 'אחר';
          
          if (!measurementsByCategory[category]) {
            measurementsByCategory[category] = [];
          }
          measurementsByCategory[category].push(measurement);
        });

        // Create a separate table for each category
        Object.keys(measurementsByCategory).forEach(category => {
          const categoryMeasurements = measurementsByCategory[category];
          
          // Get formula labels for this category
          const categoryLabels = getFormulaLabelsByCategory(category as any);
          const allCategoryLabels = new Set<string>();
          
          // Add predefined labels for this category
          categoryLabels.forEach(label => allCategoryLabels.add(label));
          
          // Add category-specific options
          if (category === 'קייפ') {
            KIP_OPTIONS.forEach(label => allCategoryLabels.add(label));
          } else if (category === 'דלת') {
            DOOR_OPTIONS.forEach(label => allCategoryLabels.add(label));
          }
          
          // Add 'תריס הזזה' and 'תריס' for חלון category (always show yes/no columns)
          if (category === 'חלון') {
            allCategoryLabels.add('תריס הזזה'); // yes/no
            allCategoryLabels.add('תריס'); // yes/no
          }
          
          // Also add any custom formula labels from products in this category
          // But only add calculation columns if the corresponding yes/no is 'yes'
          categoryMeasurements.forEach(measurement => {
            const product = products.find(p => p.productName === measurement.productName);
            if (product?.customFormulas && product.customFormulas.length > 0) {
              product.customFormulas.forEach(formula => {
                if (formula.label) {
                  // Only add 'תריס הזזה רוחב' and 'תריס הזזה גובה' if 'תריס הזזה' is 'yes'
                  if ((formula.label === 'תריס הזזה רוחב' || formula.label === 'תריס הזזה גובה')) {
                    if (measurement.tarisHazaza === 'yes') {
                      allCategoryLabels.add(formula.label);
                    }
                  }
                  // Only add 'תריס חישוב' if 'תריס' is 'yes'
                  else if (formula.label === 'תריס חישוב') {
                    if (measurement.taris === 'yes') {
                      allCategoryLabels.add(formula.label);
                    }
                  }
                  // Add all other formulas
                  else {
                    allCategoryLabels.add(formula.label);
                  }
                }
              });
            }
            
            // Add 'סוג תריס' only if 'תריס' is 'yes'
            if (measurement.taris === 'yes' && measurement.tarisType) {
              allCategoryLabels.add('סוג תריס');
            }
          });
        
        // Define the desired order for formula labels
        const labelOrder = [
          'גובה הלגשות',
          'גובה זגג',
          'גובה רשת',
          'זווית',
          'מזוזה',
          'ע"ת',
          'צד+שולב',
          'רוחב הלגשות',
          'רוחב זגג',
          'רוחב רשת',
          'תריס הזזה', // yes/no
          'תריס הזזה גובה',
          'תריס הזזה רוחב',
          'תריס', // yes/no
          'תריס חישוב', // calculation (numeric)
          'סוג תריס', // אור/מקוצף
        ];
        
        // Don't filter out any labels - show all user choices
        const filteredLabels = Array.from(allCategoryLabels);
        
        // Sort formula labels according to the specified order
        const formulaLabels = filteredLabels.sort((a, b) => {
          const indexA = labelOrder.indexOf(a);
          const indexB = labelOrder.indexOf(b);
          
          // If both are in the order list, sort by their position
          if (indexA !== -1 && indexB !== -1) {
            return indexA - indexB;
          }
          // If only A is in the list, A comes first
          if (indexA !== -1) return -1;
          // If only B is in the list, B comes first
          if (indexB !== -1) return 1;
          // If neither is in the list, sort alphabetically
          return a.localeCompare(b);
        });
        
        // Add category title
        textContent += `\n${category}\n`;
          textContent += '-'.repeat(60) + '\n\n';
          
          // Create table header
          textContent += '#' + '\t' + 'מוצר' + '\t' + 'רוחב' + '\t' + 'אורך' + '\t';
          textContent += formulaLabels.map(label => {
            if (label === 'תריס הזזה') return 'תריס הזזה'; // yes/no
            if (label === 'תריס') return 'תריס'; // yes/no
            if (label === 'תריס חישוב') return 'תריס חישוב'; // Calculation formula (numeric)
            if (label === 'סוג תריס') return 'סוג התריס'; // אור/מקוצף
            return label;
          }).join('\t') + '\n';
          textContent += '-'.repeat(60) + '\n';
          
          // Add rows
          categoryMeasurements.forEach((measurement, index) => {
            const calculatedValues = getCalculatedValues(measurement);
            const values = formulaLabels.map(label => {
              const value = calculatedValues[label];
              // Special handling for תריס הזזה (yes/no) - show as text
              if (label === 'תריס הזזה' && (value === 'yes' || value === 'no')) {
                return value;
              }
              // Special handling for תריס (yes/no) - show as text
              if (label === 'תריס' && (value === 'yes' || value === 'no')) {
                return value;
              }
              // Special handling for סוג תריס - show as text
              if (label === 'סוג תריס') {
                return value || '-';
              }
              // For numeric values (including תריס חישוב), format with 2 decimal places
              return value !== undefined && typeof value === 'number' ? value.toFixed(2) : '-';
            }).join('\t');
            
            textContent += `${index + 1}\t${measurement.productName}\t${measurement.width}\t${measurement.length}\t${values}\n`;
          });
          
          textContent += '\n';
        });

        await Share.share({
          message: textContent,
          title: 'Measurements Report',
        });
      }
    } catch {
      Alert.alert('Error', 'Failed to generate report');
    }
  };
  const [productPickerVisible, setProductPickerVisible] = useState(false);
  const [selectedProductCategory, setSelectedProductCategory] = useState<ProductCategory | ''>('');
  const [editingMeasurement, setEditingMeasurement] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    productName: '',
    width: '',
    length: '',
    tarisHazaza: '',
    taris: '',
    tarisType: '', // 'אור' or 'מקוצף'
  });

  const resetForm = () => {
    setFormData({
      productName: '',
      width: '',
      length: '',
      tarisHazaza: '',
      taris: '',
      tarisType: '',
    });
    setEditingMeasurement(null);
  };

  const openAddModal = () => {
    if (!selectedCustomerId) {
      Alert.alert('Error', 'Please select a customer first');
      return;
    }
    if (!selectedOrderId) {
      Alert.alert('Error', 'Please select an order first');
      return;
    }
    resetForm();
    setModalVisible(true);
  };

  const openEditModal = (measurementId: string) => {
    console.log('Edit button clicked for measurement:', measurementId);
    const measurement = measurements.find(m => m.id === measurementId);
    console.log('Found measurement:', measurement);
    if (measurement) {
      setFormData({
        productName: measurement.productName,
        width: measurement.width,
        length: measurement.length,
        tarisHazaza: measurement.tarisHazaza || '',
        taris: measurement.taris || '',
        tarisType: measurement.tarisType || '',
      });
      setEditingMeasurement(measurementId);
      setModalVisible(true);
      console.log('Edit modal opened');
    } else {
      console.error('Measurement not found:', measurementId);
      Alert.alert('Error', 'Measurement not found');
    }
  };

  const closeModal = () => {
    setModalVisible(false);
    resetForm();
    setCustomerPickerVisible(false);
    setOrderPickerVisible(false);
    setProductPickerVisible(false);
  };

  const handleSave = async () => {
    if (!formData.productName.trim() || !formData.width.trim() || 
        !formData.length.trim()) {
      Alert.alert('Error', 'Please fill in all required fields and select a product');
      return;
    }

    if (!selectedCustomerId) {
      Alert.alert('Error', 'Please select a customer first');
      return;
    }

    if (!selectedOrderId) {
      Alert.alert('Error', 'Please select an order first');
      return;
    }

    if (isNaN(parseFloat(formData.width)) || isNaN(parseFloat(formData.length))) {
      Alert.alert('Error', 'Width and length must be valid numbers');
      return;
    }

    if (products.length === 0) {
      Alert.alert('Error', 'Please add at least one product first');
      return;
    }

    setIsLoading(true);
    try {
      // Check if product is חלון category
      const selectedProduct = products.find(p => p.productName === formData.productName);
      const isWindowCategory = selectedProduct?.category === 'חלון';

      // Prepare measurement data with proper handling of taris fields
      const measurementData: any = {
        productName: formData.productName,
        width: formData.width,
        length: formData.length,
        notes: (formData as any).notes || '',
      };

      // Always include taris fields - they will be handled in updateMeasurement
      // If product is חלון category, use form values or 'no' as default
      if (isWindowCategory) {
        // Always include taris fields - use 'no' if not set, or the actual value
        // Make sure to send the actual value even if it's 'no'
        // Check if value is 'yes', otherwise send 'no'
        measurementData.tarisHazaza = (formData.tarisHazaza === 'yes') ? 'yes' : 'no';
        measurementData.taris = (formData.taris === 'yes') ? 'yes' : 'no';
        // Only include tarisType if תריס is 'yes'
        if (formData.taris === 'yes' && formData.tarisType && formData.tarisType.trim()) {
          measurementData.tarisType = formData.tarisType;
        } else {
          measurementData.tarisType = null;
        }
      } else {
        // If not חלון category, explicitly set to null to clear any existing values
        measurementData.tarisHazaza = null;
        measurementData.taris = null;
        measurementData.tarisType = null;
      }

      console.log('Saving measurement data:', measurementData);
      console.log('Form data values:', {
        tarisHazaza: formData.tarisHazaza,
        taris: formData.taris,
        tarisType: formData.tarisType,
        isWindowCategory,
      });

    if (editingMeasurement) {
      const measurement = measurements.find(m => m.id === editingMeasurement);
      if (measurement) {
        console.log('Updating measurement:', editingMeasurement);
        console.log('Measurement data to update:', measurementData);
        await updateMeasurement(editingMeasurement, {
          ...measurementData,
          orderId: measurement.orderId, // Keep original order when editing
        });
      } else {
        console.error('Measurement not found for editing:', editingMeasurement);
        Alert.alert('Error', 'Measurement not found');
        return;
      }
      Alert.alert('Success', 'Measurement updated successfully');
    } else {
      const newMeasurement = {
        id: Date.now().toString(),
        ...measurementData,
        orderId: selectedOrderId,
      };
      console.log('Adding new measurement:', newMeasurement);
      await addMeasurement(newMeasurement);
      Alert.alert('Success', 'Measurement added successfully');
    }
    closeModal();
    } catch (error: any) {
      Alert.alert('Error', error?.message || 'Failed to save measurement. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = (measurementId: string) => {
    console.log('Delete button clicked for measurement:', measurementId);
    setMeasurementToDelete(measurementId);
    setDeleteConfirmModalVisible(true);
  };

  const confirmDelete = async () => {
    if (!measurementToDelete) return;
    
    try {
      console.log('=== DELETE CONFIRMED ===');
      console.log('Measurement ID to delete:', measurementToDelete);
      console.log('ID type:', typeof measurementToDelete);
      setIsLoading(true);
      setDeleteConfirmModalVisible(false);
      
      await deleteMeasurement(measurementToDelete);
      console.log('✅ DeleteMeasurement completed, refreshing data...');
      
      // Refresh data to ensure UI is updated
      await refreshData();
      console.log('✅ Data refreshed');
      
      setMeasurementToDelete(null);
      Alert.alert('Success', 'Measurement deleted successfully');
    } catch (error: any) {
      console.error('❌ Error in delete handler:', error);
      console.error('Error message:', error?.message);
      console.error('Error stack:', error?.stack);
      Alert.alert('Error', error?.message || 'Failed to delete measurement. Please try again.');
    } finally {
      setIsLoading(false);
      console.log('Loading state set to false');
    }
  };

  const cancelDelete = () => {
    console.log('Delete cancelled');
    setDeleteConfirmModalVisible(false);
    setMeasurementToDelete(null);
  };

  const selectedCustomer = selectedCustomerId ? getCustomerById(selectedCustomerId) : null;
  const selectedOrder = selectedOrderId ? getOrderById(selectedOrderId) : null;
  
  // Filter orders by selected customer
  const customerOrders = selectedCustomerId 
    ? orders.filter(o => o.customerId === selectedCustomerId)
    : [];
  
  // Filter measurements by selected order (which must belong to selected customer)
  // Only show measurements when an order is selected
  let customerFilteredMeasurements: typeof measurements = [];
  
  if (selectedOrderId && selectedCustomerId) {
    // Verify that the selected order belongs to the selected customer
    const orderBelongsToCustomer = customerOrders.some(o => o.id === selectedOrderId);
    
    if (orderBelongsToCustomer) {
      // Filter measurements by the selected order
      customerFilteredMeasurements = measurements.filter(m => m.orderId === selectedOrderId);
    }
  }
  
  // Apply search filter
  const finalFilteredMeasurements = searchQuery
    ? customerFilteredMeasurements.filter((m) => {
        const query = searchQuery.toLowerCase();
        return (
          m.productName.toLowerCase().includes(query) ||
          m.width.toLowerCase().includes(query) ||
          m.length.toLowerCase().includes(query)
        );
      })
    : customerFilteredMeasurements;

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="title" style={styles.title}>Measurements</ThemedText>
        <TouchableOpacity
            style={[
            styles.addButton, 
            { 
              backgroundColor: (selectedCustomerId && selectedOrderId) ? colors.tint : '#ccc',
              opacity: (selectedCustomerId && selectedOrderId) ? 1 : 0.6,
            }
          ]}
          onPress={openAddModal}
          activeOpacity={0.8}
        >
          <IconSymbol name="plus" size={22} color="#fff" />
          <ThemedText style={styles.addButtonText}>Add Measurement</ThemedText>
        </TouchableOpacity>
      </ThemedView>

      <DashboardToolbar />

      {(dataLoading || isLoading) && (
        <ThemedView style={styles.loadingContainer}>
          <ThemedText style={styles.loadingText}>Loading measurements...</ThemedText>
        </ThemedView>
      )}

      {/* Customer Selection Section */}
      <ThemedView style={[styles.orderSelectionSection, { borderBottomColor: colors.icon + '40' }]}>
        <ThemedText style={styles.orderSelectionLabel}>Select Customer:</ThemedText>
        <TouchableOpacity
          style={[styles.orderSelector, { 
            borderColor: colors.icon,
            backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f5f5f5'
          }]}
          onPress={() => setCustomerPickerVisible(true)}
        >
          <ThemedText style={[styles.orderSelectorText, { color: selectedCustomerId ? colors.text : colors.icon }]}>
            {selectedCustomer ? selectedCustomer.name : 'Choose a customer...'}
          </ThemedText>
          <IconSymbol name="chevron.right" size={20} color={colors.icon} />
        </TouchableOpacity>
      </ThemedView>

      {/* Order Selection Section */}
      {selectedCustomerId && (
        <ThemedView style={[styles.orderSelectionSection, { borderBottomColor: colors.icon + '40' }]}>
          <ThemedText style={styles.orderSelectionLabel}>Select Order:</ThemedText>
          <TouchableOpacity
            style={[styles.orderSelector, { 
              borderColor: colors.icon,
              backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f5f5f5'
            }]}
            onPress={() => {
              if (customerOrders.length > 0) {
                setOrderPickerVisible(true);
              } else {
                Alert.alert('No Orders', 'This customer has no orders yet. Please add orders first.');
              }
            }}
          >
            <ThemedText style={[styles.orderSelectorText, { color: selectedOrderId ? colors.text : colors.icon }]}>
              {selectedOrder ? `${selectedOrder.orderName} (ID: ${selectedOrder.id})` : 'Choose an order...'}
            </ThemedText>
            <IconSymbol name="chevron.right" size={20} color={colors.icon} />
          </TouchableOpacity>
          {selectedOrder && (
            <ThemedView style={styles.orderInfo}>
              <ThemedText style={styles.orderInfoText}>
                Date: {selectedOrder.date} | Price: ₪{parseFloat(selectedOrder.price).toFixed(2)} | Status: {selectedOrder.status}
              </ThemedText>
            </ThemedView>
          )}
        </ThemedView>
      )}

      {selectedOrderId && (
        <ThemedView style={styles.searchContainer}>
          <ThemedView style={[styles.searchInputContainer, { borderColor: colors.icon + '40' }]}>
            <IconSymbol name="magnifyingglass" size={20} color={colors.icon} style={styles.searchIcon} />
            <TextInput
              style={[styles.searchInput, { color: colors.text }]}
              placeholder="Search measurements..."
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
            style={[styles.printButton, { backgroundColor: colors.tint }]}
            onPress={handlePrint}
          >
            <IconSymbol name="printer" size={20} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.printButton, { backgroundColor: colors.tint, marginLeft: 8 }]}
            onPress={refreshData}
            disabled={dataLoading || isLoading}
          >
            <IconSymbol name="arrow.triangle.2.circlepath" size={20} color="#fff" />
          </TouchableOpacity>
        </ThemedView>
      )}

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {!selectedCustomerId ? (
          <ThemedView style={styles.emptyContainer}>
            <IconSymbol name="person" size={64} color={colors.icon} />
            <ThemedText style={styles.emptyText}>Select a customer to view measurements</ThemedText>
            <ThemedText style={styles.emptySubtext}>
              {customers.length === 0 
                ? 'Please add at least one customer first'
                : 'Choose a customer from above to get started'}
            </ThemedText>
          </ThemedView>
        ) : !selectedOrderId ? (
          <ThemedView style={styles.emptyContainer}>
            <IconSymbol name="list.bullet" size={64} color={colors.icon} />
            <ThemedText style={styles.emptyText}>Select an order to view measurements</ThemedText>
            <ThemedText style={styles.emptySubtext}>
              {customerOrders.length === 0
                ? 'This customer has no orders yet. Please add an order first.'
                : 'Choose an order from above to view its measurements'}
            </ThemedText>
          </ThemedView>
        ) : finalFilteredMeasurements.length === 0 ? (
          <ThemedView style={styles.emptyContainer}>
            <IconSymbol name="ruler" size={64} color={colors.icon} />
            <ThemedText style={styles.emptyText}>No measurements found</ThemedText>
            <ThemedText style={styles.emptySubtext}>
              This order has no measurements yet. Tap &quot;Add Measurement&quot; to add measurements for this order.
            </ThemedText>
          </ThemedView>
        ) : (
          finalFilteredMeasurements.map((measurement) => {
            const product = products.find(p => p.productName === measurement.productName);
            
            const isExpanded = expandedMeasurements.has(measurement.id);
            
            // Use the getCalculatedValues function to get calculated values
            // This only calculates values for formulas that have actual values (not empty)
            const calculatedValues = getCalculatedValues(measurement);

            return (
              <ThemedView key={measurement.id} style={[styles.measurementCard, { borderColor: colors.icon + '40' }]}>
                <ThemedView style={styles.measurementInfo}>
                  <ThemedView style={styles.measurementRow}>
                    <ThemedText style={styles.label}>Product Name:</ThemedText>
                    <ThemedText style={styles.value}>{measurement.productName}</ThemedText>
                  </ThemedView>
                  <ThemedView style={styles.measurementRow}>
                    <ThemedText style={styles.label}>Width:</ThemedText>
                    <ThemedText style={[styles.value, styles.dimensionText]}>
                      {measurement.width}
                    </ThemedText>
                  </ThemedView>
                  <ThemedView style={styles.measurementRow}>
                    <ThemedText style={styles.label}>Length:</ThemedText>
                    <ThemedText style={[styles.value, styles.dimensionText]}>
                      {measurement.length}
                    </ThemedText>
                  </ThemedView>
                  {measurement.price && (
                    <ThemedView style={styles.measurementRow}>
                      <ThemedText style={styles.label}>Price:</ThemedText>
                      <ThemedText style={[styles.value, { color: colors.tint, fontWeight: '600' }]}>
                        ₪{parseFloat(measurement.price).toFixed(2)}
                      </ThemedText>
                    </ThemedView>
                  )}
                  {product?.category && (
                    <ThemedView style={styles.measurementRow}>
                      <ThemedText style={styles.label}>Category:</ThemedText>
                      <ThemedText style={[styles.value, styles.productTypeText]}>
                        {product.category}
                      </ThemedText>
                    </ThemedView>
                  )}
                  {product?.customFormulas && product.customFormulas.length > 0 && (
                    <ThemedView style={styles.measurementRow}>
                      <ThemedText style={styles.label}>Calculation Type:</ThemedText>
                      <ThemedText style={[styles.value, styles.productTypeText]}>
                        CUSTOM ({product.customFormulas.length} formulas)
                      </ThemedText>
                    </ThemedView>
                  )}
                </ThemedView>

                {Object.keys(calculatedValues).length > 0 && (
                  <TouchableOpacity
                    style={styles.expandButton}
                    onPress={() => {
                      const newExpanded = new Set(expandedMeasurements);
                      if (isExpanded) {
                        newExpanded.delete(measurement.id);
                      } else {
                        newExpanded.add(measurement.id);
                      }
                      setExpandedMeasurements(newExpanded);
                    }}
                  >
                    <ThemedText style={[styles.expandButtonText, { color: colors.tint }]}>
                      {isExpanded ? 'Hide Calculations' : 'Show Calculations'}
                    </ThemedText>
                    <ThemedText style={{ color: colors.tint, fontSize: 16 }}>
                      {isExpanded ? '▼' : '▶'}
                    </ThemedText>
                  </TouchableOpacity>
                )}

                {isExpanded && Object.keys(calculatedValues).length > 0 && (
                  <ThemedView style={[styles.calculationsContainer, { borderColor: colors.icon + '40' }]}>
                    <ThemedText style={styles.calculationsTitle}>Calculated Values:</ThemedText>
                    {Object.entries(calculatedValues).map(([key, value]) => (
                      <ThemedView key={key} style={styles.calculationRow}>
                        <ThemedText style={styles.calculationLabel}>
                          {key}:
                        </ThemedText>
                        <ThemedText style={[styles.calculationValue, { color: colors.tint }]}>
                          {typeof value === 'number' ? value.toFixed(2) : value}
                        </ThemedText>
                      </ThemedView>
                    ))}
                  </ThemedView>
                )}

                <ThemedView style={styles.actions}>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.editButton]}
                    onPress={() => {
                      console.log('Edit button pressed for measurement:', measurement.id);
                      openEditModal(measurement.id);
                    }}
                    activeOpacity={0.7}
                  >
                    <IconSymbol name="pencil" size={20} color="#fff" />
                    <ThemedText style={styles.actionButtonText}>Edit</ThemedText>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.deleteButton]}
                    onPress={() => {
                      console.log('Delete button pressed for measurement:', measurement.id);
                      handleDelete(measurement.id);
                    }}
                    activeOpacity={0.7}
                  >
                    <IconSymbol name="trash" size={20} color="#fff" />
                    <ThemedText style={styles.actionButtonText}>Delete</ThemedText>
                  </TouchableOpacity>
                </ThemedView>
              </ThemedView>
            );
          })
        )}
      </ScrollView>

      <Modal
        visible={modalVisible}
        animationType="fade"
        transparent={true}
        onRequestClose={closeModal}
      >
        <ThemedView style={styles.modalOverlay}>
          <ThemedView lightColor="#fff" darkColor={Colors.dark.background} style={styles.modalContent}>
            <ThemedView style={styles.modalHeader}>
              <ThemedText type="subtitle">
                {editingMeasurement ? 'Edit Measurement' : 'Add Measurement'}
              </ThemedText>
              <TouchableOpacity onPress={closeModal}>
                <IconSymbol name="xmark.circle.fill" size={28} color={colors.icon} />
              </TouchableOpacity>
            </ThemedView>

            <ScrollView 
              style={styles.modalScrollView}
              contentContainerStyle={styles.modalScrollContent}
              showsVerticalScrollIndicator={true}
              nestedScrollEnabled={true}
            >
              <ThemedView style={styles.form}>
              {selectedOrder && (
                <ThemedView style={[styles.selectedOrderInfo, { backgroundColor: colors.tint + '15' }]}>
                  <ThemedText style={[styles.selectedOrderInfoText, { color: colors.tint }]}>
                    Order: {selectedOrder.orderName} (ID: {selectedOrder.id})
                  </ThemedText>
                </ThemedView>
              )}

              <ThemedView style={styles.inputGroup}>
                <ThemedText style={styles.inputLabel}>Product Name *</ThemedText>
                <TouchableOpacity
                  style={[styles.input, styles.pickerButton, { 
                    borderColor: colors.icon,
                    backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f5f5f5'
                  }]}
                  onPress={() => setProductPickerVisible(true)}
                >
                  <ThemedText style={[styles.pickerText, { color: formData.productName ? colors.text : colors.icon }]}>
                    {formData.productName || 'Select Product'}
                  </ThemedText>
                  <IconSymbol name="chevron.right" size={20} color={colors.icon} />
                </TouchableOpacity>
              </ThemedView>

              <ThemedView style={styles.inputGroup}>
                <ThemedText style={styles.inputLabel}>Width *</ThemedText>
                <TextInput
                  style={[styles.input, { 
                    color: colors.text, 
                    borderColor: colors.icon,
                    backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f5f5f5'
                  }]}
                  placeholder="Enter width"
                  placeholderTextColor={colors.icon}
                  value={formData.width}
                  onChangeText={(text) => setFormData({ ...formData, width: text })}
                  keyboardType="decimal-pad"
                />
              </ThemedView>

              <ThemedView style={styles.inputGroup}>
                <ThemedText style={styles.inputLabel}>Length *</ThemedText>
                <TextInput
                  style={[styles.input, { 
                    color: colors.text, 
                    borderColor: colors.icon,
                    backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f5f5f5'
                  }]}
                  placeholder="Enter length"
                  placeholderTextColor={colors.icon}
                  value={formData.length}
                  onChangeText={(text) => setFormData({ ...formData, length: text })}
                  keyboardType="decimal-pad"
                />
              </ThemedView>

              {/* Show תריס הזזה and תריס questions only for חלון category */}
              {(() => {
                const selectedProduct = products.find(p => p.productName === formData.productName);
                if (selectedProduct?.category === 'חלון') {
                  return (
                    <>
                      <ThemedView style={styles.inputGroup}>
                        <ThemedText style={styles.inputLabel}>תריס הזזה (Sliding Shutter)</ThemedText>
                        <ThemedView style={styles.shutterToggleContainer}>
                          <TouchableOpacity
                            style={[
                              styles.shutterToggleButton,
                              { 
                                backgroundColor: formData.tarisHazaza === 'yes' ? colors.tint : (colorScheme === 'dark' ? '#3a3a3a' : '#e0e0e0'),
                                borderColor: colors.icon + '40'
                              }
                            ]}
                            onPress={() => setFormData({ ...formData, tarisHazaza: 'yes' })}
                          >
                            <ThemedText style={[styles.shutterToggleText, { color: formData.tarisHazaza === 'yes' ? '#fff' : colors.text }]}>
                              Yes
                            </ThemedText>
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={[
                              styles.shutterToggleButton,
                              { 
                                backgroundColor: formData.tarisHazaza === 'no' ? colors.tint : (colorScheme === 'dark' ? '#3a3a3a' : '#e0e0e0'),
                                borderColor: colors.icon + '40'
                              }
                            ]}
                            onPress={() => setFormData({ ...formData, tarisHazaza: 'no' })}
                          >
                            <ThemedText style={[styles.shutterToggleText, { color: formData.tarisHazaza === 'no' ? '#fff' : colors.text }]}>
                              No
                            </ThemedText>
                          </TouchableOpacity>
                        </ThemedView>
                      </ThemedView>

                      <ThemedView style={styles.inputGroup}>
                        <ThemedText style={styles.inputLabel}>תריס (Shutter)</ThemedText>
                        <ThemedView style={styles.shutterToggleContainer}>
                          <TouchableOpacity
                            style={[
                              styles.shutterToggleButton,
                              { 
                                backgroundColor: formData.taris === 'yes' ? colors.tint : (colorScheme === 'dark' ? '#3a3a3a' : '#e0e0e0'),
                                borderColor: colors.icon + '40'
                              }
                            ]}
                            onPress={() => {
                              console.log('Setting taris to yes');
                              setFormData({ ...formData, taris: 'yes' });
                            }}
                          >
                            <ThemedText style={[styles.shutterToggleText, { color: formData.taris === 'yes' ? '#fff' : colors.text }]}>
                              Yes
                            </ThemedText>
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={[
                              styles.shutterToggleButton,
                              { 
                                backgroundColor: formData.taris === 'no' ? colors.tint : (colorScheme === 'dark' ? '#3a3a3a' : '#e0e0e0'),
                                borderColor: colors.icon + '40'
                              }
                            ]}
                            onPress={() => setFormData({ ...formData, taris: 'no', tarisType: '' })}
                          >
                            <ThemedText style={[styles.shutterToggleText, { color: formData.taris === 'no' ? '#fff' : colors.text }]}>
                              No
                            </ThemedText>
                          </TouchableOpacity>
                        </ThemedView>
                      </ThemedView>

                      {/* Show תריס type selection only when תריס is 'yes' */}
                      {formData.taris === 'yes' && (
                        <ThemedView style={styles.inputGroup}>
                          <ThemedText style={styles.inputLabel}>סוג תריס (Shutter Type)</ThemedText>
                          <ThemedView style={styles.shutterToggleContainer}>
                            <TouchableOpacity
                              style={[
                                styles.shutterToggleButton,
                                { 
                                  backgroundColor: formData.tarisType === 'אור' ? colors.tint : (colorScheme === 'dark' ? '#3a3a3a' : '#e0e0e0'),
                                  borderColor: colors.icon + '40'
                                }
                              ]}
                              onPress={() => setFormData({ ...formData, tarisType: 'אור' })}
                            >
                              <ThemedText style={[styles.shutterToggleText, { color: formData.tarisType === 'אור' ? '#fff' : colors.text }]}>
                                אור (Light)
                              </ThemedText>
                            </TouchableOpacity>
                            <TouchableOpacity
                              style={[
                                styles.shutterToggleButton,
                                { 
                                  backgroundColor: formData.tarisType === 'מקוצף' ? colors.tint : (colorScheme === 'dark' ? '#3a3a3a' : '#e0e0e0'),
                                  borderColor: colors.icon + '40'
                                }
                              ]}
                              onPress={() => setFormData({ ...formData, tarisType: 'מקוצף' })}
                            >
                              <ThemedText style={[styles.shutterToggleText, { color: formData.tarisType === 'מקוצף' ? '#fff' : colors.text }]}>
                                מקוצף (Foamed)
                              </ThemedText>
                            </TouchableOpacity>
                          </ThemedView>
                        </ThemedView>
                      )}
                    </>
                  );
                }
                return null;
              })()}

              <ThemedView style={styles.modalActions}>
                <TouchableOpacity
                  style={[
                    styles.modalButton, 
                    { backgroundColor: colorScheme === 'dark' ? '#3a3a3a' : '#e0e0e0' }
                  ]}
                  onPress={closeModal}
                >
                  <ThemedText style={styles.modalButtonText}>Cancel</ThemedText>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, { backgroundColor: colors.tint }]}
                  onPress={handleSave}
                >
                  <ThemedText style={[styles.modalButtonText, { color: '#fff' }]}>
                    {editingMeasurement ? 'Update' : 'Add'}
                  </ThemedText>
                </TouchableOpacity>
              </ThemedView>
            </ThemedView>
            </ScrollView>
          </ThemedView>
        </ThemedView>
      </Modal>

      {/* Customer Picker Modal */}
      <Modal
        visible={customerPickerVisible}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setCustomerPickerVisible(false)}
      >
        <ThemedView style={styles.modalOverlay}>
          <ThemedView lightColor="#fff" darkColor={Colors.dark.background} style={styles.pickerModalContent}>
            <ThemedView style={styles.modalHeader}>
              <ThemedText type="subtitle">Select Customer</ThemedText>
              <TouchableOpacity onPress={() => setCustomerPickerVisible(false)}>
                <IconSymbol name="xmark.circle.fill" size={28} color={colors.icon} />
              </TouchableOpacity>
            </ThemedView>
            {(() => {
              const availableCustomers = customers.filter(c => c.availability === 'Available');
              return availableCustomers.length === 0 ? (
                <ThemedView style={styles.emptyPickerContainer}>
                  <ThemedText style={styles.emptyPickerText}>No available customers</ThemedText>
                  <ThemedText style={styles.emptyPickerSubtext}>Please add available customers first</ThemedText>
                </ThemedView>
              ) : (
                <FlatList
                  data={availableCustomers}
                  keyExtractor={(item) => item.id}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={[
                        styles.orderOption,
                        selectedCustomerId === item.id && { backgroundColor: colors.tint + '20' }
                      ]}
                      onPress={() => {
                        setSelectedCustomerId(item.id);
                        setSelectedOrderId(''); // Reset order selection when customer changes
                        setCustomerPickerVisible(false);
                      }}
                    >
                      <ThemedView>
                        <ThemedText style={styles.orderOptionText}>{item.name}</ThemedText>
                        <ThemedText style={styles.orderOptionSubtext}>Phone: {item.phone}</ThemedText>
                      </ThemedView>
                      {selectedCustomerId === item.id && (
                        <IconSymbol name="chevron.right" size={20} color={colors.tint} />
                      )}
                    </TouchableOpacity>
                  )}
                />
              );
            })()}
          </ThemedView>
        </ThemedView>
      </Modal>

      {/* Order Picker Modal */}
      <Modal
        visible={orderPickerVisible}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setOrderPickerVisible(false)}
      >
        <ThemedView style={styles.modalOverlay}>
          <ThemedView lightColor="#fff" darkColor={Colors.dark.background} style={styles.pickerModalContent}>
            <ThemedView style={styles.modalHeader}>
              <ThemedText type="subtitle">Select Order</ThemedText>
              <TouchableOpacity onPress={() => setOrderPickerVisible(false)}>
                <IconSymbol name="xmark.circle.fill" size={28} color={colors.icon} />
              </TouchableOpacity>
            </ThemedView>
            {(() => {
              const customerOrders = selectedCustomerId 
                ? orders.filter(o => o.customerId === selectedCustomerId)
                : [];
              
              return customerOrders.length === 0 ? (
                <ThemedView style={styles.emptyPickerContainer}>
                  <ThemedText style={styles.emptyPickerText}>No orders available</ThemedText>
                  <ThemedText style={styles.emptyPickerSubtext}>
                    {selectedCustomerId 
                      ? 'This customer has no orders yet. Please add orders first.'
                      : 'Please select a customer first'}
                  </ThemedText>
                </ThemedView>
              ) : (
                <FlatList
                  data={customerOrders}
                  keyExtractor={(item) => item.id}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={[
                        styles.orderOption,
                        selectedOrderId === item.id && { backgroundColor: colors.tint + '20' }
                      ]}
                      onPress={() => {
                        setSelectedOrderId(item.id);
                        setOrderPickerVisible(false);
                      }}
                    >
                      <ThemedView>
                        <ThemedText style={styles.orderOptionText}>{item.orderName}</ThemedText>
                        <ThemedText style={styles.orderOptionSubtext}>ID: {item.id}</ThemedText>
                      </ThemedView>
                      {selectedOrderId === item.id && (
                        <IconSymbol name="chevron.right" size={20} color={colors.tint} />
                      )}
                    </TouchableOpacity>
                  )}
                />
              );
            })()}
          </ThemedView>
        </ThemedView>
      </Modal>

      {/* Product Picker Modal */}
      <Modal
        visible={productPickerVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => {
          setProductPickerVisible(false);
          setSelectedProductCategory('');
        }}
      >
        <ThemedView style={styles.modalOverlay}>
          <ThemedView lightColor="#fff" darkColor={Colors.dark.background} style={styles.pickerModalContent}>
            <ThemedView style={styles.modalHeader}>
              <ThemedText type="subtitle">Select Product</ThemedText>
              <TouchableOpacity onPress={() => {
                setProductPickerVisible(false);
                setSelectedProductCategory('');
              }}>
                <IconSymbol name="xmark.circle.fill" size={28} color={colors.icon} />
              </TouchableOpacity>
            </ThemedView>
            
            {/* Category Selection */}
            <ThemedView style={styles.categoryFilterContainer}>
              <ThemedText style={styles.categoryFilterLabel}>Filter by Category:</ThemedText>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryFilterScroll}>
                <TouchableOpacity
                  style={[
                    styles.categoryFilterButton,
                    { 
                      backgroundColor: selectedProductCategory === '' ? colors.tint : (colorScheme === 'dark' ? '#3a3a3a' : '#e0e0e0'),
                      borderColor: colors.icon
                    }
                  ]}
                  onPress={() => setSelectedProductCategory('')}
                >
                  <ThemedText style={[
                    styles.categoryFilterButtonText,
                    { color: selectedProductCategory === '' ? '#fff' : colors.text }
                  ]}>
                    הכל (All)
                  </ThemedText>
                </TouchableOpacity>
                {PRODUCT_CATEGORIES.map((category) => (
                  <TouchableOpacity
                    key={category}
                    style={[
                      styles.categoryFilterButton,
                      { 
                        backgroundColor: selectedProductCategory === category ? colors.tint : (colorScheme === 'dark' ? '#3a3a3a' : '#e0e0e0'),
                        borderColor: colors.icon
                      }
                    ]}
                    onPress={() => setSelectedProductCategory(category)}
                  >
                    <ThemedText style={[
                      styles.categoryFilterButtonText,
                      { color: selectedProductCategory === category ? '#fff' : colors.text }
                    ]}>
                      {category}
                    </ThemedText>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </ThemedView>

            {/* Filtered Products List */}
            {(() => {
              // Filter products by selected category
              const filteredProducts = selectedProductCategory
                ? products.filter(p => p.category === selectedProductCategory)
                : products;

              return filteredProducts.length === 0 ? (
                <ThemedView style={styles.emptyPickerContainer}>
                  <ThemedText style={styles.emptyPickerText}>
                    {products.length === 0 
                      ? 'No products available'
                      : `No products in category "${selectedProductCategory}"`
                    }
                  </ThemedText>
                  <ThemedText style={styles.emptyPickerSubtext}>
                    {products.length === 0 
                      ? 'Please add products first'
                      : 'Try selecting a different category'
                    }
                  </ThemedText>
                </ThemedView>
              ) : (
                <FlatList
                  data={filteredProducts}
                  keyExtractor={(item) => item.id}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={[
                        styles.productOption,
                        formData.productName === item.productName && { backgroundColor: colors.tint + '20' }
                      ]}
                      onPress={() => {
                        setFormData({ ...formData, productName: item.productName });
                        setProductPickerVisible(false);
                        setSelectedProductCategory('');
                      }}
                    >
                      <ThemedView>
                        <ThemedText style={styles.productOptionText}>{item.productName}</ThemedText>
                        <ThemedText style={styles.productOptionSubtext}>
                          #{item.productNum} - ₪{parseFloat(item.price).toFixed(2)}
                          {item.category && ` - ${item.category}`}
                        </ThemedText>
                      </ThemedView>
                      {formData.productName === item.productName && (
                        <IconSymbol name="chevron.right" size={20} color={colors.tint} />
                      )}
                    </TouchableOpacity>
                  )}
                />
              );
            })()}
          </ThemedView>
        </ThemedView>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        visible={deleteConfirmModalVisible}
        animationType="fade"
        transparent={true}
        onRequestClose={cancelDelete}
      >
        <ThemedView style={styles.modalOverlay}>
          <ThemedView lightColor="#fff" darkColor={Colors.dark.background} style={styles.pickerModalContent}>
            <ThemedView style={styles.modalHeader}>
              <ThemedText type="subtitle">Delete Measurement</ThemedText>
              <TouchableOpacity onPress={cancelDelete}>
                <IconSymbol name="xmark.circle.fill" size={28} color={colors.icon} />
              </TouchableOpacity>
            </ThemedView>
            
            <ThemedView style={{ padding: 20 }}>
              {(() => {
                const measurement = measurementToDelete ? measurements.find(m => m.id === measurementToDelete) : null;
                const measurementInfo = measurement 
                  ? `${measurement.productName} (${measurement.width} x ${measurement.length})`
                  : `ID: ${measurementToDelete}`;
                
                return (
                  <>
                    <ThemedText style={{ fontSize: 16, marginBottom: 16, textAlign: 'center' }}>
                      Are you sure you want to delete this measurement?
                    </ThemedText>
                    <ThemedView style={{ 
                      backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f5f5f5', 
                      padding: 16, 
                      borderRadius: 8, 
                      marginBottom: 16 
                    }}>
                      <ThemedText style={{ fontSize: 14, fontWeight: '600', marginBottom: 8 }}>
                        Measurement Details:
                      </ThemedText>
                      <ThemedText style={{ fontSize: 14 }}>
                        {measurementInfo}
                      </ThemedText>
                    </ThemedView>
                    <ThemedText style={{ fontSize: 14, color: '#ff4444', textAlign: 'center', marginBottom: 20 }}>
                      This action cannot be undone.
                    </ThemedText>
                  </>
                );
              })()}
              
              <ThemedView style={styles.modalActions}>
                <TouchableOpacity
                  style={[
                    styles.modalButton, 
                    { backgroundColor: colorScheme === 'dark' ? '#3a3a3a' : '#e0e0e0' }
                  ]}
                  onPress={cancelDelete}
                >
                  <ThemedText style={styles.modalButtonText}>Cancel</ThemedText>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.modalButton, 
                    { backgroundColor: '#ff4444' }
                  ]}
                  onPress={confirmDelete}
                  disabled={isLoading}
                >
                  <ThemedText style={[styles.modalButtonText, { color: '#fff' }]}>
                    {isLoading ? 'Deleting...' : 'Accept / Confirm'}
                  </ThemedText>
                </TouchableOpacity>
              </ThemedView>
            </ThemedView>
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
  title: {
    fontSize: 32,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 24,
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
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  searchContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 12,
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
    fontSize: 16,
    paddingVertical: 0,
  },
  clearButton: {
    padding: 4,
    marginLeft: 8,
  },
  loadingContainer: {
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontSize: 16,
    opacity: 0.7,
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    gap: 12,
  },
  orderSelectionSection: {
    padding: 16,
    borderBottomWidth: 1,
    gap: 12,
  },
  orderSelectionLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  orderSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
  },
  orderSelectorText: {
    fontSize: 16,
    flex: 1,
  },
  orderInfo: {
    marginTop: 8,
  },
  orderInfoText: {
    fontSize: 14,
    opacity: 0.7,
  },
  selectedOrderInfo: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  selectedOrderInfoText: {
    fontSize: 14,
    fontWeight: '600',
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
  },
  emptySubtext: {
    fontSize: 14,
    marginTop: 8,
    opacity: 0.7,
    textAlign: 'center',
  },
  measurementCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
    gap: 12,
  },
  measurementInfo: {
    gap: 8,
  },
  measurementRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    opacity: 0.7,
  },
  value: {
    fontSize: 16,
    fontWeight: '500',
  },
  dimensionText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0a7ea4',
  },
  productTypeText: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    opacity: 0.8,
  },
  expandButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    marginTop: 8,
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
  },
  expandButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  calculationsContainer: {
    marginTop: 12,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    gap: 8,
  },
  calculationsTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
  },
  calculationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  calculationLabel: {
    fontSize: 14,
    fontWeight: '500',
    opacity: 0.7,
    flex: 1,
  },
  calculationValue: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
    borderRadius: 8,
    gap: 6,
  },
  editButton: {
    backgroundColor: '#0a7ea4',
  },
  deleteButton: {
    backgroundColor: '#d32f2f',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  modalScrollView: {
    flex: 1,
  },
  modalScrollContent: {
    flexGrow: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    borderRadius: isMobile ? 20 : 24,
    padding: isMobile ? 16 : 20,
    width: isMobile ? '100%' : '90%',
    maxWidth: isMobile ? '100%' : 520,
    maxHeight: '90%',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  pickerModalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '60%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.1)',
  },
  form: {
    gap: 16,
  },
  inputGroup: {
    gap: 8,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  pickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pickerText: {
    fontSize: 16,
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
    fontWeight: '500',
  },
  orderOptionSubtext: {
    fontSize: 12,
    opacity: 0.7,
    marginTop: 4,
  },
  productOption: {
    padding: 16,
    borderRadius: 8,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  productOptionText: {
    fontSize: 16,
    fontWeight: '500',
  },
  productOptionSubtext: {
    fontSize: 12,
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
    textAlign: 'center',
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
  categoryFilterContainer: {
    marginBottom: 16,
    gap: 8,
  },
  categoryFilterLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  categoryFilterScroll: {
    flexGrow: 0,
  },
  categoryFilterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
  },
  categoryFilterButtonText: {
    fontSize: 14,
    fontWeight: '500',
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
});
