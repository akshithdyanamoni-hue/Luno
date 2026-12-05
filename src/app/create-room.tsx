import { useState } from 'react';
import { ArrowLeft } from 'lucide-react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import RoomOption from '@/components/room/room-option';
import { Colors, Radius, Spacing } from '@/constants/theme';

type RoomGame = 'Ludo' | 'UNO';
type RoomPrivacy = 'Private' | 'Public';

const roomCodeCharacters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const playerOptions: Record<RoomGame, string[]> = {
  Ludo: ['2', '3', '4'],
  UNO: ['2', '3', '4', '5', '6'],
};

function createRoomCode() {
  return Array.from({ length: 6 }, () => {
    const index = Math.floor(Math.random() * roomCodeCharacters.length);
    return roomCodeCharacters[index];
  }).join('');
}

export default function CreateRoomScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ game?: string }>();
  const { width } = useWindowDimensions();
  const isWide = width >= 700;
  const [game, setGame] = useState<RoomGame>(params.game === 'UNO' ? 'UNO' : 'Ludo');
  const [capacity, setCapacity] = useState(params.game === 'UNO' ? '6' : '4');
  const [privacy, setPrivacy] = useState<RoomPrivacy>('Private');

  const createRoom = () => {
    router.push({
      pathname: '/room/[id]',
      params: {
        id: createRoomCode(),
        game,
        capacity,
        privacy,
      },
    });
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            maxWidth: isWide ? 650 : 520,
            paddingHorizontal: isWide ? Spacing.xl : 20,
          },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.back()}
          style={({ pressed }) => [styles.back, pressed && styles.pressed]}>
          <ArrowLeft color={Colors.text} size={21} />
          <Text style={styles.backText}>Back</Text>
        </Pressable>

        <Text style={styles.eyebrow}>LET&apos;S GET STARTED</Text>
        <Text style={styles.heading}>Create a room.</Text>
        <Text style={styles.subtitle}>Set things up and invite your friends.</Text>

        <Text style={styles.section}>Choose your game</Text>
        <View accessibilityRole="radiogroup">
          <RoomOption
            title="Ludo"
            description="Roll the dice and compete."
            selected={game === 'Ludo'}
            onPress={() => {
              setGame('Ludo');
              setCapacity('4');
            }}
          />
          <RoomOption
            title="UNO"
            description="Make every card count."
            selected={game === 'UNO'}
            onPress={() => {
              setGame('UNO');
              setCapacity('6');
            }}
          />
        </View>

        <Text style={styles.section}>Maximum players</Text>
        <View accessibilityRole="radiogroup" style={styles.playerOptions}>
          {playerOptions[game].map((option) => {
            const selected = capacity === option;
            return (
              <Pressable
                key={option}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                onPress={() => setCapacity(option)}
                style={({ pressed }) => [
                  styles.capacity,
                  selected && styles.capacitySelected,
                  pressed && styles.pressed,
                ]}>
                <Text style={[styles.capacityText, selected && styles.capacityTextSelected]}>
                  {option}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.section}>Room visibility</Text>
        <View accessibilityRole="radiogroup">
          <RoomOption
            title="Private room"
            description="Only invited players can join."
            selected={privacy === 'Private'}
            onPress={() => setPrivacy('Private')}
          />
          <RoomOption
            title="Public room"
            description="Allow other players to discover it."
            selected={privacy === 'Public'}
            onPress={() => setPrivacy('Public')}
          />
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={createRoom}
          style={({ pressed }) => [
            styles.createButton,
            isWide && styles.createButtonWide,
            pressed && styles.pressed,
          ]}>
          <Text style={styles.createText}>Create room</Text>
        </Pressable>
        <Text style={styles.note}>
          Room codes are prototype-only until our backend is connected.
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
    paddingTop: Spacing.lg,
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
    letterSpacing: 2,
    fontWeight: '700',
  },
  heading: {
    color: Colors.text,
    fontSize: 34,
    fontWeight: '800',
    marginTop: 12,
  },
  subtitle: {
    color: Colors.muted,
    fontSize: 13,
    marginTop: 8,
  },
  section: {
    color: Colors.text,
    fontSize: 15,
    fontWeight: '700',
    marginTop: 28,
    marginBottom: Spacing.sm,
  },
  playerOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  capacity: {
    minWidth: 48,
    minHeight: 48,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  capacitySelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  capacityText: {
    color: Colors.text,
    fontWeight: '700',
  },
  capacityTextSelected: {
    color: Colors.background,
  },
  createButton: {
    minHeight: 54,
    width: '100%',
    marginTop: 30,
    backgroundColor: Colors.primary,
    padding: Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.md,
  },
  createButtonWide: {
    width: 240,
  },
  createText: {
    color: Colors.background,
    fontWeight: '800',
    fontSize: 14,
  },
  note: {
    color: Colors.muted,
    fontSize: 11,
    lineHeight: 17,
    textAlign: 'center',
    marginTop: Spacing.md,
  },
});
