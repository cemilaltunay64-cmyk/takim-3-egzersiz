import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { GUNLUK_HEDEF, useIlerleme } from '@/lib/ilerleme';
import { GRADYAN_KOYU } from '@/constants/tasarim';

const R = 34;
const CEVRE = 2 * Math.PI * R;

export default function IlerlemeKarti() {
  const { bugunSayi, seri, hafta, toplam, rozetler } = useIlerleme();
  const router = useRouter();
  const [acik, setAcik] = useState(false);

  const oran = Math.min(1, bugunSayi / GUNLUK_HEDEF);
  const kazanilan = rozetler.filter((r) => r.kazanildi).length;
  const enYuksek = Math.max(GUNLUK_HEDEF, ...hafta.map((h) => h.sayi));

  const mesaj =
    bugunSayi === 0
      ? 'Bugün ilk egzersizini yap!'
      : bugunSayi >= GUNLUK_HEDEF
        ? 'Günlük hedef tamam, harikasın!'
        : `Hedefe ${GUNLUK_HEDEF - bugunSayi} egzersiz kaldı`;

  return (
    <View style={styles.kart}>
      <View style={styles.ust}>
        <View style={styles.halka}>
          <Svg width={84} height={84} viewBox="0 0 84 84">
            <Circle cx={42} cy={42} r={R} stroke="rgba(255,255,255,0.22)" strokeWidth={9} fill="none" />
            <Circle
              cx={42}
              cy={42}
              r={R}
              stroke="#5EEAD4"
              strokeWidth={9}
              fill="none"
              strokeLinecap="round"
              strokeDasharray={`${CEVRE} ${CEVRE}`}
              strokeDashoffset={CEVRE * (1 - oran)}
              rotation={-90}
              origin="42, 42"
            />
          </Svg>
          <View style={styles.halkaIc}>
            <Text style={styles.halkaSayi}>
              {Math.min(bugunSayi, 99)}/{GUNLUK_HEDEF}
            </Text>
            <Text style={styles.halkaAlt}>bugün</Text>
          </View>
        </View>

        <View style={{ flex: 1, gap: 6 }}>
          <Text style={styles.mesaj}>{mesaj}</Text>
          <Text style={styles.bilgi}>
            {seri > 0 ? `🔥 ${seri} günlük seri` : 'Seri başlatmak için bugün egzersiz yap'}
          </Text>
          <Text style={styles.bilgi}>
            Toplam {toplam} egzersiz · {kazanilan}/{rozetler.length} rozet
          </Text>
        </View>
      </View>

      <View style={styles.grafik}>
        {hafta.map((h, i) => (
          <View key={i} style={styles.sutun}>
            <View style={styles.cubukAlan}>
              <View
                style={[
                  styles.cubuk,
                  {
                    height: Math.max(4, (h.sayi / enYuksek) * 48),
                    backgroundColor: h.sayi >= GUNLUK_HEDEF ? '#5EEAD4' : h.sayi > 0 ? '#99F6E4' : 'rgba(255,255,255,0.2)',
                  },
                ]}
              />
            </View>
            <Text style={[styles.gun, h.bugun && styles.gunBugun]}>{h.gun}</Text>
          </View>
        ))}
      </View>

      <Pressable onPress={() => setAcik(!acik)} style={styles.rozetBtn}>
        <Text style={styles.rozetBtnYazi}>{acik ? 'Rozetleri gizle ▲' : 'Rozetlerimi gör ▼'}</Text>
      </Pressable>

      <Pressable onPress={() => router.push('/ozet')} style={styles.rozetBtn}>
        <Text style={styles.rozetBtnYazi}>14 günlük Kontrol Özeti →</Text>
      </Pressable>

      {acik && (
        <View style={styles.rozetIzgara}>
          {rozetler.map((r) => (
            <View key={r.ad} style={[styles.rozet, !r.kazanildi && styles.rozetKilitli]}>
              <Text style={styles.rozetIkon}>{r.kazanildi ? '🏅' : '🔒'}</Text>
              <Text style={[styles.rozetAd, !r.kazanildi && styles.rozetAdKilitli]}>{r.ad}</Text>
              <Text style={styles.rozetAciklama}>{r.aciklama}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  kart: {
    ...GRADYAN_KOYU, borderRadius: 20, padding: 18, gap: 16 },
  ust: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  halka: { width: 84, height: 84 },
  halkaIc: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  halkaSayi: { color: '#FFFFFF', fontSize: 20, fontWeight: '800' },
  halkaAlt: { color: '#CCFBF1', fontSize: 11 },
  mesaj: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
  bilgi: { color: '#CCFBF1', fontSize: 13 },
  grafik: { flexDirection: 'row', gap: 6 },
  sutun: { flex: 1, alignItems: 'center', gap: 4 },
  cubukAlan: { height: 48, width: '100%', justifyContent: 'flex-end', alignItems: 'center' },
  cubuk: { width: '70%', maxWidth: 26, borderRadius: 6 },
  gun: { color: '#CCFBF1', fontSize: 11, fontWeight: '600' },
  gunBugun: { color: '#FFFFFF', fontWeight: '800' },
  rozetBtn: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
  },
  rozetBtnYazi: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  rozetIzgara: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  rozet: {
    width: '31%',
    flexGrow: 1,
    backgroundColor: 'rgba(4, 34, 31, 0.72)',
    borderRadius: 14,
    padding: 10,
    alignItems: 'center',
    gap: 4,
  },
  rozetKilitli: { backgroundColor: 'rgba(255,255,255,0.75)' },
  rozetIkon: { fontSize: 22 },
  rozetAd: { fontSize: 12, fontWeight: '800', color: '#E6FFFB', textAlign: 'center' },
  rozetAdKilitli: { color: '#9CCFC7' },
  rozetAciklama: { fontSize: 10, color: '#9CCFC7', textAlign: 'center' },
});
