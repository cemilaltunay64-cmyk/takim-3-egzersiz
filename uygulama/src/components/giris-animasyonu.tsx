// İçine konan kartı aşağıdan yukarı kayarak ve belirerek gösterir.
// "gecikme" ile kartlar sırayla gelir.
import { ReactNode, useEffect, useRef } from 'react';
import { Animated, Easing, Platform } from 'react-native';

const NATIVE = Platform.OS !== 'web';

// Açılış logosu yaklaşık 1.9 sn sürüyor; kartlar ondan sonra gelsin.
export const LOGO_SURESI = 1500;

export function GirisAnimasyonu({ children, gecikme = 0 }: { children: ReactNode; gecikme?: number }) {
  const deger = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animasyon = Animated.timing(deger, {
      toValue: 1,
      duration: 650,
      delay: gecikme,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: NATIVE,
    });
    animasyon.start();
    return () => animasyon.stop();
  }, [deger, gecikme]);

  const translateY = deger.interpolate({ inputRange: [0, 1], outputRange: [30, 0] });

  return <Animated.View style={{ opacity: deger, transform: [{ translateY }] }}>{children}</Animated.View>;
}
