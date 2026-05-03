import { SheetModal } from '@/components/sheet-modal';
import { DashboardToolbar } from '@/components/dashboard-toolbar';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useData } from '@/contexts/data-context';
import { useLanguage } from '@/contexts/language-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import React, { useState } from 'react';
import { Alert, Dimensions, Platform, ScrollView, Share, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const isMobile = SCREEN_WIDTH < 768;

export default function OrdersScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { t, language } = useLanguage();
  const { customers, orders, measurements, addOrder, updateOrder, deleteOrder, getCustomerById, isLoading: dataLoading, refreshData } = useData();
  const [isLoading, setIsLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [customerListExpanded, setCustomerListExpanded] = useState(false);
  const [customerSearchQuery, setCustomerSearchQuery] = useState('');
  const [editingOrder, setEditingOrder] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Filter orders based on search query
  const filteredOrders = orders.filter((order) => {
    const customer = getCustomerById(order.customerId);
    const query = searchQuery.toLowerCase();
    return (
      order.orderName.toLowerCase().includes(query) ||
      order.date.toLowerCase().includes(query) ||
      order.price.toLowerCase().includes(query) ||
      order.status.toLowerCase().includes(query) ||
      (customer && customer.name.toLowerCase().includes(query))
    );
  });

  // Print/Export function
  const handlePrint = async () => {
    try {
      let content = 'ORDERS REPORT\n';
      content += '='.repeat(50) + '\n\n';
      content += `Generated: ${new Date().toLocaleString()}\n`;
      content += `Total Orders: ${filteredOrders.length}\n\n`;
      content += '-'.repeat(50) + '\n\n';

      filteredOrders.forEach((order, index) => {
        const customer = getCustomerById(order.customerId);
        content += `${index + 1}. ${order.orderName}\n`;
        content += `   ID: ${order.id}\n`;
        content += `   Customer: ${customer ? customer.name : 'N/A'}\n`;
        content += `   Date: ${order.date}\n`;
        content += `   Price: ₪${parseFloat(order.price).toFixed(2)}\n`;
        content += `   Status: ${getStatusLabel(order.status)}\n`;
        content += '\n';
      });

      if (Platform.OS === 'web') {
        const printWindow = window.open('', '_blank');
        if (printWindow) {
          printWindow.document.write(`
            <html>
              <head><title>Orders Report</title></head>
              <body>
                <pre style="font-family: monospace; padding: 20px;">${content}</pre>
                <script>window.print();</script>
              </body>
            </html>
          `);
          printWindow.document.close();
        }
      } else {
        await Share.share({
          message: content,
          title: 'Orders Report',
        });
      }
    } catch {
      Alert.alert('Error', 'Failed to generate report');
    }
  };
  const ORDER_STATUSES = [
    { value: 'PENDING', label: 'Pending' },
    { value: 'COMPLETED', label: 'Completed' },
  ] as const;

  const getStatusLabel = (status: string) => {
    const s = (status || '').toUpperCase();
    if (s === 'COMPLETED') return 'Completed';
    return 'Pending';
  };

  const getStatusColors = (status: string) => {
    const s = (status || '').toUpperCase();
    if (s === 'COMPLETED') return { bg: '#dcfce7', text: '#166534' }; // ירוק
    return { bg: '#fef9c3', text: '#a16207' }; // צהוב
  };

  const [formData, setFormData] = useState({
    orderName: '',
    date: '',
    price: '',
    status: 'PENDING' as string,
    customerId: '',
  });

  const resetForm = () => {
    setFormData({
      orderName: '',
      date: '',
      price: '',
      status: 'PENDING',
      customerId: '',
    });
    setEditingOrder(null);
  };

  const openAddModal = () => {
    resetForm();
    setFormData(prev => ({ 
      ...prev, 
      date: new Date().toISOString().split('T')[0],
      price: '0.00',
      status: 'PENDING' // הזמנה חדשה תמיד בתהליך
    }));
    setModalVisible(true);
  };

  const openEditModal = (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if (order) {
      // Calculate current price from measurements
      const orderMeasurements = measurements.filter(m => m.orderId === orderId);
      const calculatedPrice = orderMeasurements.reduce((sum, m) => {
        const price = parseFloat(m.price || '0');
        return sum + (isNaN(price) ? 0 : price);
      }, 0);
      
      const normalizedStatus = order.status && (order.status.toUpperCase() === 'COMPLETED' || order.status.toLowerCase() === 'completed') ? 'COMPLETED' : 'PENDING';
      setFormData({
        orderName: order.orderName,
        date: order.date,
        price: calculatedPrice.toFixed(2),
        status: normalizedStatus,
        customerId: order.customerId,
      });
      setEditingOrder(orderId);
      setModalVisible(true);
    }
  };

  const closeModal = () => {
    setModalVisible(false);
    setCustomerListExpanded(false);
    setCustomerSearchQuery('');
    resetForm();
  };

  const handleSave = async () => {
    if (!formData.orderName.trim() || !formData.date.trim() || 
        !formData.customerId) {
      Alert.alert('Error', 'Please fill in all required fields and select a customer');
      return;
    }

    // Price is auto-calculated from measurements, so we set it to 0.00 initially
    const orderPrice = editingOrder 
      ? formData.price // Keep existing price when editing (will be updated by measurements)
      : '0.00'; // Start with 0 for new orders

    if (customers.length === 0) {
      Alert.alert('Error', 'Please add at least one customer first');
      return;
    }

    setIsLoading(true);
    try {
      if (editingOrder) {
        await updateOrder(editingOrder, {
          orderName: formData.orderName,
          date: formData.date,
          customerId: formData.customerId,
          status: formData.status,
          price: orderPrice,
        });
        Alert.alert('Success', 'Order updated successfully');
      } else {
        const newOrder = {
          id: Date.now().toString(),
          ...formData,
          price: orderPrice,
        };
        await addOrder(newOrder);
        Alert.alert('Success', 'Order added successfully. Price will be calculated automatically from measurements.');
      }
      closeModal();
    } catch (error: any) {
      Alert.alert('Error', error?.message || 'Failed to save order. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = (orderId: string) => {
    Alert.alert(
      'Delete Order',
      'Are you sure you want to delete this order? This will also delete all related measurements.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteOrder(orderId);
              Alert.alert('Success', 'Order deleted successfully');
            } catch (error: any) {
              Alert.alert('Error', error?.message || 'Failed to delete order. Please try again.');
            }
          },
        },
      ]
    );
  };

  const selectedCustomer = formData.customerId ? getCustomerById(formData.customerId) : null;

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="title" style={styles.title}>Orders</ThemedText>
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: colors.tint }]}
          onPress={openAddModal}
          activeOpacity={0.8}
        >
          <IconSymbol name="plus" size={22} color="#fff" />
          <ThemedText style={styles.addButtonText}>{t('orders.addOrder')}</ThemedText>
        </TouchableOpacity>
      </ThemedView>

      <DashboardToolbar />

      {(dataLoading || isLoading) && (
        <ThemedView style={styles.loadingContainer}>
          <ThemedText style={styles.loadingText}>Loading orders...</ThemedText>
        </ThemedView>
      )}

      <ThemedView style={styles.searchContainer}>
        <ThemedView style={[styles.searchInputContainer, { borderColor: colors.icon + '40' }]}>
          <IconSymbol name="magnifyingglass" size={20} color={colors.icon} style={styles.searchIcon} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Search orders..."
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
          <IconSymbol name="arrow.clockwise" size={20} color="#fff" />
        </TouchableOpacity>
      </ThemedView>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {filteredOrders.length === 0 ? (
          <ThemedView style={styles.emptyContainer}>
            <IconSymbol name="doc.text" size={64} color={colors.icon} />
            <ThemedText style={styles.emptyText}>
              {searchQuery ? 'No orders found' : 'No orders yet'}
            </ThemedText>
            <ThemedText style={styles.emptySubtext}>
              {searchQuery 
                ? 'Try a different search term'
                : customers.length === 0
                ? 'Please add at least one customer first'
                : 'Tap "Add Order" to get started'}
            </ThemedText>
          </ThemedView>
        ) : (
          filteredOrders.map((order) => {
            const customer = getCustomerById(order.customerId);
            return (
              <ThemedView key={order.id} style={[styles.orderCard, { borderColor: colors.icon + '40' }]}>
                <ThemedView style={styles.orderInfo}>
                  <ThemedView style={styles.orderRow}>
                    <ThemedText style={styles.label}>ID:</ThemedText>
                    <ThemedText style={styles.value}>{order.id}</ThemedText>
                  </ThemedView>
                  <ThemedView style={styles.orderRow}>
                    <ThemedText style={styles.label}>Order Name:</ThemedText>
                    <ThemedText style={styles.value}>{order.orderName}</ThemedText>
                  </ThemedView>
                  <ThemedView style={styles.orderRow}>
                    <ThemedText style={styles.label}>Customer:</ThemedText>
                    <ThemedText style={styles.value}>{customer?.name || 'Unknown'}</ThemedText>
                  </ThemedView>
                  <ThemedView style={styles.orderRow}>
                    <ThemedText style={styles.label}>Date:</ThemedText>
                    <ThemedText style={styles.value}>{order.date}</ThemedText>
                  </ThemedView>
                  <ThemedView style={styles.orderRow}>
                    <ThemedText style={styles.label}>Price:</ThemedText>
                    <ThemedText style={[styles.value, styles.priceText]}>
                      ₪{parseFloat(order.price).toFixed(2)}
                    </ThemedText>
                  </ThemedView>
                  <ThemedView style={styles.orderRow}>
                    <ThemedText style={styles.label}>{language === 'he' ? 'סטטוס:' : 'Status:'}</ThemedText>
                    <ThemedView style={[styles.statusBadge, { backgroundColor: getStatusColors(order.status).bg }]}>
                      <ThemedText style={[styles.statusText, { color: getStatusColors(order.status).text }]}>
                        {getStatusLabel(order.status)}
                      </ThemedText>
                    </ThemedView>
                  </ThemedView>
                </ThemedView>
                <ThemedView style={styles.actions}>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.editButton]}
                    onPress={() => openEditModal(order.id)}
                  >
                    <IconSymbol name="pencil" size={20} color="#fff" />
                    <ThemedText style={styles.actionButtonText}>Edit</ThemedText>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.deleteButton]}
                    onPress={() => handleDelete(order.id)}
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

      <SheetModal
        visible={modalVisible}
        onClose={closeModal}
        title={editingOrder ? 'Edit Order' : 'Add Order'}
        size="large"
      >
        <ScrollView
          style={{ flexGrow: 1 }}
          contentContainerStyle={{ paddingBottom: 20 }}
          keyboardShouldPersistTaps="handled"
          nestedScrollEnabled
          showsVerticalScrollIndicator
        >
          <ThemedView style={styles.form}>
              <ThemedView style={styles.inputGroup}>
                <ThemedText style={styles.inputLabel}>Order Name *</ThemedText>
                <TextInput
                  style={[styles.input, { 
                    color: colors.text, 
                    borderColor: colors.icon,
                    backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f5f5f5'
                  }]}
                  placeholder="Enter order name"
                  placeholderTextColor={colors.icon}
                  value={formData.orderName}
                  onChangeText={(text) => setFormData({ ...formData, orderName: text })}
                />
              </ThemedView>

              <ThemedView style={styles.inputGroup}>
                <ThemedText style={styles.inputLabel}>{t('orders.customerLabel')}</ThemedText>
                <TouchableOpacity
                  style={[
                    styles.input,
                    styles.pickerButton,
                    {
                      borderColor: formData.customerId ? colors.icon : colors.tint + '99',
                      borderStyle: formData.customerId ? 'solid' : 'dashed',
                      backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f8fafc',
                      minHeight: 52,
                    },
                  ]}
                  onPress={() => setCustomerListExpanded((v) => !v)}
                  activeOpacity={0.7}
                >
                  <View style={styles.pickerButtonContent}>
                    <ThemedText style={[styles.pickerText, { color: formData.customerId ? colors.text : colors.icon }]}>
                      {selectedCustomer ? selectedCustomer.name : t('orders.selectCustomer')}
                    </ThemedText>
                    {!formData.customerId && (
                      <ThemedText style={[styles.pickerHint, { color: colors.icon }]}>{t('orders.selectCustomerHint')}</ThemedText>
                    )}
                  </View>
                  <IconSymbol name={customerListExpanded ? 'chevron.up' : 'chevron.down'} size={22} color={colors.tint} />
                </TouchableOpacity>
                {customerListExpanded && (
                  <View style={[styles.customerInlineWrap, { borderColor: colors.border, borderWidth: 1, backgroundColor: colors.backgroundElevated }]}>
                    <View style={[styles.customerSearchRow, { borderColor: colors.border, backgroundColor: colorScheme === 'dark' ? '#1e293b' : '#f1f5f9' }]}>
                      <IconSymbol name="magnifyingglass" size={18} color={colors.icon} style={styles.customerSearchIcon} />
                      <TextInput
                        style={[styles.customerSearchInput, { color: colors.text }]}
                        placeholder={t('orders.searchCustomerPlaceholder')}
                        placeholderTextColor={colors.icon}
                        value={customerSearchQuery}
                        onChangeText={setCustomerSearchQuery}
                        autoCorrect={false}
                        autoFocus
                      />
                      {customerSearchQuery.length > 0 && (
                        <TouchableOpacity onPress={() => setCustomerSearchQuery('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                          <IconSymbol name="xmark.circle.fill" size={18} color={colors.icon} />
                        </TouchableOpacity>
                      )}
                    </View>
                    {customers.length === 0 ? (
                      <ThemedView style={styles.emptyPickerContainer}>
                        <ThemedText style={styles.emptyPickerText}>{t('orders.noCustomersYet')}</ThemedText>
                        <ThemedText style={styles.emptyPickerSubtext}>{t('orders.addCustomersFirst')}</ThemedText>
                      </ThemedView>
                    ) : (() => {
                      const q = customerSearchQuery.trim().toLowerCase();
                      const filtered = q
                        ? customers.filter((c) =>
                            c.name.toLowerCase().includes(q) ||
                            (c.phone && c.phone.toLowerCase().includes(q)) ||
                            (c.address && c.address.toLowerCase().includes(q))
                          )
                        : customers;
                      return filtered.length === 0 ? (
                        <ThemedView style={styles.emptyPickerContainer}>
                          <ThemedText style={styles.emptyPickerText}>{t('orders.noMatches')}</ThemedText>
                          <ThemedText style={styles.emptyPickerSubtext}>{t('orders.tryDifferentSearch')}</ThemedText>
                        </ThemedView>
                      ) : (
                        <ScrollView style={styles.customerInlineScroll} nestedScrollEnabled keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={true}>
                          {filtered.map((item) => (
                            <TouchableOpacity
                              key={item.id}
                              style={[
                                styles.customerOption,
                                { borderColor: colors.border + '80' },
                                formData.customerId === item.id && { backgroundColor: colors.tint + '18', borderColor: colors.tint + '60' },
                              ]}
                              onPress={() => {
                                setFormData((prev) => ({ ...prev, customerId: item.id }));
                                setCustomerListExpanded(false);
                                setCustomerSearchQuery('');
                              }}
                              activeOpacity={0.7}
                            >
                              <View style={{ flex: 1 }}>
                                <ThemedText style={styles.customerOptionText}>{item.name}</ThemedText>
                                {item.phone ? (
                                  <ThemedText style={[styles.customerOptionSubtext, { color: colors.icon }]} numberOfLines={1}>{item.phone}</ThemedText>
                                ) : null}
                              </View>
                              {formData.customerId === item.id && (
                                <IconSymbol name="checkmark.circle.fill" size={22} color={colors.tint} />
                              )}
                            </TouchableOpacity>
                          ))}
                        </ScrollView>
                      );
                    })()}
                  </View>
                )}
              </ThemedView>

              <ThemedView style={styles.inputGroup}>
                <ThemedText style={styles.inputLabel}>{language === 'he' ? 'תאריך' : 'Date'} *</ThemedText>
                {Platform.OS === 'web' ? (
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    style={{
                      width: '100%',
                      padding: 12,
                      borderWidth: 1,
                      borderStyle: 'solid',
                      borderColor: colors.icon,
                      borderRadius: 8,
                      color: colors.text,
                      backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f5f5f5',
                      fontSize: 16,
                    }}
                  />
                ) : (
                  <>
                    <TouchableOpacity
                      style={[styles.input, {
                        borderColor: colors.icon,
                        backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f5f5f5',
                        paddingVertical: 12,
                        paddingHorizontal: 12,
                        justifyContent: 'center',
                      }]}
                      onPress={() => setShowDatePicker(true)}
                    >
                      <ThemedText style={{ color: formData.date ? colors.text : colors.icon, fontSize: 16 }}>
                        {formData.date || (language === 'he' ? 'לחץ לבחירת תאריך' : 'Tap to choose date')}
                      </ThemedText>
                    </TouchableOpacity>
                    {showDatePicker && (
                      <DateTimePicker
                        value={formData.date ? new Date(formData.date + 'T12:00:00') : new Date()}
                        mode="date"
                        display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                        onChange={(_, selectedDate) => {
                          setShowDatePicker(Platform.OS === 'ios');
                          if (selectedDate) {
                            const y = selectedDate.getFullYear();
                            const m = String(selectedDate.getMonth() + 1).padStart(2, '0');
                            const d = String(selectedDate.getDate()).padStart(2, '0');
                            setFormData({ ...formData, date: `${y}-${m}-${d}` });
                          }
                        }}
                      />
                    )}
                  </>
                )}
              </ThemedView>

              <ThemedView style={styles.inputGroup}>
                <ThemedText style={styles.inputLabel}>Price (Auto-calculated)</ThemedText>
                <TextInput
                  style={[styles.input, { 
                    color: colors.icon, 
                    borderColor: colors.icon,
                    backgroundColor: colorScheme === 'dark' ? '#1a1a1a' : '#f0f0f0'
                  }]}
                  placeholder="Auto-calculated from measurements"
                  placeholderTextColor={colors.icon}
                  value={`₪${parseFloat(formData.price || '0').toFixed(2)}`}
                  editable={false}
                />
                <ThemedText style={[styles.inputHint, { color: colors.icon }]}>
                  Price is automatically calculated from measurements based on product price per square meter
                </ThemedText>
              </ThemedView>

              <ThemedView style={styles.inputGroup}>
                <ThemedText style={styles.inputLabel}>{language === 'he' ? 'סטטוס' : 'Status'}</ThemedText>
                {editingOrder ? (
                  <View style={styles.statusRow}>
                    {ORDER_STATUSES.map((opt) => {
                      const isSelected = formData.status === opt.value;
                      const isPending = opt.value === 'PENDING';
                      const bgColor = isSelected ? (isPending ? '#fef9c3' : '#dcfce7') : 'transparent';
                      const borderColor = isSelected ? (isPending ? '#a16207' : '#166534') : colors.icon + '60';
                      const textColor = isSelected ? (isPending ? '#a16207' : '#166534') : colors.text;
                      return (
                        <TouchableOpacity
                          key={opt.value}
                          style={[styles.statusOption, { borderColor, backgroundColor: bgColor }]}
                          onPress={() => setFormData({ ...formData, status: opt.value })}
                        >
                          <ThemedText style={[styles.statusOptionText, { color: textColor }]}>
                            {opt.label}
                          </ThemedText>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                ) : (
                  <ThemedText style={[styles.input, styles.statusReadOnly, { color: colors.icon, borderColor: colors.icon, backgroundColor: colorScheme === 'dark' ? '#1a1a1a' : '#f0f0f0' }]}>
                    Pending
                  </ThemedText>
                )}
              </ThemedView>

              <ThemedView style={styles.modalActions}>
                <TouchableOpacity
                  style={[
                    styles.modalButton, 
                    { backgroundColor: colorScheme === 'dark' ? '#3a3a3a' : '#fff' }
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
                    {editingOrder ? 'Update' : 'Add'}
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
    fontSize: 18,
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
    fontSize: 18,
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
  orderCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
    gap: 12,
  },
  orderInfo: {
    gap: 8,
  },
  orderRow: {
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
  priceText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0a7ea4',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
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
  pickerModalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '60%',
    minHeight: isMobile ? 240 : 320,
    width: '100%',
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
  inputHint: {
    fontSize: 12,
    marginTop: 4,
    fontStyle: 'italic',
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
  statusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statusOption: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    borderWidth: 1.5,
  },
  statusOptionText: {
    fontSize: 16,
    fontWeight: '600',
  },
  statusReadOnly: {
    paddingVertical: 12,
  },
  pickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pickerButtonContent: {
    flex: 1,
    gap: 2,
  },
  pickerText: {
    fontSize: 16,
    fontWeight: '500',
  },
  pickerHint: {
    fontSize: 13,
    marginTop: 2,
    opacity: 0.85,
  },
  customerInlineWrap: {
    marginTop: 12,
    maxHeight: 300,
    borderRadius: 12,
    overflow: 'hidden',
    padding: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  customerSearchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
  },
  customerSearchIcon: {
    marginRight: 8,
  },
  customerSearchInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 4,
  },
  customerInlineScroll: {
    maxHeight: 240,
  },
  customerOption: {
    padding: 14,
    borderRadius: 10,
    marginBottom: 6,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  customerOptionText: {
    fontSize: 16,
    fontWeight: '500',
  },
  customerOptionSubtext: {
    fontSize: 12,
    marginTop: 2,
    opacity: 0.8,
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
