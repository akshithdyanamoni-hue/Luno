import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Play, Users } from 'lucide-react-native';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import PlayerSlot from '@/components/room/player-slot';
import RoomCode from '@/components/room/room-code';
import { Colors, Radius, Spacing } from '@/constants/theme';

type RoomParams = {
  id?: string | string[];
  game?: string | string[];
  capacity?: string | string[];
  privacy?: string | string[];
};

function firstParam(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value;
}

export default function RoomLobbyScreen() {
  const router = useRouter();
  const { id, game, capacity, privacy } = useLocalSearchParams<RoomParams>();
  const { width } = useWindowDimensions();
  const isWide = width >= 700;
  const roomId = firstParam(id) || '------';
  const roomGame = firstParam(game) || 'Ludo';
  const roomPrivacy = firstParam(privacy) || 'Unknown';
  const parsedCapacity = Number(firstParam(capacity)) || 4;
  const playerCapacity = Math.min(Math.max(parsedCapacity, 2), 6);
  const slots = Array.from({ length: playerCapacity }, (_, index) => index);

  const startGame = () => {
    const message = 'The multiplayer game engine will be connected in a later phase.';
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined') {
        window.alert(`Coming soon!\n\n${message}`);
      }
      return;
    }

    Alert.alert('Coming soon!', message);
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            maxWidth: isWide ? 700 : 600,
            paddingHorizontal: isWide ? Spacing.xl : 20,
          },
        ]}
        showsVerticalScrollIndicator={false}>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.replace('/(tabs)')}
          style={({ pressed }) => [styles.back, pressed && styles.pressed]}>
          <ArrowLeft size={20} color={Colors.text} />
          <Text style={styles.backText}>Leave lobby</Text>
        </Pressable>

        <Text style={styles.eyebrow}>YOUR GAME ROOM</Text>
        <Text style={styles.heading}>Waiting lobby.</Text>
        <Text style={styles.subtitle}>Invite your friends and get ready to play.</Text>

        <View style={styles.details}>
          <View style={styles.detail}>
            <Text style={styles.detailLabel}>GAME</Text>
            <Text style={styles.detailValue}>{roomGame}</Text>
          </View>
          <View style={styles.detail}>
            <Text style={styles.detailLabel}>VISIBILITY</Text>
            <Text style={styles.detailValue}>{roomPrivacy}</Text>
          </View>
        </View>

        <RoomCode code={roomId} />

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Players</Text>
          <View style={styles.playerCount}>
            <Users size={15} color={Colors.primary} />
            <Text style={styles.countText}>1 / {playerCapacity}</Text>
          </View>
        </View>

        <View style={styles.playerGrid}>
          {slots.map((slot) => (
            <View
              key={slot}
              style={[styles.slot, { width: isWide ? '23%' : '47%' }]}>
              <PlayerSlot name={slot === 0 ? 'You (Host)' : undefined} host={slot === 0} />
            </View>
          ))}
        </View>

        <View style={styles.waiting}>
          <Text style={styles.waitingText}>Waiting for other players to join...</Text>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={startGame}
          style={({ pressed }) => [styles.startButton, pressed && styles.pressed]}>
          <Play size={18} color={Colors.background} />
          <Text style={styles.startText}>Start game</Text>
        </Pressable>
        <Text style={styles.note}>
          This is a local lobby preview; multiplayer synchronization is planned for later phases.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    width: '100%',
    alignSelf: 'center',
    paddingTop: Spacing.md,
    paddingBottom: 50,
  },
  back: {
    minHeight: 44,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  pressed: {
    opacity: 0.75,
  },
  backText: {
    color: Colors.text,
    fontSize: 13,
  },
  eyebrow: {
    color: Colors.primary,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
  },
  heading: {
    color: Colors.text,
    fontSize: 33,
    fontWeight: '800',
    marginTop: Spacing.sm,
  },
  subtitle: {
    color: Colors.muted,
    fontSize: 13,
    marginTop: Spacing.sm,
    marginBottom: Spacing.md,
  },
  details: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    gap: Spacing.md,
  },
  detail: {
    flex: 1,
  },
  detailLabel: {
    color: Colors.muted,
    fontSize: 9,
    letterSpacing: 1.2,
  },
  detailValue: {
    color: Colors.text,
    fontSize: 15,
    fontWeight: '700',
    marginTop: 7,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    color: Colors.text,
    fontSize: 18,
    fontWeight: '700',
  },
  playerCount: {
    flexDirection: 'row',
    gap: 7,
    alignItems: 'center',
  },
  countText: {
    color: Colors.primary,
    fontSize: 12,
  },
  playerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    gap: Spacing.sm,
  },
  slot: {
    minWidth: 0,
  },
  waiting: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginTop: Spacing.md,
  },
  waitingText: {
    color: Colors.muted,
    textAlign: 'center',
    fontSize: 12,
  },
  startButton: {
    minHeight: 54,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.primary,
    padding: Spacing.md,
    borderRadius: Radius.md,
    marginTop: Spacing.md,
  },
  startText: {
    color: Colors.background,
    fontWeight: '800',
  },
  note: {
    color: Colors.muted,
    fontSize: 10,
    lineHeight: 16,
    textAlign: 'center',
    marginTop: Spacing.md,
  },
});
