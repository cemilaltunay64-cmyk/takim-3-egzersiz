// Acil belirti yazıldığında, yapay zekâ cevabından önce çıkan kırmızı uyarı.
import { useEffect, useRef } from 'react';
import { Animated, Easing, Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

const NATIVE = Platform.OS !== 'web';

export function AcilUyari() {
  const nabiz = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Kalp atışı gibi hafif büyüyüp küçülen "nabız" animasyonu
    const dongu = Animated.loop(
      Animated.sequence([
        Animated.timing(nabiz, { toValue: 1, duration: 450, easing: Easing.out(Easing.quad), useNativeDriver: NATIVE }),
        Animated.timing(nabiz, { toValue: 0, duration: 650, easing: Easing.in(Easing.quad), useNativeDriver: NATIVE }),
      ])
    );
    dongu.start();
    return () => dongu.stop();
  }, [nabiz]);

  const scale = nabiz.interpolate({ inputRange: [0, 1], outputRange: [1, 1.04] });

  return (
    <Animated.View style={[styles.kart, { transform: [{ scale }] }]}>
      <View style={styles.ust}>
        <Text style={styles.ikon}>⚠️</Text>
        <Text style={styles.baslik}>Acil bir belirti olabilir</Text>
      </View>
      <Text style={styles.metin}>
        Egzersizi hemen bırakın. Göğüs ağrısı, nefes darlığı veya bayılma hissi varsa beklemeyin,
        hemen 112'yi arayın.
      </Text>
      <Pressable
        onPress={() => Linking.openURL('tel:112').catch(() => {})}
        style={({ pressed }) => [styles.buton, pressed && { opacity: 0.85 }]}>
        <Text style={styles.butonYazi}>📞 112'yi Ara</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  kart: {
    backgroundColor: '#DC2626',
    borderRadius: 16,
    padding: 16,
    gap: 8,
    shadowColor: '#DC2626',
    shadowOpacity: 0.4,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  ust: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  ikon: { fontSize: 20 },
  baslik: { color: '#FFFFFF', fontSize: 17, fontWeight: '800' },
  metin: { color: '#FEE2E2', fontSize: 14, lineHeight: 20 },
  buton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  butonYazi: { color: '#B91C1C', fontSize: 16, fontWeight: '800' },
});
