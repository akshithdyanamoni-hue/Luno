import { UserRound } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';

type PlayerSlotProps = {
  name?: string;
  host?: boolean;
};

export default function PlayerSlot({ name, host = false }: PlayerSlotProps) {
  const occupied = Boolean(name);

  return (
    <View style={styles.container}>
      <View style={[styles.avatar, occupied && styles.occupied]}>
        <UserRound color={occupied ? Colors.primary : Colors.muted} size={25} />
      </View>
      <Text numberOfLines={1} style={styles.name}>
        {name || 'Waiting...'}
      </Text>
      <Text style={styles.status}>{host ? 'HOST' : occupied ? 'JOINED' : 'EMPTY SLOT'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: 144,
    alignItems: 'center',
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: Radius.full,
    backgroundColor: Colors.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  occupied: {
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  name: {
    maxWidth: '100%',
    color: Colors.text,
    fontSize: 12,
    fontWeight: '700',
  },
  status: {
    color: Colors.muted,
    fontSize: 9,
    marginTop: 6,
    letterSpacing: 1,
  },
});
