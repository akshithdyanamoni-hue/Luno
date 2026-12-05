import { useState } from 'react';
import { Copy } from 'lucide-react-native';
import * as Clipboard from 'expo-clipboard';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';

type RoomCodeProps = {
  code: string;
};

export default function RoomCode({ code }: RoomCodeProps) {
  const [message, setMessage] = useState('');

  const copyCode = async () => {
    try {
      await Clipboard.setStringAsync(code);
      setMessage('Room code copied.');
    } catch {
      setMessage('Could not copy the code. You can select it to copy manually.');
    }
  };

  return (
    <View style={styles.container}>
      <View>
        <Text style={styles.label}>ROOM CODE</Text>
        <Text selectable style={styles.code}>
          {code}
        </Text>
        {message ? (
          <Text accessibilityLiveRegion="polite" style={styles.message}>
            {message}
          </Text>
        ) : null}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Copy room code"
        onPress={copyCode}
        style={({ pressed }) => [styles.copyButton, pressed && styles.pressed]}>
        <Copy size={17} color={Colors.primary} />
        <Text style={styles.copyText}>Copy</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 90,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  label: {
    color: Colors.muted,
    fontSize: 10,
    letterSpacing: 1.5,
  },
  code: {
    color: Colors.text,
    fontSize: 27,
    fontWeight: '800',
    letterSpacing: 5,
    marginTop: 7,
  },
  message: {
    color: Colors.muted,
    fontSize: 11,
    marginTop: 4,
  },
  copyButton: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: Spacing.sm,
  },
  pressed: {
    opacity: 0.7,
  },
  copyText: {
    color: Colors.primary,
    fontSize: 12,
    fontWeight: '700',
  },
});
