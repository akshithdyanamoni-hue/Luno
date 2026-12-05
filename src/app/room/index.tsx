import { Link } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { BrandMark } from '@/components/brand-mark';
import { PrimaryButton } from '@/components/primary-button';
import { ScreenScrollView } from '@/components/screen-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';

export default function RoomScreen() {
  return (
    <ScreenScrollView>
      <View style={styles.content}>
        <BrandMark />
        <ThemedView type="accent" style={styles.illustration}>
          <ThemedText style={styles.emoji}>🪩</ThemedText>
        </ThemedView>
        <View style={styles.copy}>
          <ThemedText type="eyebrow" themeColor="primary">
            A SPACE FOR YOUR PEOPLE
          </ThemedText>
          <ThemedText type="title">Room to play.</ThemedText>
          <ThemedText type="default" themeColor="textSecondary">
            Group rooms are on their way. In the meantime, pick a game and get the fun started.
          </ThemedText>
        </View>
        <Link href="/games" asChild>
          <PrimaryButton label="Browse games" />
        </Link>
      </View>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    justifyContent: 'center',
    gap: Spacing.four,
    paddingVertical: Spacing.five,
  },
  illustration: {
    height: 190,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 82,
  },
  copy: {
    gap: Spacing.two,
  },
});
