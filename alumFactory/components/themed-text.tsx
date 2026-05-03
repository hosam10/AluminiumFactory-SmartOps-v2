import { StyleSheet, Text, type TextProps } from 'react-native';

import { useThemeColor } from '@/hooks/use-theme-color';
import { Typography } from '@/constants/theme';

export type ThemedTextProps = TextProps & {
  lightColor?: string;
  darkColor?: string;
  type?: 'default' | 'title' | 'defaultSemiBold' | 'subtitle' | 'link' | 'display' | 'body' | 'bodyStrong' | 'caption' | 'captionStrong' | 'overline';
};

export function ThemedText({
  style,
  lightColor,
  darkColor,
  type = 'default',
  ...rest
}: ThemedTextProps) {
  const color = useThemeColor({ light: lightColor, dark: darkColor }, 'text');
  const tint = useThemeColor({}, 'tint');

  return (
    <Text
      style={[
        { color: type === 'link' ? tint : color },
        type === 'default' ? styles.default : undefined,
        type === 'title' ? styles.title : undefined,
        type === 'defaultSemiBold' ? styles.defaultSemiBold : undefined,
        type === 'subtitle' ? styles.subtitle : undefined,
        type === 'link' ? styles.link : undefined,
        type === 'display' ? styles.display : undefined,
        type === 'body' ? styles.body : undefined,
        type === 'bodyStrong' ? styles.bodyStrong : undefined,
        type === 'caption' ? styles.caption : undefined,
        type === 'captionStrong' ? styles.captionStrong : undefined,
        type === 'overline' ? styles.overline : undefined,
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  default: {
    ...Typography.body,
  },
  defaultSemiBold: {
    ...Typography.bodyStrong,
  },
  title: {
    ...Typography.title,
  },
  subtitle: {
    ...Typography.subtitle,
  },
  link: {
    ...Typography.body,
    lineHeight: 30,
    fontWeight: '600',
  },
  display: {
    ...Typography.display,
  },
  body: {
    ...Typography.body,
  },
  bodyStrong: {
    ...Typography.bodyStrong,
  },
  caption: {
    ...Typography.caption,
  },
  captionStrong: {
    ...Typography.captionStrong,
  },
  overline: {
    ...Typography.overline,
  },
});
