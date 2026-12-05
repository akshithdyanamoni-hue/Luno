import { Link, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { BrandMark } from '@/components/brand-mark';
import { PrimaryButton } from '@/components/primary-button';
import { ScreenScrollView } from '@/components/screen-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { getGameById } from '@/services/game-service';

export default function GameScreen() {
  const { gameId } = useLocalSearchParams<{ gameId: string }>();
  const game = getGameById(gameId);

  return (
    <ScreenScrollView>
      <View style={styles.content}>
        <BrandMark />
        <ThemedView
          style={[styles.illustration, { backgroundColor: game?.accent ?? '#E9E4FF' }]}>
          <ThemedText style={styles.emoji}>{game?.emoji ?? '🎲'}</ThemedText>
        </ThemedView>
        <View style={styles.copy}>
          <ThemedText type="eyebrow" themeColor="primary">
            {game ? game.category : 'GAME'}
          </ThemedText>
          <ThemedText type="title">{game?.title ?? 'A new game awaits.'}</ThemedText>
          <ThemedText type="default" themeColor="textSecondary">
            {game
              ? `${game.description} The game experience is coming soon.`
              : 'We couldn’t find that game, but there are plenty more to explore.'}
          </ThemedText>
        </View>
        <Link href="/games" asChild>
          <PrimaryButton label="Back to games" />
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
