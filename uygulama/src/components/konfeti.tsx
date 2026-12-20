// Egzersiz tamamlanınca ekranın üstünden düşen renkli konfeti ve "Harikasın!" yazısı.
import { useEffect, useMemo, useRef } from 'react';
import { Animated, Dimensions, Easing, Platform, StyleSheet, Text, View } from 'react-native';

const NATIVE = Platform.OS !== 'web';
const RENKLER = ['#14B8A6', '#F59E0B', '#EC4899', '#6366F1', '#22C55E', '#0EA5E9'];
const PARCA_SAYISI = 36;

function Parca({ x, renk, gecikme, sure, donus }: { x: number; renk: string; gecikme: number; sure: number; donus: number }) {
  const ilerleme = useRef(new Animated.Value(0)).current;
  const yukseklik = Dimensions.get('window').height;

  useEffect(() => {
    Animated.timing(ilerleme, {
      toValue: 1,
      duration: sure,
      delay: gecikme,
      easing: Easing.in(Easing.quad),
      useNativeDriver: NATIVE,
    }).start();
  }, [ilerleme, gecikme, sure]);

  const translateY = ilerleme.interpolate({ inputRange: [0, 1], outputRange: [-40, yukseklik + 40] });
  const translateX = ilerleme.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 25, -10] });
  const rotate = ilerleme.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${donus}deg`] });

  return (
    <Animated.View
      style={[
        styles.parca,
        { left: x, backgroundColor: renk, transform: [{ translateY }, { translateX }, { rotate }] },
      ]}
    />
  );
}

export function Konfeti({ bitince }: { bitince: () => void }) {
  const genislik = Dimensions.get('window').width;
  const yazi = useRef(new Animated.Value(0)).current;

  const parcalar = useMemo(
    () =>
      Array.from({ length: PARCA_SAYISI }, (_, i) => ({
        x: Math.random() * genislik,
        renk: RENKLER[i % RENKLER.length],
        gecikme: Math.random() * 400,
        sure: 1600 + Math.random() * 1000,
        donus: 360 + Math.random() * 720,
      })),
    [genislik]
  );

  useEffect(() => {
    Animated.sequence([
      Animated.spring(yazi, { toValue: 1, friction: 4, useNativeDriver: NATIVE }),
      Animated.delay(1400),
      Animated.timing(yazi, { toValue: 0, duration: 400, useNativeDriver: NATIVE }),
    ]).start(() => bitince());
  }, [yazi, bitince]);

  const scale = yazi.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] });

  return (
    <View pointerEvents="none" style={styles.katman}>
      {parcalar.map((p, i) => (
        <Parca key={i} {...p} />
      ))}
      <Animated.View style={[styles.yaziKutu, { opacity: yazi, transform: [{ scale }] }]}>
        <Text style={styles.yaziBuyuk}>🎉 Harikasın!</Text>
        <Text style={styles.yaziKucuk}>Bugünkü egzersizini tamamladın</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  katman: {
    ...StyleSheet.absoluteFill,
    zIndex: 500,
    alignItems: 'center',
    justifyContent: 'center',
  },
  parca: {
    position: 'absolute',
    top: 0,
    width: 9,
    height: 14,
    borderRadius: 2,
  },
  yaziKutu: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingVertical: 18,
    paddingHorizontal: 26,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  yaziBuyuk: { fontSize: 26, fontWeight: '800', color: '#0F766E' },
  yaziKucuk: { fontSize: 14, color: '#475569', marginTop: 4 },
});
