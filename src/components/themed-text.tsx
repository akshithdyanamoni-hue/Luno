import { Platform, StyleSheet, Text, type TextProps } from 'react-native';

import { Colors, Fonts, ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type ThemedTextProps = TextProps & {
  type?:
    | 'default'
    | 'title'
    | 'small'
    | 'smallBold'
    | 'subtitle'
    | 'link'
    | 'linkPrimary'
    | 'code'
    | 'eyebrow'
    | 'tabLabel';
  themeColor?: ThemeColor;
};

export function ThemedText({ style, type = 'default', themeColor, ...rest }: ThemedTextProps) {
  const theme = useTheme();
  const color = themeColor ? theme[themeColorMap[themeColor]] : theme.text;

  return <Text style={[{ color }, styles[type], style]} {...rest} />;
}

const themeColorMap: Record<ThemeColor, keyof typeof import('@/constants/theme').Colors> = {
  background: 'background',
  surface: 'surface',
  surfaceLight: 'surfaceLight',
  primary: 'primary',
  text: 'text',
  muted: 'muted',
  border: 'border',
  success: 'success',
  white: 'white',
  backgroundElement: 'surface',
  backgroundSelected: 'surfaceLight',
  textSecondary: 'muted',
  onPrimary: 'background',
  accent: 'primary',
};

const styles = StyleSheet.create({
  small: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: 500,
  },
  smallBold: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: 700,
  },
  default: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: 500,
  },
  title: {
    fontSize: 38,
    fontWeight: 700,
    lineHeight: 44,
    letterSpacing: -1,
  },
  subtitle: {
    fontSize: 25,
    lineHeight: 32,
    fontWeight: 700,
    letterSpacing: -0.5,
  },
  link: {
    lineHeight: 30,
    fontSize: 14,
  },
  linkPrimary: {
    lineHeight: 30,
    fontSize: 14,
    color: Colors.primary,
  },
  code: {
    fontFamily: Fonts.mono,
    fontWeight: Platform.select({ android: 700 }) ?? 500,
    fontSize: 12,
  },
  eyebrow: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: 700,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  tabLabel: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: 600,
  },
});
