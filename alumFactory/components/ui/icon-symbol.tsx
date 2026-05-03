// Fallback for using MaterialIcons on Android and web.

import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { SymbolWeight, SymbolViewProps } from 'expo-symbols';
import { ComponentProps } from 'react';
import { OpaqueColorValue, type StyleProp, type TextStyle } from 'react-native';

type IconMapping = Record<SymbolViewProps['name'], ComponentProps<typeof MaterialIcons>['name']>;
type IconSymbolName = keyof typeof MAPPING;

/**
 * Add your SF Symbols to Material Icons mappings here.
 * - see Material Icons in the [Icons Directory](https://icons.expo.fyi).
 * - see SF Symbols in the [SF Symbols](https://developer.apple.com/sf-symbols/) app.
 */
const MAPPING = {
  'house.fill': 'home',
  'paperplane.fill': 'send',
  'chevron.left.forwardslash.chevron.right': 'code',
  'chevron.right': 'chevron-right',
  'cube.box.fill': 'inventory',
  'cube.box': 'inventory-2',
  'doc.text.fill': 'description',
  'doc.text': 'description',
  'person.2.fill': 'people',
  'person.2': 'people-outline',
  'ruler.fill': 'straighten',
  'ruler': 'straighten',
  'arrow.right.square': 'logout',
  'plus': 'add',
  'pencil': 'edit',
  'trash': 'delete',
  'xmark.circle.fill': 'cancel',
  xmark: 'close',
  'chevron.down': 'keyboard-arrow-down',
  'chevron.up': 'keyboard-arrow-up',
  'envelope': 'email',
  'lock': 'lock-outline',
  'lock.fill': 'lock',
  'person': 'person-outline',
  'person.fill': 'person',
  'person.badge.plus': 'person-add',
  'eye': 'visibility',
  'eye.slash': 'visibility-off',
  'chevron.left': 'chevron-left',
  'magnifyingglass': 'search',
  'printer': 'print',
  'arrow.triangle.2.circlepath': 'refresh',
  'arrow.clockwise': 'refresh',
  'arrow.up.circle.fill': 'send',
  'building.2': 'business',
  /** תאריך / סשן */
  calendar: 'event',
  /** תוכנית חיתוך / גזירה */
  scissors: 'content-cut',
  'photo.stack': 'collections',
  'photo.badge.plus': 'add-photo-alternate',
  'square.stack.3d.up.fill': 'layers',
  'square.stack.3d.up': 'layers',
  'checkmark.circle.fill': 'check-circle',
} as IconMapping;

/**
 * An icon component that uses native SF Symbols on iOS, and Material Icons on Android and web.
 * This ensures a consistent look across platforms, and optimal resource usage.
 * Icon `name`s are based on SF Symbols and require manual mapping to Material Icons.
 */
export function IconSymbol({
  name,
  size = 24,
  color,
  style,
}: {
  name: IconSymbolName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
  return <MaterialIcons color={color} size={size} name={MAPPING[name]} style={style} />;
}
