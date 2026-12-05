import { ArrowRight, Gamepad2, Plus, Sparkles, Users } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors, Radius, Spacing } from '@/constants/theme';

const games = [
  {
    name: 'Ludo',
    description: 'Roll the dice. Own the board.',
    players: '2–4 players',
    icon: '🎲',
  },
  {
    name: 'UNO',
    description: 'One card can change everything.',
    players: '2–6 players',
    icon: '🃏',
  },
];

export default function HomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.logo}>luno.</Text>
            <Text style={styles.subtitle}>YOUR SPACE TO PLAY</Text>
          </View>

          <Pressable
            accessibilityRole="image"
            accessibilityLabel="Profile avatar"
            style={styles.avatar}>
            <Text style={styles.avatarText}>A</Text>
          </Pressable>
        </View>

        <View style={styles.welcome}>
          <View style={styles.eyebrow}>
            <Sparkles size={14} color={Colors.primary} />
            <Text style={styles.eyebrowText}>THE GAME STARTS HERE</Text>
          </View>

          <Text style={styles.heading}>
            Play together.{'\n'}
            <Text style={styles.headingAccent}>Stay a little longer.</Text>
          </Text>

          <Text style={styles.description}>
            Your friends are just one room away. Pick a game and make some memories.
          </Text>
        </View>

        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Create room"
            onPress={() => router.push('/create-room')}
            style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}>
            <Plus size={19} color={Colors.background} />
            <Text style={styles.primaryButtonText}>Create room</Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Join a room"
            onPress={() => router.push('/join-room')}
            style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}>
            <Users size={19} color={Colors.text} />
            <Text style={styles.secondaryButtonText}>Join a room</Text>
          </Pressable>
        </View>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Pick your game</Text>
            <Text style={styles.sectionSubtitle}>A little competition never hurts.</Text>
          </View>

          <Gamepad2 size={23} color={Colors.primary} />
        </View>

        {games.map((game) => (
          <Pressable
            key={game.name}
            accessibilityRole="button"
            accessibilityLabel={`${game.name}, ${game.players}`}
            onPress={() =>
              router.push({
                pathname: '/create-room',
                params: { game: game.name },
              })
            }
            style={({ pressed }) => [styles.gameCard, pressed && styles.pressed]}>
            <View style={styles.gameIcon}>
              <Text style={styles.gameEmoji}>{game.icon}</Text>
            </View>

            <View style={styles.gameInfo}>
              <Text style={styles.gameName}>{game.name}</Text>
              <Text style={styles.gameDescription}>{game.description}</Text>
              <Text style={styles.playerCount}>{game.players}</Text>
            </View>

            <ArrowRight size={20} color={Colors.primary} />
          </Pressable>
        ))}

        <View style={styles.footer}>
          <Text style={styles.footerText}>MADE FOR THE MOMENTS BETWEEN THE GAMES.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    padding: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: 50,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logo: {
    color: Colors.text,
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -1.5,
  },
  subtitle: {
    color: Colors.muted,
    fontSize: 9,
    letterSpacing: 2,
    marginTop: 2,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: Radius.full,
    backgroundColor: Colors.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  avatarText: {
    color: Colors.text,
    fontWeight: '700',
    fontSize: 16,
  },
  welcome: {
    marginTop: 58,
  },
  eyebrow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  eyebrowText: {
    color: Colors.primary,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.7,
  },
  heading: {
    color: Colors.text,
    fontSize: 38,
    fontWeight: '800',
    letterSpacing: -1.8,
    lineHeight: 46,
    marginTop: 20,
  },
  headingAccent: {
    color: Colors.primary,
  },
  description: {
    color: Colors.muted,
    fontSize: 14,
    lineHeight: 23,
    marginTop: 15,
    maxWidth: 310,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 30,
  },
  primaryButton: {
    flex: 1,
    backgroundColor: Colors.primary,
    borderRadius: Radius.md,
    paddingVertical: 17,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  primaryButtonText: {
    color: Colors.background,
    fontWeight: '700',
    fontSize: 13,
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingVertical: 17,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  secondaryButtonText: {
    color: Colors.text,
    fontWeight: '600',
    fontSize: 13,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 48,
    marginBottom: 18,
  },
  sectionTitle: {
    color: Colors.text,
    fontSize: 21,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  sectionSubtitle: {
    color: Colors.muted,
    fontSize: 12,
    marginTop: 5,
  },
  gameCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: 13,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 14,
  },
  gameIcon: {
    width: 58,
    height: 58,
    backgroundColor: Colors.surfaceLight,
    borderRadius: Radius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gameEmoji: {
    fontSize: 29,
  },
  gameInfo: {
    flex: 1,
  },
  gameName: {
    color: Colors.text,
    fontWeight: '700',
    fontSize: 16,
  },
  gameDescription: {
    color: Colors.muted,
    fontSize: 11,
    marginTop: 5,
  },
  playerCount: {
    color: Colors.primary,
    fontSize: 10,
    fontWeight: '600',
    marginTop: 7,
  },
  footer: {
    marginTop: 35,
    alignItems: 'center',
  },
  footerText: {
    color: Colors.muted,
    fontSize: 8,
    letterSpacing: 1.5,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.8,
  },
});
