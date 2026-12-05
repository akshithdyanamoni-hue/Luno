import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';

export function BrandMark() {
  return (
    <View accessibilityLabel="Luno" style={styles.container}>
      <ThemedView type="primary" style={styles.symbol}>
        <ThemedText type="smallBold" themeColor="onPrimary" style={styles.letter}>
          l
        </ThemedText>
      </ThemedView>
      <ThemedText type="subtitle" style={styles.wordmark}>
        luno
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  symbol: {
    height: 32,
    width: 32,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  letter: {
    fontSize: 21,
    lineHeight: 26,
    fontWeight: 700,
  },
  wordmark: {
    fontSize: 23,
    lineHeight: 28,
    letterSpacing: -0.8,
  },
});
