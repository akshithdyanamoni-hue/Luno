import { useState } from 'react';
import { ArrowLeft, DoorOpen } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors, Radius, Spacing } from '@/constants/theme';

export default function JoinRoomScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isWide = width >= 700;
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const joinRoom = () => {
    const roomCode = code.trim().toUpperCase();
    if (!/^[A-Z0-9]{6}$/.test(roomCode)) {
      setError('Enter a valid six-character room code.');
      return;
    }

    router.push({
      pathname: '/room/[id]',
      params: { id: roomCode },
    });
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <View
        style={[
          styles.content,
          {
            maxWidth: isWide ? 500 : 520,
            paddingHorizontal: isWide ? Spacing.xl : 20,
          },
        ]}>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.back()}
          style={({ pressed }) => [styles.back, pressed && styles.pressed]}>
          <ArrowLeft color={Colors.text} size={21} />
          <Text style={styles.backText}>Back</Text>
        </Pressable>

        <View style={styles.icon}>
          <DoorOpen color={Colors.primary} size={35} />
        </View>
        <Text style={styles.heading}>Join a room.</Text>
        <Text style={styles.subtitle}>
          Got an invitation? Enter your friend&apos;s room code.
        </Text>

        <Text style={styles.label}>SIX-CHARACTER ROOM CODE</Text>
        <TextInput
          accessibilityLabel="Six-character room code"
          value={code}
          onChangeText={(value) => {
            setCode(value.replace(/[^a-zA-Z0-9]/g, '').slice(0, 6).toUpperCase());
            setError('');
          }}
          onSubmitEditing={joinRoom}
          placeholder="ABC123"
          placeholderTextColor={Colors.muted}
          maxLength={6}
          autoCapitalize="characters"
          autoCorrect={false}
          returnKeyType="go"
          style={[styles.input, error ? styles.inputError : null]}
        />
        {error ? (
          <Text accessibilityLiveRegion="polite" style={styles.error}>
            {error}
          </Text>
        ) : null}

        <Pressable
          accessibilityRole="button"
          onPress={joinRoom}
          style={({ pressed }) => [
            styles.button,
            code.length !== 6 && styles.buttonInactive,
            pressed && styles.pressed,
          ]}>
          <Text style={styles.buttonText}>Join room</Text>
        </Pressable>

        <Text style={styles.note}>
          You can preview the lobby now; real room validation requires the multiplayer backend.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: 'center',
  },
  content: {
    width: '100%',
    alignSelf: 'center',
  },
  back: {
    minHeight: 44,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: 40,
  },
  pressed: {
    opacity: 0.75,
  },
  backText: {
    color: Colors.text,
    fontSize: 13,
  },
  icon: {
    width: 65,
    height: 65,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  heading: {
    color: Colors.text,
    fontSize: 34,
    fontWeight: '800',
  },
  subtitle: {
    color: Colors.muted,
    fontSize: 13,
    lineHeight: 21,
    marginTop: Spacing.sm,
    marginBottom: 32,
  },
  label: {
    color: Colors.primary,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginBottom: Spacing.sm,
  },
  input: {
    minHeight: 60,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: Spacing.md,
    color: Colors.text,
    fontSize: 25,
    fontWeight: '800',
    letterSpacing: 7,
    textAlign: 'center',
  },
  inputError: {
    borderColor: '#D77A70',
  },
  error: {
    color: '#D77A70',
    fontSize: 12,
    marginTop: Spacing.sm,
  },
  button: {
    minHeight: 54,
    backgroundColor: Colors.primary,
    borderRadius: Radius.md,
    padding: Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.md,
  },
  buttonInactive: {
    opacity: 0.55,
  },
  buttonText: {
    color: Colors.background,
    fontWeight: '800',
  },
  note: {
    color: Colors.muted,
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 18,
    marginTop: Spacing.md,
  },
});
