import { Gamepad2, Search, Sparkles } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import GameCard from '@/components/game-card';
import { ScreenScrollView } from '@/components/screen-scroll-view';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { getGames } from '@/services/game-service';

export default function GamesScreen() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const filteredGames = getGames().filter((game) =>
    game.title.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const handleGamePress = (gameName: string) => {
    router.push({
      pathname: '/create-room',
      params: { game: gameName },
    });
  };

  return (
    <ScreenScrollView>
      <View style={styles.content}>
        <View style={styles.heading}>
          <Text style={styles.eyebrow}>THE LUNO COLLECTION</Text>
          <Text style={styles.title}>Games.</Text>
          <Text style={styles.subtitle}>Pick your game. Bring your people.</Text>
        </View>

        <View style={styles.searchBox}>
          <Search size={19} color={Colors.muted} />
          <TextInput
            accessibilityLabel="Find a game"
            value={search}
            onChangeText={setSearch}
            placeholder="Find a game..."
            placeholderTextColor={Colors.muted}
            style={styles.searchInput}
            returnKeyType="search"
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>All games</Text>
            <Text style={styles.sectionSubtitle}>
              {filteredGames.length}{' '}
              {filteredGames.length === 1 ? 'game' : 'games'} available
            </Text>
          </View>
          <Gamepad2 color={Colors.primary} size={23} />
        </View>

        {filteredGames.length > 0 ? (
          filteredGames.map((game) => (
            <GameCard
              key={game.id}
              name={game.title}
              description={game.description}
              players={game.players}
              emoji={game.emoji}
              onPress={() => handleGamePress(game.title)}
            />
          ))
        ) : (
          <View style={styles.empty}>
            <Sparkles size={30} color={Colors.primary} />
            <Text style={styles.emptyTitle}>No games found</Text>
            <Text style={styles.emptyText}>Try searching for another game.</Text>
          </View>
        )}

        <Text style={styles.footer}>MORE GAMES. MORE MEMORIES.</Text>
      </View>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.md,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
  },
  heading: {
    marginBottom: Spacing.sm,
  },
  eyebrow: {
    color: Colors.primary,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
  },
  title: {
    color: Colors.text,
    fontSize: 38,
    fontWeight: '800',
    marginTop: 12,
  },
  subtitle: {
    color: Colors.muted,
    fontSize: 13,
    marginTop: 7,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 15,
    height: 54,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    color: Colors.text,
    fontSize: 14,
    minWidth: 0,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 22,
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    color: Colors.text,
    fontSize: 20,
    fontWeight: '700',
  },
  sectionSubtitle: {
    color: Colors.muted,
    fontSize: 12,
    marginTop: 5,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 50,
    gap: 12,
  },
  emptyTitle: {
    color: Colors.text,
    fontSize: 17,
    fontWeight: '700',
  },
  emptyText: {
    color: Colors.muted,
    fontSize: 12,
  },
  footer: {
    textAlign: 'center',
    color: Colors.muted,
    fontSize: 9,
    letterSpacing: 1.5,
    marginTop: 14,
  },
});
