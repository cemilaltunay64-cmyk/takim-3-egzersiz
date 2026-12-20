import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AiKaliteKarti } from '@/components/ai-kalite-karti';
import { KISA_EGZERSIZLER } from '@/data/egzersiz-listesi';
import { GUNLUK_HEDEF, useKontrolOzeti } from '@/lib/ilerleme';
import { CAM_KART, GRADYAN_KOYU } from '@/constants/tasarim';

// Hastanın fizyoterapistine kontrolde gösterebileceği, tek ekranlık sade özet.
// Veri yalnızca bu cihazdaki "tamamlandı" işaretlerinden hesaplanır.

const GUN_SAYISI = 14;

function egzersizAdi(id: string) {
  return KISA_EGZERSIZLER.find((e) => e.id === id)?.ad ?? `Egzersiz ${id}`;
}

export default function KontrolOzeti() {
  const ozet = useKontrolOzeti(GUN_SAYISI);
  const bos = ozet.toplam === 0;
  const enYuksek = Math.max(GUNLUK_HEDEF, ...ozet.gunler.map((g) => g.sayi));

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.kart}>
        <Text style={styles.rozet}>KONTROL ÖZETİ</Text>
        <Text style={styles.baslik}>Son {GUN_SAYISI} günde egzersizlerim</Text>
        <Text style={styles.altBaslik}>
          Fizyoterapist kontrolünde telefonunuzu uzatıp gösterebilirsiniz.
        </Text>

        <View style={styles.uyumKutu}>
          <Text style={styles.uyumSayi}>%{ozet.uyum}</Text>
          <Text style={styles.uyumYazi}>
            Egzersiz yapılan gün oranı ({ozet.aktifGun}/{GUN_SAYISI} gün)
          </Text>
        </View>

        <View style={styles.satir}>
          <View style={styles.istatistik}>
            <Text style={styles.istatistikSayi}>{ozet.toplam}</Text>
            <Text style={styles.istatistikYazi}>toplam egzersiz</Text>
          </View>
          <View style={styles.istatistik}>
            <Text style={styles.istatistikSayi}>
              {ozet.hedefGunu}/{GUN_SAYISI}
            </Text>
            <Text style={styles.istatistikYazi}>günlük hedef ({GUNLUK_HEDEF}) tutan gün</Text>
          </View>
        </View>

        <Text style={styles.bolumBaslik}>Gün gün</Text>
        <View style={styles.grafik}>
          {ozet.gunler.map((g, i) => (
            <View key={i} style={styles.sutun}>
              <View style={styles.cubukAlan}>
                <View
                  style={[
                    styles.cubuk,
                    {
                      height: Math.max(4, (g.sayi / enYuksek) * 64),
                      backgroundColor:
                        g.sayi >= GUNLUK_HEDEF ? '#0F766E' : g.sayi > 0 ? '#5EEAD4' : '#E2E8F0',
                    },
                  ]}
                />
              </View>
              <Text style={styles.gunEtiket}>{g.etiket}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.bolumBaslik}>En çok yapılan egzersizler</Text>
        {bos ? (
          <Text style={styles.bos}>
            Son {GUN_SAYISI} günde henüz tamamlanan egzersiz yok. Egzersiz rehberinden bir
            egzersizi "tamamlandı" olarak işaretleyince burada görünür.
          </Text>
        ) : (
          ozet.enCokYapilan.map((e, i) => (
            <View key={e.id} style={styles.liste}>
              <Text style={styles.listeSira}>{i + 1}</Text>
              <Text style={styles.listeAd}>{egzersizAdi(e.id)}</Text>
              <Text style={styles.listeAdet}>{e.adet} gün</Text>
            </View>
          ))
        )}

        <Text style={styles.uyari}>
          Bu özet yalnızca "tamamlandı" olarak işaretlediğiniz egzersizleri gösterir. Tanı koymaz,
          tedavi önermez. Değerlendirme için fizyoterapistinize danışın. Veriler yalnızca bu
          cihazda saklanır.
        </Text>
      </View>

      {/* Kullanıcıların AI cevaplarına verdiği puanlar */}
      <AiKaliteKarti />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: 'transparent', // hareketli arka plan görünsün
    paddingTop: Platform.OS === 'web' ? 136 : 56,
    paddingBottom: 48,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  kart: {
    ...CAM_KART,
    width: '100%',
    maxWidth: 720,
    borderRadius: 20,
    padding: 20,
    gap: 14,
  },
  rozet: { color: '#5EEAD4', fontSize: 12, fontWeight: '800', letterSpacing: 0.6 },
  baslik: { color: '#E6FFFB', fontSize: 24, fontWeight: '800' },
  altBaslik: { color: '#9CCFC7', fontSize: 14, lineHeight: 20 },
  uyumKutu: {
    ...GRADYAN_KOYU, borderRadius: 16, padding: 18, alignItems: 'center', gap: 4 },
  uyumSayi: { color: '#FFFFFF', fontSize: 44, fontWeight: '800' },
  uyumYazi: { color: '#CCFBF1', fontSize: 14, textAlign: 'center' },
  satir: { flexDirection: 'row', gap: 10 },
  istatistik: {
    flex: 1,
    backgroundColor: 'rgba(94, 234, 212, 0.07)',
    borderRadius: 14,
    padding: 14,
    gap: 2,
  },
  istatistikSayi: { color: '#E6FFFB', fontSize: 24, fontWeight: '800' },
  istatistikYazi: { color: '#9CCFC7', fontSize: 12 },
  bolumBaslik: { color: '#E6FFFB', fontSize: 16, fontWeight: '800', marginTop: 6 },
  grafik: { flexDirection: 'row', gap: 4 },
  sutun: { flex: 1, alignItems: 'center', gap: 4 },
  cubukAlan: { height: 64, width: '100%', justifyContent: 'flex-end', alignItems: 'center' },
  cubuk: { width: '70%', maxWidth: 22, borderRadius: 5 },
  gunEtiket: { color: '#9CCFC7', fontSize: 9 },
  liste: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(94, 234, 212, 0.07)',
    borderRadius: 12,
    padding: 12,
  },
  listeSira: { color: '#5EEAD4', fontSize: 16, fontWeight: '800', width: 20 },
  listeAd: { flex: 1, color: '#E6FFFB', fontSize: 14, fontWeight: '600' },
  listeAdet: { color: '#9CCFC7', fontSize: 13 },
  bos: { color: '#9CCFC7', fontSize: 14, lineHeight: 20 },
  uyari: { color: '#9CCFC7', fontSize: 12, lineHeight: 18, marginTop: 8 },
});
