// Root layout 
// GOAL/PURPOSE: 
// wrap the entire app in global providers
// add any new app-wide providers here like toast or auth


import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { useColorScheme } from '@/hooks/use-color-scheme';

// Create React Query client, when at the module level.
// I can create Config global defaults here — these will apply to each query
// CAVEAT: unless overridden at individual query level.
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Retry once on failure, then show error
      retry: 1,
      // Show old data while fetching new data
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    // QueryClientProvider has React Query available for each screen
    <QueryClientProvider client={queryClient}>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          {/*
            This is where I can add new top-level screens like modals, auth, etc here.
            Example adding below
            <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
          */}
        </Stack>
        <StatusBar style="auto" />
      </ThemeProvider>
    </QueryClientProvider>
  );
}
