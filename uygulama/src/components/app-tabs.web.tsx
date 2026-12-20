import {
  TabList,
  TabListProps,
  Tabs,
  TabSlot,
  TabTrigger,
  TabTriggerSlotProps,
} from 'expo-router/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type TemaTipi = 'yesil' | 'mavi' | 'mor' | 'bordo';

const TEMALAR: Record<
  TemaTipi,
  {
    aktifBg: string;
    aktifShadow: string;
    noktaRenk: string;
  }
> = {
  yesil: {
    aktifBg: '#0F766E',
    aktifShadow: '#0F766E',
    noktaRenk: '#5EEAD4',
  },
  mavi: {
    aktifBg: '#0284C7',
    aktifShadow: '#0284C7',
    noktaRenk: '#7DD3FC',
  },
  mor: {
    aktifBg: '#4F46E5',
    aktifShadow: '#4F46E5',
    noktaRenk: '#A5B4FC',
  },
  bordo: {
    aktifBg: '#BE123C',
    aktifShadow: '#BE123C',
    noktaRenk: '#FDA4AF',
  },
};

export default function AppTabs() {
  return (
    <Tabs>
      <TabSlot style={{ height: '100%' }} />
      <TabList asChild>
        <CustomTabList>
          <TabTrigger name="home" href="/" asChild>
            <TabButton tema="yesil">Asistana Sor</TabButton>
          </TabTrigger>
          <TabTrigger name="rehber" href="/rehber" asChild>
            <TabButton tema="mavi">Egzersiz Rehberi</TabButton>
          </TabTrigger>
          <TabTrigger name="plan" href="/plan" asChild>
            <TabButton tema="mor">Kişisel Plan</TabButton>
          </TabTrigger>
          <TabTrigger name="rapor" href="/rapor" asChild>
            <TabButton tema="bordo">Ön Değerlendirme</TabButton>
          </TabTrigger>
          <TabTrigger name="ozet" href="/ozet" asChild>
            <TabButton tema="yesil">Kontrol Özeti</TabButton>
          </TabTrigger>
        </CustomTabList>
      </TabList>
    </Tabs>
  );
}

type CustomTabButtonProps = TabTriggerSlotProps & {
  tema: TemaTipi;
};

export function TabButton({
  children,
  isFocused,
  tema,
  ...props
}: CustomTabButtonProps) {
  const renk = TEMALAR[tema];

  return (
    <Pressable
      {...props}
      style={({ pressed }) => [
        styles.tabButtonView,
        isFocused
          ? {
              backgroundColor: renk.aktifBg,
              shadowColor: renk.aktifShadow,
              shadowOpacity: 0.25,
              shadowRadius: 8,
              shadowOffset: { width: 0, height: 3 },
            }
          : styles.tabButtonPasif,
        pressed && styles.pressed,
      ]}>
      {isFocused && (
        <View style={[styles.aktifNokta, { backgroundColor: renk.noktaRenk }]} />
      )}
      <Text
        style={[
          styles.tabText,
          { color: isFocused ? '#FFFFFF' : '#9CCFC7' },
          isFocused && styles.tabTextAktif,
        ]}>
        {children}
      </Text>
    </Pressable>
  );
}

export function CustomTabList(props: TabListProps) {
  return (
    <View {...props} style={styles.tabListContainer}>
      <View style={styles.innerContainer}>
        <View style={styles.brandWrap}>
          <View style={styles.logoKutu}>
            <Text style={styles.logoArti}>+</Text>
          </View>
          <View style={styles.brandMetinWrap}>
            <Text style={styles.brandText}>FizyoAsistan</Text>
            <View style={styles.aiRozet}>
              <Text style={styles.aiRozetYazi}>AI</Text>
            </View>
          </View>
        </View>

        <View style={styles.tabsPill}>{props.children}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tabListContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 30,
    paddingHorizontal: 16,
    paddingTop: 14,
    alignItems: 'center',
  },
  innerContainer: {
    width: '100%',
    maxWidth: 920,
    backgroundColor: 'rgba(2, 24, 23, 0.62)',
    // Buzlu cam üst menü: kaydırırken arkadaki içerik bulanık görünür
    ...({
      backdropFilter: 'blur(20px) saturate(160%)',
      WebkitBackdropFilter: 'blur(20px) saturate(160%)',
    } as object),
    borderRadius: 18,
    paddingVertical: 10,
    paddingHorizontal: 14,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    borderWidth: 1,
    borderColor: 'rgba(94, 234, 212, 0.35)',
    shadowColor: '#14B8A6',
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
  },
  brandWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingLeft: 4,
  },
  logoKutu: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: '#0F766E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoArti: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '800',
    lineHeight: 21,
  },
  brandMetinWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  brandText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#E6FFFB',
    letterSpacing: -0.4,
  },
  aiRozet: {
    backgroundColor: 'rgba(94, 234, 212, 0.16)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
  },
  aiRozetYazi: {
    fontSize: 10,
    fontWeight: '800',
    color: '#5EEAD4',
    letterSpacing: 0.5,
  },
  tabsPill: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(94, 234, 212, 0.07)',
    padding: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(94, 234, 212, 0.22)',
  },
  pressed: {
    opacity: 0.82,
  },
  tabButtonView: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingVertical: 8,
    paddingHorizontal: 13,
    borderRadius: 9,
  },
  tabButtonPasif: {
    backgroundColor: 'transparent',
  },
  aktifNokta: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
  },
  tabTextAktif: {
    fontWeight: '700',
  },
});