import { useFonts } from 'expo-font';
import { SpaceGrotesk_500Medium, SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { JetBrainsMono_400Regular, JetBrainsMono_700Bold } from '@expo-google-fonts/jetbrains-mono';

export function useHeadhuntFonts() {
  const [loaded, error] = useFonts({
    'SpaceGrotesk-500': SpaceGrotesk_500Medium,
    'SpaceGrotesk-700': SpaceGrotesk_700Bold,
    'Inter-400': Inter_400Regular,
    'Inter-500': Inter_500Medium,
    'Inter-600': Inter_600SemiBold,
    'JetBrainsMono-400': JetBrainsMono_400Regular,
    'JetBrainsMono-700': JetBrainsMono_700Bold,
  });

  return { fontsLoaded: loaded, fontError: error };
}