import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import React from 'react';
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

export type SheetModalSize = 'compact' | 'large';

export function sheetLineBorder(colors: (typeof Colors)['light']): string {
  return (colors as { border?: string }).border ?? colors.icon + '28';
}

export function useSheetModalMetrics() {
  const { width: winW, height: winH } = useWindowDimensions();
  return {
    wide: winW >= 560,
    listMaxHeight: Math.round(winH * 0.34),
  };
}

type SheetModalProps = {
  visible: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: SheetModalSize;
  statusBarTranslucent?: boolean;
  sheetStyle?: StyleProp<ViewStyle>;
};

/**
 * Bottom sheet (מובייל) / כרטיס ממורכז (מסך רחב) – אותו דפוס כמו במסך חומרים.
 */
export function SheetModal({
  visible,
  onClose,
  title,
  children,
  size = 'compact',
  statusBarTranslucent = true,
  sheetStyle,
}: SheetModalProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { wide } = useSheetModalMetrics();
  const lineBorder = sheetLineBorder(colors);

  return (
    <Modal
      visible={visible}
      animationType={wide ? 'fade' : 'slide'}
      transparent
      statusBarTranslucent={statusBarTranslucent}
      onRequestClose={onClose}
    >
      <View style={[styles.modalRoot, wide && styles.modalRootCentered, styles.modalBackdropTint]}>
        <Pressable style={styles.modalBackdropFill} onPress={onClose} />
        <ThemedView
          lightColor="#fff"
          darkColor={Colors.dark.background}
          style={[
            styles.pickerSheet,
            size === 'compact' ? styles.pickerSheetCompact : styles.pickerSheetLarge,
            wide && (size === 'compact' ? styles.pickerSheetCentered : styles.pickerSheetLargeCentered),
            sheetStyle,
          ]}
        >
          {!wide ? (
            <View style={[styles.modalHandle, { backgroundColor: colors.icon + '2E' }]} />
          ) : null}
          <ThemedView style={[styles.modalHeader, { borderBottomColor: lineBorder }]}>
            <ThemedText style={[styles.modalTitle, { color: colors.text }]}>{title}</ThemedText>
            <TouchableOpacity
              onPress={onClose}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              style={styles.modalCloseHit}
            >
              <IconSymbol name="xmark" size={20} color={colors.icon} />
            </TouchableOpacity>
          </ThemedView>
          {children}
        </ThemedView>
      </View>
    </Modal>
  );
}

export const sheetModalStyles = StyleSheet.create({
  modalSearchRow: {
    marginBottom: 8,
    minHeight: 40,
    paddingHorizontal: 10,
    paddingVertical: 0,
  },
  modalSearchInput: {
    fontSize: 14,
  },
  pickerScroll: { flexGrow: 0 },
  orderOption: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    marginBottom: 6,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth,
  },
  orderOptionBody: {
    flex: 1,
    paddingEnd: 8,
  },
  orderOptionText: {
    fontSize: 15,
    fontWeight: '600',
  },
  orderOptionSubtext: {
    fontSize: 12,
    opacity: 0.72,
    marginTop: 2,
  },
  emptyPickerContainer: {
    paddingVertical: 20,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  emptyPickerText: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 6,
    textAlign: 'center',
  },
  emptyPickerSubtext: {
    fontSize: 13,
    opacity: 0.72,
    textAlign: 'center',
    lineHeight: 18,
  },
});

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalRootCentered: {
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  modalBackdropTint: {
    backgroundColor: 'rgba(0, 0, 0, 0.42)',
  },
  modalBackdropFill: {
    ...StyleSheet.absoluteFillObject,
  },
  pickerSheet: {
    width: '100%',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingHorizontal: 14,
    paddingTop: 4,
    paddingBottom: Platform.OS === 'ios' ? 26 : 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -3 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
      },
      android: { elevation: 14 },
      default: {},
    }),
  },
  pickerSheetCompact: {
    maxHeight: '46%',
  },
  pickerSheetLarge: {
    maxHeight: '92%',
  },
  pickerSheetCentered: {
    maxHeight: 380,
    borderRadius: 16,
    maxWidth: 392,
    alignSelf: 'center',
    paddingTop: 12,
  },
  pickerSheetLargeCentered: {
    maxHeight: '88%',
    maxWidth: 560,
    alignSelf: 'center',
    width: '100%',
    borderRadius: 16,
    paddingTop: 12,
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 6,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    paddingBottom: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: -0.2,
    flex: 1,
    paddingEnd: 8,
  },
  modalCloseHit: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
