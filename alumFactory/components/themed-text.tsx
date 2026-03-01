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
    fontFamily: Typography.fontFamily,
    fontSize: Typography.body.fontSize,
    lineHeight: Typography.body.lineHeight,
    fontWeight: Typography.body.fontWeight,
  },
  defaultSemiBold: {
    fontFamily: Typography.fontFamily,
    ...Typography.bodyStrong,
  },
  title: {
    fontFamily: Typography.fontFamily,
    ...Typography.title,
  },
  subtitle: {
    fontFamily: Typography.fontFamily,
    ...Typography.subtitle,
  },
  link: {
    fontFamily: Typography.fontFamily,
    fontSize: Typography.body.fontSize,
    lineHeight: 30,
    fontWeight: '600',
  },
  display: {
    fontFamily: Typography.fontFamily,
    ...Typography.display,
  },
  body: {
    fontFamily: Typography.fontFamily,
    ...Typography.body,
  },
  bodyStrong: {
    fontFamily: Typography.fontFamily,
    ...Typography.bodyStrong,
  },
  caption: {
    fontFamily: Typography.fontFamily,
    ...Typography.caption,
  },
  captionStrong: {
    fontFamily: Typography.fontFamily,
    ...Typography.captionStrong,
  },
  overline: {
    fontFamily: Typography.fontFamily,
    ...Typography.overline,
  },
});
