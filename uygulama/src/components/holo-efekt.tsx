// Hologram efektleri — tasarım: Dariya Akhmetkaliyeva
// - HoloProjektor: vücut çiziminin altında ışık saçan projektör, yukarı çıkan ışık huzmesi,
//   aşağı-yukarı gezen tarama çizgisi ve yükselen ışık parçacıkları
// - HoloTitreme: hologram gibi hafifçe titreyen (yanıp sönen) kapsayıcı
// - HoloYazi: web'de renkleri akan, arada "glitch" yapan başlık yazısı
import { ReactNode, useEffect, useRef } from 'react';
import { Animated, Easing, Platform, StyleProp, StyleSheet, Text, TextStyle, View } from 'react-native';

const NATIVE = Platform.OS !== 'web';
const WEB = Platform.OS === 'web';

function useDongu(sure: number, ileriGeri = false) {
  const d = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const anim = ileriGeri
      ? Animated.loop(
          Animated.sequence([
            Animated.timing(d, { toValue: 1, duration: sure, easing: Easing.inOut(Easing.sin), useNativeDriver: NATIVE }),
            Animated.timing(d, { toValue: 0, duration: sure, easing: Easing.inOut(Easing.sin), useNativeDriver: NATIVE }),
          ])
        )
      : Animated.loop(Animated.timing(d, { toValue: 1, duration: sure, easing: Easing.linear, useNativeDriver: NATIVE }));
    anim.start();
    return () => anim.stop();
  }, [d, sure, ileriGeri]);
  return d;
}

function Parcacik({ sol, gecikme, yukseklik }: { sol: number; gecikme: number; yukseklik: number }) {
  const d = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.delay(gecikme),
        Animated.timing(d, { toValue: 1, duration: 2800, easing: Easing.out(Easing.quad), useNativeDriver: NATIVE }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, [d, gecikme]);
  const translateY = d.interpolate({ inputRange: [0, 1], outputRange: [0, -yukseklik * 0.8] });
  const opacity = d.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 1, 0] });
  return <Animated.View style={[styles.parcacik, { left: sol, opacity, transform: [{ translateY }] }]} />;
}

export function HoloProjektor({ genislik, yukseklik }: { genislik: number; yukseklik: number }) {
  const tarama = useDongu(2400, true);
  const huzme = useDongu(2500, true);
  const halka = useDongu(14000);

  const taramaY = tarama.interpolate({ inputRange: [0, 1], outputRange: [yukseklik * 0.04, yukseklik * 0.92] });
  const huzmeOpak = huzme.interpolate({ inputRange: [0, 1], outputRange: [0.3, 0.65] });
  const donus = halka.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const halkaBoyut = genislik * 1.05;

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {/* Arkada yavaşça dönen kesikli halka */}
      <Animated.View
        style={[
          styles.halka,
          {
            width: halkaBoyut,
            height: halkaBoyut,
            borderRadius: halkaBoyut / 2,
            left: (genislik - halkaBoyut) / 2,
            top: yukseklik * 0.18,
            transform: [{ rotate: donus }],
          },
        ]}
      />
      {/* Projektörden yukarı çıkan ışık huzmesi (web'de üçgen ve renk geçişli) */}
      <Animated.View
        style={[
          styles.huzme,
          { width: genislik * 1.1, left: -genislik * 0.05, height: yukseklik * 0.85, opacity: huzmeOpak },
          WEB &&
            ({
              backgroundColor: 'transparent',
              backgroundImage: 'linear-gradient(0deg, rgba(94,234,212,0.45), rgba(94,234,212,0))',
              clipPath: 'polygon(40% 100%, 60% 100%, 100% 0, 0 0)',
            } as any),
        ]}
      />
      {/* Yükselen ışık parçacıkları */}
      {[0.3, 0.45, 0.6, 0.72, 0.38].map((x, i) => (
        <Parcacik key={i} sol={genislik * x} gecikme={i * 550} yukseklik={yukseklik} />
      ))}
      {/* Aşağı-yukarı gezen tarama çizgisi */}
      <Animated.View
        style={[styles.tarama, { width: genislik * 0.85, left: genislik * 0.075, transform: [{ translateY: taramaY }] }]}
      />
      {/* Projektör tabanı */}
      <View style={[styles.taban, { width: genislik * 0.55, left: genislik * 0.225 }]} />
    </View>
  );
}

export function HoloTitreme({ children }: { children: ReactNode }) {
  const d = useDongu(3000);
  const opacity = d.interpolate({ inputRange: [0, 0.47, 0.5, 0.53, 1], outputRange: [0.95, 0.95, 0.55, 0.95, 0.95] });
  return <Animated.View style={{ opacity }}>{children}</Animated.View>;
}

// Web'de: renkleri akan yazı + arada kısa "glitch". Telefonda: düz turkuaz yazı.
export function HoloYazi({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[style, WEB ? (HOLO_YAZI_WEB) : { color: '#5EEAD4' }]}>{children}</Text>;
}

const styles = StyleSheet.create({
  halka: {
    position: 'absolute',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(94, 234, 212, 0.45)',
  },
  huzme: {
    position: 'absolute',
    bottom: 4,
    backgroundColor: 'rgba(94, 234, 212, 0.12)',
  },
  parcacik: {
    position: 'absolute',
    bottom: 6,
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: '#5EEAD4',
  },
  tarama: {
    position: 'absolute',
    top: 0,
    height: 2,
    backgroundColor: '#5EEAD4',
    shadowColor: '#5EEAD4',
    shadowOpacity: 1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
  },
  taban: {
    position: 'absolute',
    bottom: 0,
    height: 9,
    borderRadius: 999,
    backgroundColor: '#5EEAD4',
    shadowColor: '#14B8A6',
    shadowOpacity: 1,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },

});

// Web'e özel yazı stili: renkleri akan turkuaz yazı
const HOLO_YAZI_WEB: any = {
    color: 'transparent',
    backgroundImage: 'linear-gradient(90deg, #5EEAD4, #38BDF8, #A7F3D0, #14B8A6, #5EEAD4)',
    backgroundSize: '200% 100%',
    WebkitBackgroundClip: 'text',
    backgroundClip: 'text',
    animationKeyframes: [
      {
        '0%': { backgroundPosition: '0% 50%' },
        '100%': { backgroundPosition: '200% 50%' },
      },
    ],
    animationDuration: '4s',
    animationTimingFunction: 'linear',
    animationIterationCount: 'infinite',
  };
