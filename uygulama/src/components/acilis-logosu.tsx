// Uygulama açılırken yaklaşık 2 saniye görünen hologram FizyoAsistan logosu.
// Tasarım: Dariya Akhmetkaliyeva
// Logo büyüyerek belirir, kısa bir süre kalır, sonra yumuşakça kaybolur.
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, View } from 'react-native';

import { HoloYazi } from '@/components/holo-efekt';

const NATIVE = Platform.OS !== 'web';

export function AcilisLogosu() {
  const [gorunur, setGorunur] = useState(true);
  const logo = useRef(new Animated.Value(0)).current; // 0 → 1: logo belirir
  const ekran = useRef(new Animated.Value(1)).current; // 1 → 0: tüm katman kaybolur

  useEffect(() => {
    // Telefondaki hazır açılış ekranını kapat, bizim animasyonumuz başlasın.
    SplashScreen.hideAsync().catch(() => {});

    const animasyon = Animated.sequence([
      Animated.timing(logo, {
        toValue: 1,
        duration: 700,
        easing: Easing.out(Easing.back(1.6)),
        useNativeDriver: NATIVE,
      }),
      Animated.delay(700),
      Animated.timing(ekran, {
        toValue: 0,
        duration: 500,
        easing: Easing.in(Easing.quad),
        useNativeDriver: NATIVE,
      }),
    ]);
    animasyon.start(() => setGorunur(false));
    return () => animasyon.stop();
  }, [logo, ekran]);

  if (!gorunur) return null;

  const scale = logo.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] });
  const donus = logo.interpolate({ inputRange: [0, 1], outputRange: ['-90deg', '0deg'] });
  const yaziKaydir = logo.interpolate({ inputRange: [0, 1], outputRange: [20, 0] });
  const katmanBuyut = ekran.interpolate({ inputRange: [0, 1], outputRange: [1.08, 1] });
  const halkaDonus = logo.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '270deg'] });

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.katman, { opacity: ekran, transform: [{ scale: katmanBuyut }] }]}>
      <View style={styles.rozetAlan}>
        <Animated.View style={[styles.halka, { opacity: logo, transform: [{ rotate: halkaDonus }] }]} />
        <Animated.View
          style={[styles.rozet, { opacity: logo, transform: [{ scale }, { rotate: donus }] }]}>
          <Text style={styles.arti}>+</Text>
        </Animated.View>
      </View>
      <Animated.View style={{ opacity: logo, transform: [{ translateY: yaziKaydir }] }}>
        <HoloYazi style={styles.ad}>FizyoAsistan</HoloYazi>
        <Text style={styles.slogan}>Evde güvenli egzersiz asistanın</Text>
        <Text style={styles.sistem}>FİZYO-AI · SİSTEM HAZIR</Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  katman: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#021817',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    zIndex: 1000,
  },
  rozetAlan: { width: 150, height: 150, alignItems: 'center', justifyContent: 'center' },
  halka: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: 'rgba(94, 234, 212, 0.6)',
  },
  rozet: {
    width: 104,
    height: 104,
    borderRadius: 30,
    backgroundColor: 'rgba(94, 234, 212, 0.12)',
    borderWidth: 2,
    borderColor: '#5EEAD4',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#5EEAD4',
    shadowOpacity: 0.8,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 0 },
    elevation: 12,
  },
  arti: {
    color: '#5EEAD4',
    fontSize: 64,
    fontWeight: '800',
    lineHeight: 70,
  },
  ad: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: '800',
    textAlign: 'center',
  },
  slogan: {
    color: '#9CCFC7',
    fontSize: 15,
    textAlign: 'center',
    marginTop: 4,
  },
  sistem: {
    color: '#5EEAD4',
    fontSize: 11,
    letterSpacing: 2,
    textAlign: 'center',
    marginTop: 10,
    fontFamily: Platform.OS === 'web' ? 'ui-monospace, Menlo, Consolas, monospace' : undefined,
  },
});
