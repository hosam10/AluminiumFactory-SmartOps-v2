import { AdvancedWindowBuilder } from '@/components/advanced-window-builder';
import { DEFAULT_WINDOW_TYPES } from '@/constants/window-types';
import { DashboardToolbar } from '@/components/dashboard-toolbar';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { PREDEFINED_FORMULA_LABELS } from '@/constants/formula-labels';
import { Colors } from '@/constants/theme';
import { useData } from '@/contexts/data-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { evaluateFormula } from '@/utils/formula-evaluator';
import {
  calculateMeasurements,
  getProductTypeFromName
} from '@/utils/measurement-calculations';
import React, { useState } from 'react';
import { Alert, FlatList, Modal, Platform, ScrollView, Share, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';

export default function MeasurementsScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { customers, orders, measurements, products, addMeasurement, updateMeasurement, deleteMeasurement, getOrderById, getCustomerById } = useData();
  const [expandedMeasurements, setExpandedMeasurements] = useState<Set<string>>(new Set());
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [selectedOrderId, setSelectedOrderId] = useState<string>('');
  const [modalVisible, setModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [customerPickerVisible, setCustomerPickerVisible] = useState(false);
  const [customerSearchQuery, setCustomerSearchQuery] = useState('');
  const [orderPickerVisible, setOrderPickerVisible] = useState(false);
  const [advancedWindowModalVisible, setAdvancedWindowModalVisible] = useState(false);
  const [advancedWindowType, setAdvancedWindowType] = useState<string | null>(null);

  const hasProducts = (products?.length ?? 0) > 0;
  const windowTypeList = hasProducts ? products!.map((p) => ({ name: p.productName, num: p.productNum })) : DEFAULT_WINDOW_TYPES.map((name) => ({ name, num: '' }));

  // Map calculation keys to predefined Hebrew labels
  const mapCalculationKeyToLabel = (key: string): string | null => {
    const keyLower = key.toLowerCase();
    // Map calculation keys from measurement-calculations.ts to Hebrew labels
    const mapping: Record<string, string> = {
      // ע+ת משקוף - use tresLength (length-based calculation)
      'treslength': 'ע+ת משקוף',
      'treswidth': 'ע+ת משקוף',
      'mshkofwidth': 'ע+ת משקוף',
      'mshkoflength': 'ע+ת משקוף',
      'mzoza': 'מזוזה',
      'tsdsholev': 'צד+שולב',
      'sholev': 'צד+שולב',
      'up_down_knf': 'ע+ת כנף',
      'widthknf': 'ע+ת כנף',
      'lengthknf': 'ע+ת כנף',
      'knf_up_down': 'ע+ת כנף',
      'rshtwidth': 'רוחב רשת',
      'rshtlength': 'גובה רשת',
      'knfrsht_up_down': 'רוחב רשת',
      'knfrsht_tsd': 'גובה רשת',
      'hlbshotwidth': 'רוחב הלגשות',
      'hlbshotlength': 'גובה הלגשות',
      'glaswidth': 'רוחב זגג',
      'glaslength': 'גובה זגג',
    };
    
    // Try exact match first
    if (mapping[keyLower]) return mapping[keyLower];
    
    // Try partial matches
    for (const [calcKey, label] of Object.entries(mapping)) {
      if (keyLower.includes(calcKey) || calcKey.includes(keyLower)) {
        return label;
      }
    }
    
    return null;
  };

  // Helper function to get calculated values for a measurement
  const getCalculatedValues = (measurement: any) => {
    const product = products.find(p => p.productName === measurement.productName);
    const length = parseFloat(measurement.length);
    const width = parseFloat(measurement.width);
    
    let calculatedValues: Record<string, number> = {};
    
    if (product?.customFormulas && product.customFormulas.length > 0 && !isNaN(length) && !isNaN(width)) {
      // Use custom formulas - they already have Hebrew labels
      product.customFormulas.forEach(formula => {
        try {
          const result = evaluateFormula(formula.formula, length, width);
          if (typeof result === 'number' && !isNaN(result) && isFinite(result)) {
            calculatedValues[formula.label] = result;
          }
        } catch {
          // Ignore errors
        }
      });
    } else if (product) {
      const productType = getProductTypeFromName(product.productName, product.productNum);
      if (productType && !isNaN(length) && !isNaN(width)) {
        const calculated = calculateMeasurements(
          productType,
          length,
          width,
          measurement.id,
          measurement.orderId,
          selectedOrder?.orderName || '',
          measurement.productName
        );
        // Map calculated values to predefined Hebrew labels
        Object.keys(calculated).forEach(key => {
          if (!['measurement_id', 'order_id', 'order_name', 'product_name', 'length', 'width'].includes(key)) {
            const mappedLabel = mapCalculationKeyToLabel(key);
            if (mappedLabel) {
              // If label already exists, keep the first value (prioritize length-based for ע+ת משקוף)
              if (!calculatedValues[mappedLabel] || key.toLowerCase().includes('length')) {
                calculatedValues[mappedLabel] = calculated[key] as number;
              }
            }
          }
        });
      }
    }
    
    return calculatedValues;
  };

  // Print/Export function with table format
  const handlePrint = async () => {
    try {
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
            ${selectedOrder ? `<p><strong>הזמנה:</strong> ${selectedOrder.orderName}</p>` : ''}
            <p><strong>סה"כ מדידות:</strong> ${finalFilteredMeasurements.length}</p>
          </div>
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>מוצר</th>
                <th>רוחב</th>
                <th>אורך</th>
                ${PREDEFINED_FORMULA_LABELS.map(label => `<th>${label}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
      `;

      finalFilteredMeasurements.forEach((measurement, index) => {
        const calculatedValues = getCalculatedValues(measurement);
        const valueCells = PREDEFINED_FORMULA_LABELS.map(label => {
          const value = calculatedValues[label];
          return `<td>${value !== undefined ? value.toFixed(2) : '-'}</td>`;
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
        // For mobile, create a text version
        let textContent = 'דוח מדידות\n';
        textContent += '='.repeat(60) + '\n\n';
        textContent += `תאריך יצירה: ${new Date().toLocaleString('he-IL')}\n`;
        if (selectedOrder) {
          textContent += `הזמנה: ${selectedOrder.orderName}\n`;
        }
        textContent += `סה"כ מדידות: ${finalFilteredMeasurements.length}\n\n`;
        textContent += '-'.repeat(60) + '\n\n';

        // Create table header
        textContent += '#' + '\t' + 'מוצר' + '\t' + 'רוחב' + '\t' + 'אורך' + '\t';
        textContent += PREDEFINED_FORMULA_LABELS.join('\t') + '\n';
        textContent += '-'.repeat(60) + '\n';

        // Add rows
        finalFilteredMeasurements.forEach((measurement, index) => {
          const calculatedValues = getCalculatedValues(measurement);
          const values = PREDEFINED_FORMULA_LABELS.map(label => {
            const value = calculatedValues[label];
            return value !== undefined ? value.toFixed(2) : '-';
          }).join('\t');

          textContent += `${index + 1}\t${measurement.productName}\t${measurement.width}\t${measurement.length}\t${values}\n`;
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
  const [editingMeasurement, setEditingMeasurement] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    productName: '',
    width: '',
    length: '',
  });

  const resetForm = () => {
    setFormData({
      productName: '',
      width: '',
      length: '',
    });
    setEditingMeasurement(null);
  };

  const openAddModal = () => {
    if (!selectedOrderId) {
      Alert.alert('Error', 'Please select an order first');
      return;
    }
    resetForm();
    setModalVisible(true);
  };

  const openEditModal = (measurementId: string) => {
    const measurement = measurements.find(m => m.id === measurementId);
    if (measurement) {
      setFormData({
        productName: measurement.productName,
        width: measurement.width,
        length: measurement.length,
      });
      setEditingMeasurement(measurementId);
      setModalVisible(true);
    }
  };

  const closeModal = () => {
    setModalVisible(false);
    resetForm();
    setCustomerPickerVisible(false);
    setOrderPickerVisible(false);
    setProductPickerVisible(false);
  };

  const handleSave = () => {
    if (!formData.productName.trim() || !formData.width.trim() || 
        !formData.length.trim()) {
      Alert.alert('Error', 'Please fill in all required fields and select a product');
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

    if (editingMeasurement) {
      const measurement = measurements.find(m => m.id === editingMeasurement);
      if (measurement) {
        updateMeasurement(editingMeasurement, {
          ...formData,
          orderId: measurement.orderId, // Keep original order when editing
        });
      }
      Alert.alert('Success', 'Measurement updated successfully');
    } else {
      const newMeasurement = {
        id: Date.now().toString(),
        ...formData,
        orderId: selectedOrderId,
      };
      addMeasurement(newMeasurement);
      Alert.alert('Success', 'Measurement added successfully');
    }
    closeModal();
  };

  const handleDelete = (measurementId: string) => {
    Alert.alert(
      'Delete Measurement',
      'Are you sure you want to delete this measurement?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteMeasurement(measurementId);
            Alert.alert('Success', 'Measurement deleted successfully');
          },
        },
      ]
    );
  };

  const selectedCustomer = selectedCustomerId ? getCustomerById(selectedCustomerId) : null;
  const selectedOrder = selectedOrderId ? getOrderById(selectedOrderId) : null;
  
  // Filter orders by selected customer
  const customerOrders = selectedCustomerId 
    ? orders.filter(o => o.customerId === selectedCustomerId)
    : [];
  
  // Update filteredMeasurements to include search
  const orderFilteredMeasurements = selectedOrderId 
    ? measurements.filter(m => m.orderId === selectedOrderId)
    : measurements;
  
  const finalFilteredMeasurements = searchQuery
    ? orderFilteredMeasurements.filter((m) => {
        const query = searchQuery.toLowerCase();
        return (
          m.productName.toLowerCase().includes(query) ||
          m.width.toLowerCase().includes(query) ||
          m.length.toLowerCase().includes(query)
        );
      })
    : orderFilteredMeasurements;

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="title" style={styles.title}>Measurements</ThemedText>
        <View style={styles.headerButtons}>
          <TouchableOpacity
            style={[
              styles.addButtonSecondary,
              {
                borderColor: selectedOrderId ? colors.tint : colors.icon + '60',
                backgroundColor: selectedOrderId ? colors.tint + '18' : colors.icon + '15',
                opacity: selectedOrderId ? 1 : 0.6,
              },
            ]}
            onPress={() => selectedOrderId && setAdvancedWindowModalVisible(true)}
            activeOpacity={0.8}
            disabled={!selectedOrderId}
          >
            <IconSymbol name="square.on.square" size={20} color={selectedOrderId ? colors.tint : colors.icon} />
            <ThemedText style={[styles.addButtonTextSecondary, { color: selectedOrderId ? colors.tint : colors.icon }]}>
              הוספת חלון מתקדמת
            </ThemedText>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.addButton,
              {
                backgroundColor: selectedOrderId ? colors.tint : '#ccc',
                opacity: selectedOrderId ? 1 : 0.6,
              },
            ]}
            onPress={openAddModal}
            activeOpacity={0.8}
          >
            <IconSymbol name="plus" size={22} color="#fff" />
            <ThemedText style={styles.addButtonText}>Add Measurement</ThemedText>
          </TouchableOpacity>
        </View>
      </ThemedView>

      <DashboardToolbar />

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
                Date: {selectedOrder.date} | Price: ${parseFloat(selectedOrder.price).toFixed(2)} | Status: {selectedOrder.status}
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
        </ThemedView>
      )}

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {!selectedOrderId ? (
          <ThemedView style={styles.emptyContainer}>
            <IconSymbol name="ruler" size={64} color={colors.icon} />
            <ThemedText style={styles.emptyText}>Select an order to view measurements</ThemedText>
            <ThemedText style={styles.emptySubtext}>
              {orders.length === 0 
                ? 'Please add at least one order first'
                : 'Choose an order from above to get started'}
            </ThemedText>
          </ThemedView>
        ) : finalFilteredMeasurements.length === 0 ? (
          <ThemedView style={styles.emptyContainer}>
            <IconSymbol name="ruler" size={64} color={colors.icon} />
            <ThemedText style={styles.emptyText}>No measurements for this order</ThemedText>
            <ThemedText style={styles.emptySubtext}>
              {products.length === 0
                ? 'Please add at least one product first'
                : 'Tap "Add Measurement" to add measurements for this order'}
            </ThemedText>
          </ThemedView>
        ) : (
          finalFilteredMeasurements.map((measurement) => {
            const product = products.find(p => p.productName === measurement.productName);
            const productType = product 
              ? getProductTypeFromName(product.productName, product.productNum)
              : null;
            
            const isExpanded = expandedMeasurements.has(measurement.id);
            const length = parseFloat(measurement.length);
            const width = parseFloat(measurement.width);
            
            let calculatedValues: Record<string, number> = {};
            
            // Check if product has custom formulas first
            if (product?.customFormulas && product.customFormulas.length > 0 && !isNaN(length) && !isNaN(width)) {
              // Use custom formulas
              product.customFormulas.forEach(formula => {
                try {
                  const value = evaluateFormula(formula.formula, length, width);
                  calculatedValues[formula.label] = value;
                } catch (error) {
                  console.error('Error evaluating formula:', error);
                }
              });
            } else if (productType && !isNaN(length) && !isNaN(width)) {
              // Use predefined product type calculations
              const calculated = calculateMeasurements(
                productType,
                length,
                width,
                measurement.id,
                measurement.orderId,
                selectedOrder?.orderName || '',
                measurement.productName
              );
              // Remove base fields and get only calculated values
              Object.keys(calculated).forEach(key => {
                if (!['measurement_id', 'order_id', 'order_name', 'product_name', 'length', 'width'].includes(key)) {
                  calculatedValues[key] = calculated[key] as number;
                }
              });
            }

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
                        ${parseFloat(measurement.price).toFixed(2)}
                      </ThemedText>
                    </ThemedView>
                  )}
                  {productType && (
                    <ThemedView style={styles.measurementRow}>
                      <ThemedText style={styles.label}>Product Type:</ThemedText>
                      <ThemedText style={[styles.value, styles.productTypeText]}>
                        {productType.replace(/_/g, ' ').toUpperCase()}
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
                    onPress={() => openEditModal(measurement.id)}
                  >
                    <IconSymbol name="pencil" size={20} color="#fff" />
                    <ThemedText style={styles.actionButtonText}>Edit</ThemedText>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.deleteButton]}
                    onPress={() => handleDelete(measurement.id)}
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
        onRequestClose={() => { setCustomerPickerVisible(false); setCustomerSearchQuery(''); }}
      >
        <ThemedView style={styles.modalOverlay}>
          <ThemedView lightColor="#fff" darkColor={Colors.dark.background} style={styles.pickerModalContent}>
            <ThemedView style={styles.modalHeader}>
              <ThemedText type="subtitle">Select Customer</ThemedText>
              <TouchableOpacity onPress={() => { setCustomerPickerVisible(false); setCustomerSearchQuery(''); }}>
                <IconSymbol name="xmark.circle.fill" size={28} color={colors.icon} />
              </TouchableOpacity>
            </ThemedView>
            <ThemedView style={[styles.pickerSearchRow, { borderColor: colors.icon + '40', backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f5f5f5' }]}>
              <IconSymbol name="magnifyingglass" size={18} color={colors.icon} style={styles.pickerSearchIcon} />
              <TextInput
                style={[styles.pickerSearchInput, { color: colors.text }]}
                placeholder="Search by name or phone..."
                placeholderTextColor={colors.icon}
                value={customerSearchQuery}
                onChangeText={setCustomerSearchQuery}
                autoCorrect={false}
              />
              {customerSearchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setCustomerSearchQuery('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                  <IconSymbol name="xmark.circle.fill" size={18} color={colors.icon} />
                </TouchableOpacity>
              )}
            </ThemedView>
            {(() => {
              const availableCustomers = customers.filter(c => c.availability === 'Available');
              const q = customerSearchQuery.trim().toLowerCase();
              const filteredCustomers = q
                ? availableCustomers.filter((c) =>
                    c.name.toLowerCase().includes(q) ||
                    (c.phone && c.phone.toLowerCase().includes(q)) ||
                    (c.address && c.address.toLowerCase().includes(q))
                  )
                : availableCustomers;
              return availableCustomers.length === 0 ? (
                <ThemedView style={styles.emptyPickerContainer}>
                  <ThemedText style={styles.emptyPickerText}>No available customers</ThemedText>
                  <ThemedText style={styles.emptyPickerSubtext}>Please add available customers first</ThemedText>
                </ThemedView>
              ) : filteredCustomers.length === 0 ? (
                <ThemedView style={styles.emptyPickerContainer}>
                  <ThemedText style={styles.emptyPickerText}>No matches</ThemedText>
                  <ThemedText style={styles.emptyPickerSubtext}>Try a different search</ThemedText>
                </ThemedView>
              ) : (
                <FlatList
                  data={filteredCustomers}
                  keyExtractor={(item) => item.id}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={[
                        styles.orderOption,
                        selectedCustomerId === item.id && { backgroundColor: colors.tint + '20' }
                      ]}
                      onPress={() => {
                        setSelectedCustomerId(item.id);
                        setSelectedOrderId('');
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
        onRequestClose={() => setProductPickerVisible(false)}
      >
        <ThemedView style={styles.modalOverlay}>
          <ThemedView lightColor="#fff" darkColor={Colors.dark.background} style={styles.pickerModalContent}>
            <ThemedView style={styles.modalHeader}>
              <ThemedText type="subtitle">Select Product</ThemedText>
              <TouchableOpacity onPress={() => setProductPickerVisible(false)}>
                <IconSymbol name="xmark.circle.fill" size={28} color={colors.icon} />
              </TouchableOpacity>
            </ThemedView>
            {products.length === 0 ? (
              <ThemedView style={styles.emptyPickerContainer}>
                <ThemedText style={styles.emptyPickerText}>No products available</ThemedText>
                <ThemedText style={styles.emptyPickerSubtext}>Please add products first</ThemedText>
              </ThemedView>
            ) : (
              <FlatList
                data={products}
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
                    }}
                  >
                    <ThemedView>
                      <ThemedText style={styles.productOptionText}>{item.productName}</ThemedText>
                      <ThemedText style={styles.productOptionSubtext}>#{item.productNum} - ${parseFloat(item.price).toFixed(2)}</ThemedText>
                    </ThemedView>
                    {formData.productName === item.productName && (
                      <IconSymbol name="chevron.right" size={20} color={colors.tint} />
                    )}
                  </TouchableOpacity>
                )}
              />
            )}
          </ThemedView>
        </ThemedView>
      </Modal>

      {/* הוספת חלון מתקדמת */}
      <Modal
        visible={advancedWindowModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setAdvancedWindowModalVisible(false)}
      >
        <ThemedView style={[styles.modalOverlay, styles.advancedWindowModalOverlay]}>
          <ThemedView lightColor="#fff" darkColor={Colors.dark.background} style={[styles.advancedWindowModalContent, { direction: 'rtl' }]}>
            <ThemedView style={[styles.modalHeader, styles.advancedWindowModalHeaderFixed, { paddingHorizontal: 20 }]}>
              <ThemedText type="subtitle">הוספת חלון מתקדמת</ThemedText>
              <TouchableOpacity onPress={() => setAdvancedWindowModalVisible(false)}>
                <IconSymbol name="xmark.circle.fill" size={28} color={colors.icon} />
              </TouchableOpacity>
            </ThemedView>
            {/* 1. בחר מוצר (סוג חלון) – מציג את שמות המוצרים שיש לך */}
            <ThemedView style={[styles.advancedWindowTypeSection, styles.advancedWindowTypeSectionFixed, { borderColor: colors.icon + '40' }]}>
              <ThemedText type="subtitle" style={styles.advancedWindowTypeTitle}>
                1. בחר מוצר (סוג חלון)
              </ThemedText>
              <ThemedText style={styles.advancedWindowTypeSubtitle}>
                {hasProducts ? 'המוצרים שלך – בחר אחד:' : 'אין מוצרים במערכת. רשימת סוגים:'}
              </ThemedText>
              <View style={styles.advancedWindowTypeList}>
                {windowTypeList.map((item) => {
                  const { name, num } = item;
                  const isSelected = advancedWindowType === name;
                  return (
                    <TouchableOpacity
                      key={num ? `${num}-${name}` : name}
                      onPress={() => setAdvancedWindowType(name)}
                      style={[
                        styles.advancedWindowTypeChip,
                        {
                          borderColor: isSelected ? colors.tint : colors.icon + '60',
                          backgroundColor: isSelected ? colors.tint + '30' : colors.icon + '20',
                        },
                      ]}
                      activeOpacity={0.8}
                    >
                      {num ? (
                        <View style={styles.advancedWindowTypeChipContent}>
                          <ThemedText
                            style={[
                              styles.advancedWindowTypeChipText,
                              isSelected && { color: colors.tint, fontWeight: '700' },
                            ]}
                            numberOfLines={1}
                          >
                            {name}
                          </ThemedText>
                          <ThemedText
                            style={[
                              styles.advancedWindowTypeChipSubtext,
                              isSelected && { color: colors.tint },
                            ]}
                            numberOfLines={1}
                          >
                            #{num}
                          </ThemedText>
                        </View>
                      ) : (
                        <ThemedText
                          style={[
                            styles.advancedWindowTypeChipText,
                            isSelected && { color: colors.tint, fontWeight: '700' },
                          ]}
                          numberOfLines={1}
                        >
                          {name}
                        </ThemedText>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ThemedView>
            {/* גוף המודל גלילה – בחירת המוצר נשארת קבועה למעלה */}
            <ScrollView
              style={styles.advancedWindowModalBody}
              contentContainerStyle={styles.advancedWindowModalBodyContent}
              showsVerticalScrollIndicator={true}
              keyboardShouldPersistTaps="handled"
            >
              <AdvancedWindowBuilder selectedWindowType={advancedWindowType ?? undefined} />
            </ScrollView>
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
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  addButtonSecondary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 2,
    gap: 6,
  },
  addButtonTextSecondary: {
    fontSize: 14,
    fontWeight: '600',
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
  advancedWindowModalOverlay: {
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderRadius: 20,
    padding: 20,
    width: '90%',
    maxWidth: 520,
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
  pickerSearchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 8,
  },
  pickerSearchIcon: {
    marginRight: 8,
  },
  pickerSearchInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 4,
  },
  advancedWindowModalContent: {
    flexDirection: 'column',
    width: '100%',
    height: '88%',
    maxHeight: '90%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 0,
  },
  advancedWindowModalHeaderFixed: {
    flexShrink: 0,
  },
  advancedWindowTypeSection: {
    borderBottomWidth: 1,
    paddingHorizontal: 20,
    paddingVertical: 12,
    paddingBottom: 16,
  },
  advancedWindowTypeSectionFixed: {
    flexShrink: 0,
  },
  advancedWindowTypeTitle: {
    marginBottom: 6,
    fontSize: 18,
  },
  advancedWindowTypeSubtitle: {
    marginBottom: 10,
    fontSize: 14,
    opacity: 0.85,
  },
  advancedWindowTypeList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  advancedWindowTypeChip: {
    borderWidth: 2,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    minHeight: 44,
    justifyContent: 'center',
  },
  advancedWindowTypeChipText: {
    fontSize: 15,
  },
  advancedWindowTypeChipContent: {
    alignItems: 'center',
    gap: 2,
  },
  advancedWindowTypeChipSubtext: {
    fontSize: 12,
    opacity: 0.8,
  },
  advancedWindowModalBody: {
    flex: 1,
    minHeight: 280,
  },
  advancedWindowModalBodyContent: {
    paddingBottom: 24,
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
