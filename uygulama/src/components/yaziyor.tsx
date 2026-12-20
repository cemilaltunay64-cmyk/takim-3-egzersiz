// "Asistan yazıyor" efektleri:
// - YaziyorNoktalar: cevap beklenirken zıplayan üç nokta
// - YaziyorMetin: gelen cevabı harf harf yazar gibi gösterir
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleProp, StyleSheet, TextStyle, View } from 'react-native';

import AiMetin from '@/components/ai-metin';

const NATIVE = Platform.OS !== 'web';

function Nokta({ gecikme }: { gecikme: number }) {
  const y = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const dongu = Animated.loop(
      Animated.sequence([
        Animated.delay(gecikme),
        Animated.timing(y, { toValue: 1, duration: 300, easing: Easing.out(Easing.quad), useNativeDriver: NATIVE }),
        Animated.timing(y, { toValue: 0, duration: 300, easing: Easing.in(Easing.quad), useNativeDriver: NATIVE }),
        Animated.delay(450 - gecikme),
      ])
    );
    dongu.start();
    return () => dongu.stop();
  }, [y, gecikme]);
  const translateY = y.interpolate({ inputRange: [0, 1], outputRange: [0, -6] });
  const opacity = y.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] });
  return <Animated.View style={[styles.nokta, { opacity, transform: [{ translateY }] }]} />;
}

export function YaziyorNoktalar() {
  return (
    <View style={styles.noktalar}>
      <Nokta gecikme={0} />
      <Nokta gecikme={150} />
      <Nokta gecikme={300} />
    </View>
  );
}

// Uzun cevaplar da en fazla ~2.5 saniyede tamamlansın diye adım büyüklüğü ayarlanır.
export function YaziyorMetin({
  metin,
  style,
  bittiginde,
}: {
  metin: string;
  style?: StyleProp<TextStyle>;
  bittiginde?: () => void;
}) {
  const [uzunluk, setUzunluk] = useState(0);

  useEffect(() => {
    const adim = Math.max(1, Math.ceil(metin.length / 140));
    const zamanlayici = setInterval(() => {
      setUzunluk((u) => {
        const yeni = Math.min(metin.length, u + adim);
        if (yeni >= metin.length) clearInterval(zamanlayici);
        return yeni;
      });
    }, 18);
    return () => clearInterval(zamanlayici);
  }, [metin]);

  useEffect(() => {
    if (uzunluk >= metin.length) bittiginde?.();
  }, [uzunluk, metin.length, bittiginde]);

  const bitti = uzunluk >= metin.length;
  return <AiMetin metin={bitti ? metin : metin.slice(0, uzunluk) + ' ▍'} style={style} />;
}

const styles = StyleSheet.create({
  noktalar: { flexDirection: 'row', gap: 5, alignItems: 'center', height: 14 },
  nokta: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#0F766E' },
});
