import { DarkTheme, Stack, ThemeProvider } from 'expo-router';

import { Colors } from '@/constants/theme';

export default function RootLayout() {
  return (
    <ThemeProvider value={DarkTheme}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Colors.background },
        }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="create-room" options={{ presentation: 'card' }} />
        <Stack.Screen name="join-room" options={{ presentation: 'card' }} />
        <Stack.Screen name="room/[id]" options={{ presentation: 'card' }} />
      </Stack>
    </ThemeProvider>
  );
}
