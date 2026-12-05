import { Gamepad2, Trophy, UserRound, Users } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { ScreenScrollView } from '@/components/screen-scroll-view';
import { Colors, Radius, Spacing } from '@/constants/theme';

const stats = [
  { label: 'Wins', Icon: Trophy },
  { label: 'Games', Icon: Gamepad2 },
  { label: 'Friends', Icon: Users },
];

export default function ProfileScreen() {
  return (
    <ScreenScrollView>
      <View style={styles.content}>
        <Text style={styles.eyebrow}>YOUR PLAYER SPACE</Text>
        <Text style={styles.heading}>Profile.</Text>

        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <UserRound color={Colors.primary} size={38} />
          </View>
          <Text style={styles.name}>Luno Player</Text>
          <Text style={styles.username}>@lunoplayer</Text>
          <Text style={styles.description}>Your gaming journey starts here.</Text>
        </View>

        <Text style={styles.sectionTitle}>Your statistics</Text>

        <View style={styles.stats}>
          {stats.map(({ label, Icon }) => (
            <View key={label} style={styles.statCard}>
              <Icon color={Colors.primary} size={22} />
              <Text style={styles.statValue}>0</Text>
              <Text style={styles.statLabel}>{label}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.note}>
          Your achievements and game history will appear here.
        </Text>
      </View>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: Spacing.md,
  },
  eyebrow: {
    color: Colors.primary,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
  },
  heading: {
    color: Colors.text,
    fontSize: 38,
    fontWeight: '800',
    marginTop: 12,
  },
  profileCard: {
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginTop: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  avatar: {
    width: 85,
    height: 85,
    borderRadius: 43,
    backgroundColor: Colors.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  name: {
    color: Colors.text,
    fontSize: 21,
    fontWeight: '700',
    marginTop: Spacing.md,
  },
  username: {
    color: Colors.primary,
    fontSize: 13,
    marginTop: 5,
  },
  description: {
    color: Colors.muted,
    fontSize: 12,
    marginTop: 12,
  },
  sectionTitle: {
    color: Colors.text,
    fontSize: 19,
    fontWeight: '700',
    marginTop: 35,
    marginBottom: Spacing.md,
  },
  stats: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    paddingVertical: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statValue: {
    color: Colors.text,
    fontSize: 23,
    fontWeight: '800',
    marginTop: 12,
  },
  statLabel: {
    color: Colors.muted,
    fontSize: 11,
    marginTop: 5,
  },
  note: {
    color: Colors.muted,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 30,
  },
});
