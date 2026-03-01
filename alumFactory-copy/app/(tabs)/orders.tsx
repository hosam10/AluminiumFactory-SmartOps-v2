import { DashboardToolbar } from '@/components/dashboard-toolbar';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useData } from '@/contexts/data-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import React, { useState } from 'react';
import { Alert, FlatList, Modal, Platform, ScrollView, Share, StyleSheet, TextInput, TouchableOpacity } from 'react-native';

export default function OrdersScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { customers, orders, measurements, addOrder, updateOrder, deleteOrder, getCustomerById } = useData();
  const [modalVisible, setModalVisible] = useState(false);
  const [customerPickerVisible, setCustomerPickerVisible] = useState(false);
  const [customerSearchQuery, setCustomerSearchQuery] = useState('');
  const [editingOrder, setEditingOrder] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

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
        content += `   Price: $${parseFloat(order.price).toFixed(2)}\n`;
        content += `   Status: ${order.status}\n`;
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
  const [formData, setFormData] = useState({
    orderName: '',
    date: '',
    price: '',
    status: 'Pending',
    customerId: '',
  });

  const resetForm = () => {
    setFormData({
      orderName: '',
      date: '',
      price: '',
      status: 'Pending',
      customerId: '',
    });
    setEditingOrder(null);
  };

  const openAddModal = () => {
    resetForm();
    setFormData(prev => ({ 
      ...prev, 
      date: new Date().toISOString().split('T')[0],
      price: '0.00' // Auto-calculated from measurements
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
      
      setFormData({
        orderName: order.orderName,
        date: order.date,
        price: calculatedPrice.toFixed(2),
        status: order.status,
        customerId: order.customerId,
      });
      setEditingOrder(orderId);
      setModalVisible(true);
    }
  };

  const closeModal = () => {
    setModalVisible(false);
    resetForm();
    setCustomerPickerVisible(false);
  };

  const handleSave = () => {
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

    if (editingOrder) {
      updateOrder(editingOrder, { ...formData, price: orderPrice });
      Alert.alert('Success', 'Order updated successfully');
    } else {
      const newOrder = {
        id: Date.now().toString(),
        ...formData,
        price: orderPrice,
      };
      addOrder(newOrder);
      Alert.alert('Success', 'Order added successfully. Price will be calculated automatically from measurements.');
    }
    closeModal();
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
          onPress: () => {
            deleteOrder(orderId);
            Alert.alert('Success', 'Order deleted successfully');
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
          <ThemedText style={styles.addButtonText}>Add Order</ThemedText>
        </TouchableOpacity>
      </ThemedView>

      <DashboardToolbar />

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
                      ${parseFloat(order.price).toFixed(2)}
                    </ThemedText>
                  </ThemedView>
                  <ThemedView style={styles.orderRow}>
                    <ThemedText style={styles.label}>Status:</ThemedText>
                    <ThemedView style={[styles.statusBadge, { backgroundColor: colors.tint + '20' }]}>
                      <ThemedText style={[styles.statusText, { color: colors.tint }]}>
                        {order.status}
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
                {editingOrder ? 'Edit Order' : 'Add Order'}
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
                <ThemedText style={styles.inputLabel}>Customer *</ThemedText>
                <TouchableOpacity
                  style={[styles.input, styles.pickerButton, { 
                    borderColor: colors.icon,
                    backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f5f5f5'
                  }]}
                  onPress={() => setCustomerPickerVisible(true)}
                >
                  <ThemedText style={[styles.pickerText, { color: formData.customerId ? colors.text : colors.icon }]}>
                    {selectedCustomer ? selectedCustomer.name : 'Select Customer'}
                  </ThemedText>
                  <IconSymbol name="chevron.right" size={20} color={colors.icon} />
                </TouchableOpacity>
              </ThemedView>

              <ThemedView style={styles.inputGroup}>
                <ThemedText style={styles.inputLabel}>Date *</ThemedText>
                <TextInput
                  style={[styles.input, { 
                    color: colors.text, 
                    borderColor: colors.icon,
                    backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f5f5f5'
                  }]}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={colors.icon}
                  value={formData.date}
                  onChangeText={(text) => setFormData({ ...formData, date: text })}
                />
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
                  value={`$${parseFloat(formData.price || '0').toFixed(2)}`}
                  editable={false}
                />
                <ThemedText style={[styles.inputHint, { color: colors.icon }]}>
                  Price is automatically calculated from measurements based on product price per square meter
                </ThemedText>
              </ThemedView>

              <ThemedView style={styles.inputGroup}>
                <ThemedText style={styles.inputLabel}>Status</ThemedText>
                <TextInput
                  style={[styles.input, { 
                    color: colors.text, 
                    borderColor: colors.icon,
                    backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f5f5f5'
                  }]}
                  placeholder="Pending, Completed, Cancelled"
                  placeholderTextColor={colors.icon}
                  value={formData.status}
                  onChangeText={(text) => setFormData({ ...formData, status: text })}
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
                    {editingOrder ? 'Update' : 'Add'}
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
        animationType="slide"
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
              const filtered = q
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
              ) : filtered.length === 0 ? (
                <ThemedView style={styles.emptyPickerContainer}>
                  <ThemedText style={styles.emptyPickerText}>No matches</ThemedText>
                  <ThemedText style={styles.emptyPickerSubtext}>Try a different search</ThemedText>
                </ThemedView>
              ) : (
                <FlatList
                  data={filtered}
                  keyExtractor={(item) => item.id}
                  renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[
                      styles.customerOption,
                      formData.customerId === item.id && { backgroundColor: colors.tint + '20' }
                    ]}
                    onPress={() => {
                      setFormData({ ...formData, customerId: item.id });
                      setCustomerPickerVisible(false);
                    }}
                  >
                    <ThemedText style={styles.customerOptionText}>{item.name}</ThemedText>
                    {formData.customerId === item.id && (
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
  modalScrollView: {
    flex: 1,
  },
  modalScrollContent: {
    flexGrow: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    borderRadius: 24,
    padding: 28,
    width: '100%',
    maxWidth: 520,
    maxHeight: '90%',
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
  pickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pickerText: {
    fontSize: 16,
  },
  customerOption: {
    padding: 16,
    borderRadius: 8,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  customerOptionText: {
    fontSize: 16,
    fontWeight: '500',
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
