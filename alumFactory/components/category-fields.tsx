import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { DOOR_FIELDS, DOOR_OPTIONS, KIP_FIELDS, KIP_STATES, WINDOW_FIELDS, WINDOW_TYPES, type ProductCategory } from '@/constants/product-categories';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import React from 'react';
import { StyleSheet, Switch, TextInput, TouchableOpacity } from 'react-native';

interface CategoryFieldsProps {
  category: ProductCategory | undefined;
  fields: Record<string, any>;
  onFieldsChange: (fields: Record<string, any>) => void;
}

export function CategoryFields({ category, fields, onFieldsChange }: CategoryFieldsProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const updateField = (key: string, value: any) => {
    onFieldsChange({ ...fields, [key]: value });
  };

  if (!category) return null;

  // חלון (Window)
  if (category === 'חלון') {
    return (
      <ThemedView style={styles.container}>
        <ThemedText style={styles.sectionTitle}>Window Type & Measurements</ThemedText>
        
        {/* Window Type Selection */}
        <ThemedView style={styles.fieldGroup}>
          <ThemedText style={styles.fieldLabel}>Window Type (סוג חלון)</ThemedText>
          <ThemedView style={styles.optionsContainer}>
            {WINDOW_TYPES.map((type) => (
              <TouchableOpacity
                key={type.value}
                style={[
                  styles.optionButton,
                  fields.windowType === type.value && { backgroundColor: colors.tint, borderColor: colors.tint },
                  { borderColor: colors.icon + '40' }
                ]}
                onPress={() => updateField('windowType', type.value)}
              >
                <ThemedText style={[
                  styles.optionButtonText,
                  fields.windowType === type.value && { color: '#fff' }
                ]}>
                  {type.label}
                </ThemedText>
              </TouchableOpacity>
            ))}
          </ThemedView>
        </ThemedView>

        {/* Measurement Fields */}
        {WINDOW_FIELDS.map((field) => (
          <ThemedView key={field.key} style={styles.fieldGroup}>
            <ThemedText style={styles.fieldLabel}>{field.label}</ThemedText>
            <TextInput
              style={[styles.fieldInput, { 
                color: colors.text, 
                borderColor: colors.icon,
                backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f5f5f5'
              }]}
              placeholder="Enter value"
              placeholderTextColor={colors.icon}
              value={fields[field.key] || ''}
              onChangeText={(text) => updateField(field.key, text)}
              keyboardType="numeric"
            />
          </ThemedView>
        ))}
        
        {/* תריס הזזה (Sliding Shutter) */}
        <ThemedView style={styles.fieldGroup}>
          <ThemedView style={styles.switchContainer}>
            <ThemedText style={styles.fieldLabel}>תריס הזזה</ThemedText>
            <Switch
              value={fields.hasShutter || false}
              onValueChange={(value) => updateField('hasShutter', value)}
              trackColor={{ false: colors.icon + '40', true: colors.tint }}
              thumbColor={fields.hasShutter ? '#fff' : colors.icon}
            />
          </ThemedView>
          {fields.hasShutter && (
            <ThemedView style={styles.shutterFieldsContainer}>
              <ThemedView style={styles.shutterField}>
                <ThemedText style={styles.fieldLabel}>רוחב</ThemedText>
                <TextInput
                  style={[styles.fieldInput, { 
                    color: colors.text, 
                    borderColor: colors.icon,
                    backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f5f5f5'
                  }]}
                  placeholder="Enter width"
                  placeholderTextColor={colors.icon}
                  value={fields.shutterWidth || ''}
                  onChangeText={(text) => updateField('shutterWidth', text)}
                  keyboardType="numeric"
                />
              </ThemedView>
              <ThemedView style={styles.shutterField}>
                <ThemedText style={styles.fieldLabel}>גובה</ThemedText>
                <TextInput
                  style={[styles.fieldInput, { 
                    color: colors.text, 
                    borderColor: colors.icon,
                    backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f5f5f5'
                  }]}
                  placeholder="Enter height"
                  placeholderTextColor={colors.icon}
                  value={fields.shutterHeight || ''}
                  onChangeText={(text) => updateField('shutterHeight', text)}
                  keyboardType="numeric"
                />
              </ThemedView>
            </ThemedView>
          )}
        </ThemedView>
      </ThemedView>
    );
  }

  // קייפ (Kip)
  if (category === 'קייפ') {
    return (
      <ThemedView style={styles.container}>
        <ThemedText style={styles.sectionTitle}>Kip Measurements</ThemedText>
        {KIP_FIELDS.map((field) => (
          <ThemedView key={field.key} style={styles.fieldGroup}>
            <ThemedText style={styles.fieldLabel}>{field.label}</ThemedText>
            <TextInput
              style={[styles.fieldInput, { 
                color: colors.text, 
                borderColor: colors.icon,
                backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f5f5f5'
              }]}
              placeholder="Enter value"
              placeholderTextColor={colors.icon}
              value={fields[field.key] || ''}
              onChangeText={(text) => updateField(field.key, text)}
              keyboardType="numeric"
            />
          </ThemedView>
        ))}
        
        {/* מצב (State) */}
        <ThemedView style={styles.fieldGroup}>
          <ThemedText style={styles.fieldLabel}>מצב</ThemedText>
          <ThemedView style={styles.optionsContainer}>
            {KIP_STATES.map((state) => (
              <TouchableOpacity
                key={state}
                style={[
                  styles.optionButton,
                  fields.state === state && { backgroundColor: colors.tint, borderColor: colors.tint },
                  { borderColor: colors.icon + '40' }
                ]}
                onPress={() => updateField('state', state)}
              >
                <ThemedText style={[
                  styles.optionButtonText,
                  fields.state === state && { color: '#fff' }
                ]}>
                  {state}
                </ThemedText>
              </TouchableOpacity>
            ))}
          </ThemedView>
        </ThemedView>
      </ThemedView>
    );
  }

  // דלת (Door)
  if (category === 'דלת') {
    return (
      <ThemedView style={styles.container}>
        <ThemedText style={styles.sectionTitle}>Door Measurements</ThemedText>
        {DOOR_FIELDS.map((field) => (
          <ThemedView key={field.key} style={styles.fieldGroup}>
            <ThemedText style={styles.fieldLabel}>{field.label}</ThemedText>
            <TextInput
              style={[styles.fieldInput, { 
                color: colors.text, 
                borderColor: colors.icon,
                backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f5f5f5'
              }]}
              placeholder="Enter value"
              placeholderTextColor={colors.icon}
              value={fields[field.key] || ''}
              onChangeText={(text) => updateField(field.key, text)}
              keyboardType="numeric"
            />
          </ThemedView>
        ))}
        
        {/* Door Option */}
        <ThemedView style={styles.fieldGroup}>
          <ThemedText style={styles.fieldLabel}>Door Option</ThemedText>
          <ThemedView style={styles.optionsContainer}>
            {DOOR_OPTIONS.map((option) => (
              <TouchableOpacity
                key={option}
                style={[
                  styles.optionButton,
                  fields.doorOption === option && { backgroundColor: colors.tint, borderColor: colors.tint },
                  { borderColor: colors.icon + '40' }
                ]}
                onPress={() => updateField('doorOption', option)}
              >
                <ThemedText style={[
                  styles.optionButtonText,
                  fields.doorOption === option && { color: '#fff' }
                ]}>
                  {option}
                </ThemedText>
              </TouchableOpacity>
            ))}
          </ThemedView>
        </ThemedView>
      </ThemedView>
    );
  }

  // קבוע (Fixed) - Will be implemented with drawing component
  if (category === 'קבוע') {
    return (
      <ThemedView style={styles.container}>
        <ThemedText style={styles.sectionTitle}>Fixed Window - Drawing Mode</ThemedText>
        <ThemedText style={styles.hintText}>
          Enter width and length, then draw your design with squares
        </ThemedText>
        
        <ThemedView style={styles.fieldGroup}>
          <ThemedText style={styles.fieldLabel}>Width</ThemedText>
          <TextInput
            style={[styles.fieldInput, { 
              color: colors.text, 
              borderColor: colors.icon,
              backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f5f5f5'
            }]}
            placeholder="Enter width"
            placeholderTextColor={colors.icon}
            value={fields.width || ''}
            onChangeText={(text) => updateField('width', text)}
            keyboardType="numeric"
          />
        </ThemedView>

        <ThemedView style={styles.fieldGroup}>
          <ThemedText style={styles.fieldLabel}>Length</ThemedText>
          <TextInput
            style={[styles.fieldInput, { 
              color: colors.text, 
              borderColor: colors.icon,
              backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f5f5f5'
            }]}
            placeholder="Enter length"
            placeholderTextColor={colors.icon}
            value={fields.length || ''}
            onChangeText={(text) => updateField('length', text)}
            keyboardType="numeric"
          />
        </ThemedView>

        {/* Drawing area placeholder - will be implemented separately */}
        <ThemedView style={[styles.drawingPlaceholder, { borderColor: colors.icon + '40' }]}>
          <IconSymbol name="square.grid.2x2" size={48} color={colors.icon} />
          <ThemedText style={styles.drawingPlaceholderText}>
            Drawing component will be implemented here
          </ThemedText>
          <ThemedText style={styles.drawingPlaceholderHint}>
            Users will be able to draw with squares
          </ThemedText>
        </ThemedView>

        {/* 4 sides option for רוחב הלבשות and גובה הלבשות */}
        <ThemedView style={styles.fieldGroup}>
          <ThemedView style={styles.switchContainer}>
            <ThemedText style={styles.fieldLabel}>Has 4 sides (רוחב הלבשות / גובה הלבשות)</ThemedText>
            <Switch
              value={fields.hasFourSides || false}
              onValueChange={(value) => updateField('hasFourSides', value)}
              trackColor={{ false: colors.icon + '40', true: colors.tint }}
              thumbColor={fields.hasFourSides ? '#fff' : colors.icon}
            />
          </ThemedView>
          {fields.hasFourSides && (
            <ThemedView style={styles.sidesSelector}>
              <ThemedText style={styles.fieldLabel}>Select sides:</ThemedText>
              <ThemedView style={styles.sidesGrid}>
                {['Top', 'Right', 'Bottom', 'Left'].map((side, index) => (
                  <TouchableOpacity
                    key={side}
                    style={[
                      styles.sideButton,
                      fields.selectedSides?.includes(index) && { backgroundColor: colors.tint, borderColor: colors.tint },
                      { borderColor: colors.icon + '40' }
                    ]}
                    onPress={() => {
                      const currentSides = fields.selectedSides || [];
                      const newSides = currentSides.includes(index)
                        ? currentSides.filter((i: number) => i !== index)
                        : [...currentSides, index];
                      updateField('selectedSides', newSides);
                    }}
                  >
                    <ThemedText style={[
                      styles.sideButtonText,
                      fields.selectedSides?.includes(index) && { color: '#fff' }
                    ]}>
                      {side}
                    </ThemedText>
                  </TouchableOpacity>
                ))}
              </ThemedView>
            </ThemedView>
          )}
        </ThemedView>
      </ThemedView>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
    marginTop: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  fieldGroup: {
    gap: 8,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  fieldInput: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  optionsContainer: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  optionButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  optionButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  drawingPlaceholder: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 200,
  },
  drawingPlaceholderText: {
    marginTop: 16,
    fontSize: 16,
    fontWeight: '500',
  },
  drawingPlaceholderHint: {
    marginTop: 8,
    fontSize: 14,
    opacity: 0.6,
  },
  hintText: {
    fontSize: 14,
    opacity: 0.7,
    marginBottom: 8,
  },
  sidesSelector: {
    marginTop: 8,
    gap: 8,
  },
  sidesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  sideButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    minWidth: 80,
    alignItems: 'center',
  },
  sideButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  shutterFieldsContainer: {
    marginTop: 12,
    gap: 12,
  },
  shutterField: {
    gap: 8,
  },
});
