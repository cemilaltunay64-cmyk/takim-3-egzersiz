// Animasyonlu hologram arka planı — tasarım: Dariya Akhmetkaliyeva
// Koyu zemin üzerinde yavaşça hareket eden turkuaz ışık lekeleri ve ince nokta deseni.
// Tüm ekranların arkasında durur; dokunmaları engellemez (pointerEvents="none").
import { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';

const NATIVE = Platform.OS !== 'web';

type Leke = {
  renk: string;
  boyut: number;
  ust: `${number}%`;
  sol: `${number}%`;
  dx: number; // yatay hareket mesafesi
  dy: number; // dikey hareket mesafesi
  sure: number; // yarım tur süresi (ms)
};

// Uygulamanın turkuaz renklerine uygun açık tonlar
const LEKELER: Leke[] = [
  { renk: '#14B8A6', boyut: 380, ust: '-10%', sol: '-15%', dx: 80, dy: 50, sure: 9000 },
  { renk: '#0284C7', boyut: 420, ust: '30%', sol: '55%', dx: -90, dy: 60, sure: 11000 },
  { renk: '#0D9488', boyut: 340, ust: '68%', sol: '-12%', dx: 70, dy: -70, sure: 13000 },
  { renk: '#5EEAD4', boyut: 220, ust: '8%', sol: '72%', dx: -50, dy: 80, sure: 10000 },
];

function HareketliLeke({ leke }: { leke: Leke }) {
  const ilerleme = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const dongu = Animated.loop(
      Animated.sequence([
        Animated.timing(ilerleme, {
          toValue: 1,
          duration: leke.sure,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: NATIVE,
        }),
        Animated.timing(ilerleme, {
          toValue: 0,
          duration: leke.sure,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: NATIVE,
        }),
      ])
    );
    dongu.start();
    return () => dongu.stop();
  }, [ilerleme, leke.sure]);

  const translateX = ilerleme.interpolate({ inputRange: [0, 1], outputRange: [0, leke.dx] });
  const translateY = ilerleme.interpolate({ inputRange: [0, 1], outputRange: [0, leke.dy] });
  const scale = ilerleme.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1.15, 1] });
  const opacity = ilerleme.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.18, 0.32, 0.18] });

  return (
    <Animated.View
      style={[
        styles.leke,
        {
          width: leke.boyut,
          height: leke.boyut,
          borderRadius: leke.boyut / 2,
          backgroundColor: leke.renk,
          top: leke.ust,
          left: leke.sol,
          opacity,
          transform: [{ translateX }, { translateY }, { scale }],
        },
        // Web'de lekeleri bulanıklaştırıp yumuşak bir ışık efekti veriyoruz.
        Platform.OS === 'web' && ({ filter: 'blur(70px)' } as any),
      ]}
    />
  );
}

export function ArkaPlan() {
  return (
    <View pointerEvents="none" style={styles.kapsayici}>
      {LEKELER.map((leke, i) => (
        <HareketliLeke key={i} leke={leke} />
      ))}
      {/* Web'de ince nokta deseni: modern, "teknolojik" bir doku verir */}
      {Platform.OS === 'web' && <View style={styles.noktaDeseni} />}
      {/* Telefonda bulanıklık olmadığı için lekeleri beyaz bir katmanla yumuşatıyoruz */}
      {Platform.OS !== 'web' && <View style={styles.yumusatma} />}
    </View>
  );
}

const styles = StyleSheet.create({
  kapsayici: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
    backgroundColor: '#021817',
  },
  leke: {
    position: 'absolute',
  },
  noktaDeseni: {
    ...StyleSheet.absoluteFill,
    backgroundImage: 'radial-gradient(rgba(94, 234, 212, 0.14) 1.2px, transparent 1.2px)',
    backgroundSize: '22px 22px',
  } as any,
  yumusatma: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(2, 24, 23, 0.55)',
  },
});
