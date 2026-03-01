import { DashboardToolbar } from '@/components/dashboard-toolbar';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useData } from '@/contexts/data-context';
import { useLanguage } from '@/contexts/language-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import React, { useState } from 'react';
import { Alert, Modal, ScrollView, StyleSheet, TextInput, TouchableOpacity, Platform, Share, Dimensions, View } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const isMobile = SCREEN_WIDTH < 768;

export default function CustomersScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { t } = useLanguage();
  const { customers, addCustomer, updateCustomer, deleteCustomer, isLoading: dataLoading, refreshData } = useData();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [availabilityOptionsExpanded, setAvailabilityOptionsExpanded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Filter customers based on search query
  const filteredCustomers = customers.filter((customer) => {
    const query = searchQuery.toLowerCase();
    return (
      customer.name.toLowerCase().includes(query) ||
      customer.phone.toLowerCase().includes(query) ||
      customer.address.toLowerCase().includes(query) ||
      customer.availability.toLowerCase().includes(query)
    );
  });

  // Print/Export function
  const handlePrint = async () => {
    try {
      let content = 'CUSTOMERS REPORT\n';
      content += '='.repeat(50) + '\n\n';
      content += `Generated: ${new Date().toLocaleString()}\n`;
      content += `Total Customers: ${filteredCustomers.length}\n\n`;
      content += '-'.repeat(50) + '\n\n';

      filteredCustomers.forEach((customer, index) => {
        content += `${index + 1}. ${customer.name}\n`;
        content += `   ID: ${customer.id}\n`;
        content += `   Phone: ${customer.phone}\n`;
        content += `   Address: ${customer.address}\n`;
        content += `   Availability: ${customer.availability}\n`;
        content += '\n';
      });

      if (Platform.OS === 'web') {
        const printWindow = window.open('', '_blank');
        if (printWindow) {
          printWindow.document.write(`
            <html>
              <head><title>Customers Report</title></head>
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
          title: 'Customers Report',
        });
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to generate report');
    }
  };
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    availability: 'Available',
  });

  const resetForm = () => {
    setFormData({
      name: '',
      phone: '',
      address: '',
      availability: 'Available',
    });
    setEditingCustomer(null);
  };

  const openAddModal = () => {
    resetForm();
    setModalVisible(true);
  };

  const openEditModal = (customerId: string) => {
    const customer = customers.find(c => c.id === customerId);
    if (customer) {
      setFormData({
        name: customer.name,
        phone: customer.phone,
        address: customer.address,
        availability: customer.availability,
      });
      setEditingCustomer(customerId);
      setModalVisible(true);
    }
  };

  const closeModal = () => {
    setModalVisible(false);
    setAvailabilityOptionsExpanded(false);
    resetForm();
  };

  const handleSave = async () => {
    if (!formData.name.trim() || !formData.phone.trim() || !formData.address.trim()) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    setIsLoading(true);
    try {
      if (editingCustomer) {
        await updateCustomer(editingCustomer, formData);
        Alert.alert('Success', 'Customer updated successfully');
      } else {
        const newCustomer = {
          id: Date.now().toString(),
          ...formData,
        };
        await addCustomer(newCustomer);
        Alert.alert('Success', 'Customer added successfully');
      }
      closeModal();
    } catch (error: any) {
      Alert.alert('Error', error?.message || 'Failed to save customer. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = (customerId: string) => {
    Alert.alert(
      'Delete Customer',
      'Are you sure you want to delete this customer? This will also delete all related orders and measurements.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteCustomer(customerId);
              Alert.alert('Success', 'Customer deleted successfully');
            } catch (error: any) {
              Alert.alert('Error', error?.message || 'Failed to delete customer. Please try again.');
            }
          },
        },
      ]
    );
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="title" style={styles.title}>{t('customers.title')}</ThemedText>
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: colors.tint }]}
          onPress={openAddModal}
        >
          <IconSymbol name="plus" size={24} color="#fff" />
          <ThemedText style={styles.addButtonText}>{t('customers.addCustomer')}</ThemedText>
        </TouchableOpacity>
      </ThemedView>

      <DashboardToolbar />

      <ThemedView style={styles.searchContainer}>
        <ThemedView style={[styles.searchInputContainer, { borderColor: colors.icon + '40' }]}>
          <IconSymbol name="magnifyingglass" size={20} color={colors.icon} style={styles.searchIcon} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Search customers..."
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
          <IconSymbol name="arrow.clockwise" size={20} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.printButton, { backgroundColor: colors.tint }]}
          onPress={handlePrint}
        >
          <IconSymbol name="printer" size={20} color="#fff" />
        </TouchableOpacity>
      </ThemedView>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {dataLoading ? (
          <ThemedView style={styles.emptyContainer}>
            <IconSymbol name="arrow.clockwise" size={64} color={colors.icon} />
            <ThemedText style={styles.emptyText}>Loading customers from database...</ThemedText>
          </ThemedView>
        ) : filteredCustomers.length === 0 ? (
          <ThemedView style={styles.emptyContainer}>
            <IconSymbol name="person.2" size={64} color={colors.icon} />
            <ThemedText style={styles.emptyText}>
              {searchQuery ? 'No customers found' : 'No customers yet'}
            </ThemedText>
            <ThemedText style={styles.emptySubtext}>
              {searchQuery ? 'Try a different search term' : 'Tap &quot;Add Customer&quot; to get started'}
            </ThemedText>
          </ThemedView>
        ) : (
          filteredCustomers.map((customer) => (
            <ThemedView key={customer.id} style={[styles.customerCard, { borderColor: colors.icon + '40' }]}>
              <ThemedView style={styles.customerInfo}>
                <ThemedView style={styles.customerRow}>
                  <ThemedText style={styles.label}>ID:</ThemedText>
                  <ThemedText style={styles.value}>{customer.id}</ThemedText>
                </ThemedView>
                <ThemedView style={styles.customerRow}>
                  <ThemedText style={styles.label}>Name:</ThemedText>
                  <ThemedText style={styles.value}>{customer.name}</ThemedText>
                </ThemedView>
                <ThemedView style={styles.customerRow}>
                  <ThemedText style={styles.label}>Phone:</ThemedText>
                  <ThemedText style={styles.value}>{customer.phone}</ThemedText>
                </ThemedView>
                <ThemedView style={styles.customerRow}>
                  <ThemedText style={styles.label}>Address:</ThemedText>
                  <ThemedText style={styles.value}>{customer.address}</ThemedText>
                </ThemedView>
                <ThemedView style={styles.customerRow}>
                  <ThemedText style={styles.label}>Availability:</ThemedText>
                  <ThemedView style={[
                    styles.availabilityBadge, 
                    { backgroundColor: customer.availability === 'Available' ? '#4caf50' + '30' : '#f44336' + '30' }
                  ]}>
                    <ThemedText style={[
                      styles.availabilityText, 
                      { color: customer.availability === 'Available' ? '#4caf50' : '#f44336' }
                    ]}>
                      {customer.availability === 'Disable' ? 'Disabled' : customer.availability}
                    </ThemedText>
                  </ThemedView>
                </ThemedView>
              </ThemedView>
              <ThemedView style={styles.actions}>
                <TouchableOpacity
                  style={[styles.actionButton, styles.editButton]}
                  onPress={() => openEditModal(customer.id)}
                >
                  <IconSymbol name="pencil" size={20} color="#fff" />
                  <ThemedText style={styles.actionButtonText}>Edit</ThemedText>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, styles.deleteButton]}
                  onPress={() => handleDelete(customer.id)}
                >
                  <IconSymbol name="trash" size={20} color="#fff" />
                  <ThemedText style={styles.actionButtonText}>Delete</ThemedText>
                </TouchableOpacity>
              </ThemedView>
            </ThemedView>
          ))
        )}
      </ScrollView>

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        statusBarTranslucent
        onRequestClose={closeModal}
      >
        <ThemedView style={styles.modalOverlay}>
          <ThemedView lightColor="#fff" darkColor={Colors.dark.background} style={styles.modalContent}>
            <ThemedView style={styles.modalHeader}>
              <ThemedText type="subtitle">
                {editingCustomer ? 'Edit Customer' : 'Add Customer'}
              </ThemedText>
              <TouchableOpacity onPress={closeModal}>
                <IconSymbol name="xmark.circle.fill" size={28} color={colors.icon} />
              </TouchableOpacity>
            </ThemedView>

            <ThemedView style={styles.form}>
              <ThemedView style={styles.inputGroup}>
                <ThemedText style={styles.inputLabel}>Name *</ThemedText>
                <TextInput
                  style={[styles.input, { 
                    color: colors.text, 
                    borderColor: colors.icon,
                    backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f5f5f5'
                  }]}
                  placeholder="Enter customer name"
                  placeholderTextColor={colors.icon}
                  value={formData.name}
                  onChangeText={(text) => setFormData({ ...formData, name: text })}
                />
              </ThemedView>

              <ThemedView style={styles.inputGroup}>
                <ThemedText style={styles.inputLabel}>Phone *</ThemedText>
                <TextInput
                  style={[styles.input, { 
                    color: colors.text, 
                    borderColor: colors.icon,
                    backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f5f5f5'
                  }]}
                  placeholder="Enter phone number"
                  placeholderTextColor={colors.icon}
                  value={formData.phone}
                  onChangeText={(text) => setFormData({ ...formData, phone: text })}
                  keyboardType="phone-pad"
                />
              </ThemedView>

              <ThemedView style={styles.inputGroup}>
                <ThemedText style={styles.inputLabel}>Address *</ThemedText>
                <TextInput
                  style={[styles.input, { 
                    color: colors.text, 
                    borderColor: colors.icon,
                    backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f5f5f5'
                  }]}
                  placeholder="Enter address"
                  placeholderTextColor={colors.icon}
                  value={formData.address}
                  onChangeText={(text) => setFormData({ ...formData, address: text })}
                  multiline
                  numberOfLines={3}
                />
              </ThemedView>

              <ThemedView style={styles.inputGroup}>
                <ThemedText style={styles.inputLabel}>Availability</ThemedText>
                <TouchableOpacity
                  style={[styles.input, styles.pickerButton, { 
                    borderColor: colors.icon,
                    backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f5f5f5'
                  }]}
                  onPress={() => setAvailabilityOptionsExpanded((v) => !v)}
                  activeOpacity={0.7}
                >
                  <ThemedText style={[styles.pickerText, { color: formData.availability ? colors.text : colors.icon }]}>
                    {formData.availability || 'Select Availability'}
                  </ThemedText>
                  <IconSymbol name={availabilityOptionsExpanded ? 'chevron.up' : 'chevron.down'} size={20} color={colors.icon} />
                </TouchableOpacity>
                {availabilityOptionsExpanded && (
                  <View style={styles.availabilityInlineWrap}>
                    {['Available', 'Disable'].map((option) => (
                      <TouchableOpacity
                        key={option}
                        style={[
                          styles.availabilityOption,
                          formData.availability === option && { backgroundColor: colors.tint + '20' }
                        ]}
                        onPress={() => {
                          setFormData((prev) => ({ ...prev, availability: option }));
                          setAvailabilityOptionsExpanded(false);
                        }}
                        activeOpacity={0.7}
                      >
                        <ThemedText style={styles.availabilityOptionText}>{option}</ThemedText>
                        {formData.availability === option && (
                          <IconSymbol name="checkmark.circle.fill" size={20} color={colors.tint} />
                        )}
                      </TouchableOpacity>
                    ))}
                  </View>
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
                    {isLoading ? 'Saving...' : (editingCustomer ? 'Update' : 'Add')}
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
    padding: 20,
    gap: 16,
    paddingBottom: 40,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 24,
    fontWeight: '700',
    marginTop: 24,
    letterSpacing: -0.3,
  },
  emptySubtext: {
    fontSize: 16,
    marginTop: 12,
    opacity: 0.6,
    textAlign: 'center',
  },
  customerCard: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 16,
    gap: 16,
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
  customerInfo: {
    gap: 12,
  },
  customerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    opacity: 0.65,
    letterSpacing: 0.2,
  },
  value: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
    letterSpacing: 0.1,
  },
  availabilityBadge: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 14,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  availabilityText: {
    fontSize: 13,
    fontWeight: '700',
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
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.2,
    marginBottom: 2,
  },
  input: {
    borderWidth: 1.5,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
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
  pickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pickerText: {
    fontSize: 16,
  },
  pickerModalContent: {
    borderRadius: isMobile ? 20 : 24,
    padding: isMobile ? 16 : 20,
    width: isMobile ? '100%' : '90%',
    maxWidth: isMobile ? '100%' : 400,
    maxHeight: '60%',
    minHeight: isMobile ? 240 : 320,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.25,
        shadowRadius: 16,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  pickerModalContentWrap: {
    width: '100%',
    maxWidth: 400,
    paddingHorizontal: isMobile ? 16 : 24,
    alignSelf: 'center',
  },
  availabilityPickerContent: {
    minHeight: 220,
    ...Platform.select({ android: { elevation: 16 } }),
  },
  availabilityOptionsWrap: {
    paddingTop: 8,
  },
  availabilityInlineWrap: {
    marginTop: 10,
    gap: 8,
  },
  availabilityOption: {
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(128, 128, 128, 0.2)',
  },
  availabilityOptionText: {
    fontSize: 16,
    fontWeight: '500',
  },
});
