import { View, type ViewProps } from 'react-native';

import { ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type ThemedViewProps = ViewProps & {
  lightColor?: string;
  darkColor?: string;
  type?: ThemeColor;
};

export function ThemedView({ style, lightColor, darkColor, type, ...otherProps }: ThemedViewProps) {
  const theme = useTheme();
  const backgroundColor = type ? theme[themeColorMap[type]] : theme.background;

  return <View style={[{ backgroundColor }, style]} {...otherProps} />;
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
