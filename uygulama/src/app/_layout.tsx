import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';

import { AcilisLogosu } from '@/components/acilis-logosu';
import AppTabs from '@/components/app-tabs';
import { ArkaPlan } from '@/components/arka-plan';

SplashScreen.preventAutoHideAsync();

export default function TabLayout() {
  const colorScheme = useColorScheme();
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      {/* Tüm ekranların arkasındaki hareketli arka plan */}
      <ArkaPlan />
      <AppTabs />
      {/* Açılış logosu en üstte görünsün diye en sonda */}
      <AcilisLogosu />
    </ThemeProvider>
  );
}
