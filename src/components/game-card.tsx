import { ArrowRight } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Radius } from '@/constants/theme';

type GameCardProps = {
  name: string;
  description: string;
  players: string;
  emoji: string;
  onPress?: () => void;
};

export default function GameCard({
  name,
  description,
  players,
  emoji,
  onPress,
}: GameCardProps) {
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={`${name}, ${players}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={styles.iconBox}>
        <Text style={styles.emoji}>{emoji}</Text>
      </View>

      <View style={styles.info}>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.description}>{description}</Text>
        <Text style={styles.players}>{players}</Text>
      </View>

      <ArrowRight color={Colors.primary} size={20} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 14,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 14,
  },
  pressed: {
    opacity: 0.7,
  },
  iconBox: {
    width: 62,
    height: 62,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 30,
  },
  info: {
    flex: 1,
  },
  name: {
    color: Colors.text,
    fontSize: 17,
    fontWeight: '700',
  },
  description: {
    color: Colors.muted,
    fontSize: 12,
    marginTop: 5,
  },
  players: {
    color: Colors.primary,
    fontSize: 11,
    marginTop: 7,
    fontWeight: '600',
  },
});
