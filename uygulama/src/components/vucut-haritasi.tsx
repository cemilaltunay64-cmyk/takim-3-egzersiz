import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G, Rect } from 'react-native-svg';

import { Bolge, bolgeEgzersizleri } from '@/data/egzersiz-listesi';
import { useIlerleme } from '@/lib/ilerleme';
import { CAM_KART } from '@/constants/tasarim';
import { HoloProjektor, HoloTitreme } from '@/components/holo-efekt';

const BOLGELER: Bolge[] = ['Boyun', 'Omuz', 'Bel', 'Kalça', 'Diz', 'Ayak'];

// Vücut üzerindeki noktalar (x, y: 140x270'lik çizim içinde)
const NOKTALAR: { bolge: Bolge; x: number; y: number }[] = [
  { bolge: 'Boyun', x: 70, y: 47 },
  { bolge: 'Omuz', x: 44, y: 64 },
  { bolge: 'Omuz', x: 96, y: 64 },
  { bolge: 'Bel', x: 70, y: 122 },
  { bolge: 'Kalça', x: 52, y: 150 },
  { bolge: 'Kalça', x: 88, y: 150 },
  { bolge: 'Diz', x: 56, y: 200 },
  { bolge: 'Diz', x: 84, y: 200 },
  { bolge: 'Ayak', x: 53, y: 252 },
  { bolge: 'Ayak', x: 87, y: 252 },
];

export default function VucutHaritasi() {
  const router = useRouter();
  const [secili, setSecili] = useState<Bolge>('Boyun');
  const { bugunListe } = useIlerleme();
  const oneriler = bolgeEgzersizleri(secili);

  return (
    <View style={styles.kart}>
      <View style={{ gap: 2 }}>
        <Text style={styles.baslik}>Nerende ağrı var?</Text>
        <Text style={styles.alt}>Vücut haritasında bölgeye dokun</Text>
      </View>

      <View style={styles.satir}>
        <View style={styles.cizimKutu}>
          {/* Hologram: projektör, ışık huzmesi, tarama çizgisi */}
          <HoloProjektor genislik={140} yukseklik={270} />
          <HoloTitreme>
          <Svg width={140} height={270} viewBox="0 0 140 270">
            <G fill="rgba(94, 234, 212, 0.16)" stroke="#5EEAD4" strokeWidth={1.3}>
              <Circle cx={70} cy={24} r={18} />
              <Rect x={62} y={40} width={16} height={14} rx={5} />
              <Rect x={40} y={54} width={60} height={96} rx={22} />
              <Rect x={22} y={60} width={16} height={84} rx={8} rotation={8} origin="30, 60" />
              <Rect x={102} y={60} width={16} height={84} rx={8} rotation={-8} origin="110, 60" />
              <Rect x={46} y={140} width={21} height={112} rx={10} />
              <Rect x={73} y={140} width={21} height={112} rx={10} />
              <Rect x={40} y={246} width={27} height={12} rx={6} />
              <Rect x={73} y={246} width={27} height={12} rx={6} />
            </G>
          </Svg>
          </HoloTitreme>
          {NOKTALAR.map((n, i) => {
            const aktif = n.bolge === secili;
            const boyut = aktif ? 26 : 22;
            return (
              <Pressable
                key={i}
                accessibilityRole="button"
                accessibilityLabel={n.bolge}
                onPress={() => setSecili(n.bolge)}
                hitSlop={8}
                style={[
                  styles.nokta,
                  {
                    left: n.x - boyut / 2,
                    top: n.y - boyut / 2,
                    width: boyut,
                    height: boyut,
                    borderRadius: boyut / 2,
                  },
                  aktif && styles.noktaAktif,
                ]}
              />
            );
          })}
        </View>

        <View style={styles.bolgeListe}>
          {BOLGELER.map((b) => {
            const aktif = b === secili;
            return (
              <Pressable
                key={b}
                onPress={() => setSecili(b)}
                style={[styles.bolgeBtn, aktif && styles.bolgeBtnAktif]}>
                <Text style={[styles.bolgeYazi, aktif && styles.bolgeYaziAktif]}>{b}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <Text style={styles.oneriBaslik}>{secili} için öneriler</Text>
      <View style={{ gap: 8 }}>
        {oneriler.map((e) => {
          const yapildi = bugunListe.includes(e.id);
          return (
            <Pressable
              key={e.id}
              onPress={() => router.push({ pathname: '/rehber', params: { id: e.id } })}
              style={styles.oneriKart}>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={styles.oneriAd}>{e.ad}</Text>
                <Text style={styles.oneriTekrar}>
                  {e.tekrar}
                  {yapildi ? ' · bugün yapıldı ✓' : ''}
                </Text>
              </View>
              <View style={styles.oynat}>
                <Text style={styles.oynatYazi}>▶</Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  kart: {
    ...CAM_KART,
    borderRadius: 20,
    padding: 16,
    gap: 14,
  },
  baslik: { fontSize: 17, fontWeight: '800', color: '#E6FFFB' },
  alt: { fontSize: 13, color: '#9CCFC7' },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  cizimKutu: { width: 140, height: 270, position: 'relative' },
  nokta: {
    position: 'absolute',
    backgroundColor: 'rgba(4, 34, 31, 0.72)',
    borderWidth: 2,
    borderColor: '#5EEAD4',
  },
  noktaAktif: {
    // Seçili ağrı bölgesi: hologramda parlayan pembe nokta
    backgroundColor: '#FB7185',
    borderColor: '#FECDD3',
    shadowColor: '#FB7185',
    shadowOpacity: 0.9,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 },
  },
  bolgeListe: { flex: 1, gap: 8 },
  bolgeBtn: {
    minHeight: 38,
    borderRadius: 12,
    paddingHorizontal: 14,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(94, 234, 212, 0.22)',
    backgroundColor: 'rgba(4, 34, 31, 0.72)',
  },
  bolgeBtnAktif: { backgroundColor: '#0F766E', borderColor: '#0F766E' },
  bolgeYazi: { fontSize: 14, fontWeight: '700', color: '#E6FFFB' },
  bolgeYaziAktif: { color: '#FFFFFF' },
  oneriBaslik: { fontSize: 15, fontWeight: '800', color: '#E6FFFB' },
  oneriKart: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(94, 234, 212, 0.07)',
    borderWidth: 1,
    borderColor: 'rgba(94, 234, 212, 0.35)',
  },
  oneriAd: { fontSize: 14, fontWeight: '700', color: '#E6FFFB' },
  oneriTekrar: { fontSize: 12, color: '#9CCFC7' },
  oynat: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#0F766E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  oynatYazi: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
});
