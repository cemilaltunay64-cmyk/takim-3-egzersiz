import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

import AiMetin from '@/components/ai-metin';
import { CAM_KART } from '@/constants/tasarim';

const BOLGELER = [
  { id: 'Boyun', etiket: 'Boyun & Ense', aciklama: 'Masa başı tutulma ve gerginlik' },
  { id: 'Omuz ve Kol', etiket: 'Omuz & Kol', aciklama: 'Hareket kısıtlılığı ve yorgunluk' },
  { id: 'Bel ve Sırt', etiket: 'Bel & Sırt', aciklama: 'Sabah tutulması ve duruş bozukluğu' },
  { id: 'Diz', etiket: 'Diz Çevresi', aciklama: 'Esneklik ve güçlendirme ihtiyacı' },
  { id: 'Ayak ve Topuk', etiket: 'Ayak & Topuk', aciklama: 'Gerginlik ve yüklenme ağrısı' },
  { id: 'Tüm Vücut', etiket: 'Tüm Vücut', aciklama: 'Genel esneklik ve günlük rutin' },
];

const SURELER = [
  { id: '5 dakika', etiket: '5 Dakika', aciklama: 'Hızlı ve pratik rahatlama' },
  { id: '10 dakika', etiket: '10 Dakika', aciklama: 'Dengeli günlük egzersiz' },
  { id: '15 dakika', etiket: '15 Dakika', aciklama: 'Kapsamlı esneme ve güçlendirme' },
];

export default function PlanSihirbazi() {
  const router = useRouter();
  const [adim, setAdim] = useState<number>(1);
  const [bolge, setBolge] = useState<string>('');
  const [siddet, setSiddet] = useState<number>(4);
  const [sure, setSure] = useState<string>('10 dakika');
  const [yukleniyor, setYukleniyor] = useState<boolean>(false);
  const [planMetni, setPlanMetni] = useState<string>('');
  const [hata, setHata] = useState<string>('');

  const planOlustur = async () => {
    setYukleniyor(true);
    setHata('');
    setAdim(4);

    const ozelSoru = `Bana kişiye özel 7 günlük egzersiz planı hazırla.
Bilgilerim:
- Odak/Ağrı Bölgesi: ${bolge}
- Ağrı/Gerginlik Şiddeti (1-10): ${siddet}/10
- Günlük Ayırabileceğim Süre: ${sure}

Lütfen öncelikle uygulamadaki egzersiz kartlarından uygun olanları seçerek, 1. Günden 7. Güne kadar düzenli bir program yaz. Ağrı şiddetime göre set ve tekrar sayılarını güvenli şekilde ayarla. Her gün için kısa ve anlaşılır maddeler kullan.`;

    try {
      const res = await fetch('/api/sor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ soru: ozelSoru }),
      });

      const data = await res.json();
      if (res.ok && data?.yanit) {
        setPlanMetni(data.yanit);
      } else {
        setHata(data?.hata || 'Plan oluşturulurken bir sorun oluştu.');
      }
    } catch {
      setHata('Sunucuya bağlanılamadı. Lütfen tekrar deneyin.');
    } finally {
      setYukleniyor(false);
    }
  };

  const sifirla = () => {
    setAdim(1);
    setBolge('');
    setSiddet(4);
    setSure('10 dakika');
    setPlanMetni('');
    setHata('');
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.kart}>
        <Text style={styles.rozet}>YAPAY ZEKA PLAN SİHİRBAZI</Text>
        <Text style={styles.baslik}>Kişiye Özel 7 Günlük Egzersiz Planı</Text>
        <Text style={styles.altBaslik}>
          3 kısa soruyu yanıtla, FizyoAsistan sana özel güvenli haftalık programını hazırlasın.
        </Text>

        {/* Adım Göstergesi */}
        {adim <= 3 && (
          <View style={styles.adimBar}>
            {[1, 2, 3].map((n) => (
              <View
                key={n}
                style={[styles.adimNokta, adim >= n && styles.adimNoktaAktif]}
              >
                <Text style={[styles.adimYazi, adim >= n && styles.adimYaziAktif]}>
                  {n}. Adım
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* ADIM 1: BÖLGE */}
        {adim === 1 && (
          <View style={styles.bolum}>
            <Text style={styles.soruBaslik}>1. Hangi bölgen için plan oluşturmak istiyorsun?</Text>
            <View style={styles.grid}>
              {BOLGELER.map((item) => {
                const secili = bolge === item.id;
                return (
                  <TouchableOpacity
                    key={item.id}
                    style={[styles.secenekKart, secili && styles.secenekKartAktif]}
                    onPress={() => setBolge(item.id)}
                  >
                    <Text style={[styles.secenekBaslik, secili && styles.secenekYaziAktif]}>
                      {item.etiket}
                    </Text>
                    <Text style={[styles.secenekAciklama, secili && styles.secenekYaziAktif]}>
                      {item.aciklama}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            <TouchableOpacity
              style={[styles.anaButon, !bolge && styles.butonPasif]}
              disabled={!bolge}
              onPress={() => setAdim(2)}
            >
              <Text style={styles.anaButonYazi}>Devam Et →</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ADIM 2: AĞRI ŞİDDETİ */}
        {adim === 2 && (
          <View style={styles.bolum}>
            <Text style={styles.soruBaslik}>2. Ağrı veya gerginlik şiddetin kaç? (1: Çok hafif, 10: Çok şiddetli)</Text>
            <View style={styles.puanSatir}>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((puan) => {
                const secili = siddet === puan;
                return (
                  <TouchableOpacity
                    key={puan}
                    style={[styles.puanButon, secili && styles.puanButonAktif]}
                    onPress={() => setSiddet(puan)}
                  >
                    <Text style={[styles.puanYazi, secili && styles.puanYaziAktif]}>
                      {puan}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            <Text style={styles.puanBilgi}>
              Seçilen Seviye: {siddet}/10 —{' '}
              {siddet <= 3 ? 'Hafif Gerginlik' : siddet <= 6 ? 'Orta Düzey' : 'Yüksek (Yumuşak ve dikkatli tempo)'}
            </Text>

            <View style={styles.butonSatir}>
              <TouchableOpacity style={styles.geriButon} onPress={() => setAdim(1)}>
                <Text style={styles.geriButonYazi}>← Geri</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.anaButon, { flex: 1 }]} onPress={() => setAdim(3)}>
                <Text style={styles.anaButonYazi}>Devam Et →</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* ADIM 3: GÜNLÜK SÜRE */}
        {adim === 3 && (
          <View style={styles.bolum}>
            <Text style={styles.soruBaslik}>3. Günde kaç dakika ayırabilirsin?</Text>
            <View style={styles.grid}>
              {SURELER.map((item) => {
                const secili = sure === item.id;
                return (
                  <TouchableOpacity
                    key={item.id}
                    style={[styles.secenekKart, secili && styles.secenekKartAktif]}
                    onPress={() => setSure(item.id)}
                  >
                    <Text style={[styles.secenekBaslik, secili && styles.secenekYaziAktif]}>
                      {item.etiket}
                    </Text>
                    <Text style={[styles.secenekAciklama, secili && styles.secenekYaziAktif]}>
                      {item.aciklama}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.butonSatir}>
              <TouchableOpacity style={styles.geriButon} onPress={() => setAdim(2)}>
                <Text style={styles.geriButonYazi}>← Geri</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.anaButon, { flex: 1 }]} onPress={planOlustur}>
                <Text style={styles.anaButonYazi}>✨ Planımı Oluştur</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* ADIM 4: SONUÇ */}
        {adim === 4 && (
          <View style={styles.bolum}>
            <View style={styles.ozetSatir}>
              <Text style={styles.ozetEtiket}>Bölge: {bolge}</Text>
              <Text style={styles.ozetEtiket}>Şiddet: {siddet}/10</Text>
              <Text style={styles.ozetEtiket}>Süre: {sure}</Text>
            </View>

            {yukleniyor ? (
              <View style={styles.yukleniyorKutu}>
                <ActivityIndicator size="large" color="#5EEAD4" />
                <Text style={styles.yukleniyorYazi}>
                  FizyoAsistan 7 günlük kişisel planını hazırlıyor...
                </Text>
              </View>
            ) : hata ? (
              <View style={styles.hataKutu}>
                <Text style={styles.hataYazi}>{hata}</Text>
              </View>
            ) : (
              <View style={styles.sonucKutu}>
                <AiMetin metin={planMetni} style={styles.sonucMetin} />
              </View>
            )}

            <View style={styles.butonSatir}>
              <TouchableOpacity style={styles.geriButon} onPress={sifirla}>
                <Text style={styles.geriButonYazi}>Yeni Plan Oluştur</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.anaButon, { flex: 1 }]}
                onPress={() => router.push('/rehber')}
              >
                <Text style={styles.anaButonYazi}>Videolu Rehbere Git →</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: 'transparent', // hareketli arka plan görünsün
    paddingTop: 136,
    paddingBottom: 40,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  kart: {
    ...CAM_KART,
    width: '100%',
    maxWidth: 780,
    borderRadius: 20,
    padding: 24,
  },
  rozet: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(94, 234, 212, 0.16)',
    color: '#5EEAD4',
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
    marginBottom: 10,
  },
  baslik: {
    fontSize: 24,
    fontWeight: '800',
    color: '#E6FFFB',
    marginBottom: 6,
  },
  altBaslik: {
    fontSize: 14,
    color: '#9CCFC7',
    marginBottom: 20,
  },
  adimBar: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 24,
  },
  adimNokta: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: 'rgba(94, 234, 212, 0.07)',
    alignItems: 'center',
  },
  adimNoktaAktif: {
    backgroundColor: '#0F766E',
  },
  adimYazi: {
    fontSize: 13,
    fontWeight: '600',
    color: '#9CCFC7',
  },
  adimYaziAktif: {
    color: '#FFFFFF',
  },
  bolum: {
    gap: 16,
  },
  soruBaslik: {
    fontSize: 17,
    fontWeight: '700',
    color: '#E6FFFB',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  secenekKart: {
    minWidth: '47%',
    flexGrow: 1,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: 'rgba(94, 234, 212, 0.22)',
    backgroundColor: 'rgba(94, 234, 212, 0.07)',
  },
  secenekKartAktif: {
    borderColor: '#0F766E',
    backgroundColor: '#0F766E',
  },
  secenekBaslik: {
    fontSize: 15,
    fontWeight: '700',
    color: '#E6FFFB',
    marginBottom: 4,
  },
  secenekAciklama: {
    fontSize: 12,
    color: '#9CCFC7',
  },
  secenekYaziAktif: {
    color: '#FFFFFF',
  },
  puanSatir: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  puanButon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: 'rgba(94, 234, 212, 0.22)',
    backgroundColor: 'rgba(94, 234, 212, 0.07)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  puanButonAktif: {
    borderColor: '#0F766E',
    backgroundColor: '#0F766E',
  },
  puanYazi: {
    fontSize: 16,
    fontWeight: '700',
    color: '#D7F5EF',
  },
  puanYaziAktif: {
    color: '#FFFFFF',
  },
  puanBilgi: {
    fontSize: 14,
    fontWeight: '600',
    color: '#5EEAD4',
  },
  butonSatir: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  anaButon: {
    backgroundColor: '#0F766E',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
  },
  butonPasif: {
    backgroundColor: '#3B5B57',
  },
  anaButonYazi: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  geriButon: {
    backgroundColor: 'rgba(94, 234, 212, 0.07)',
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  geriButonYazi: {
    color: '#D7F5EF',
    fontSize: 15,
    fontWeight: '600',
  },
  ozetSatir: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  ozetEtiket: {
    backgroundColor: 'rgba(94, 234, 212, 0.07)',
    color: '#E6FFFB',
    fontSize: 13,
    fontWeight: '600',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  yukleniyorKutu: {
    paddingVertical: 40,
    alignItems: 'center',
    gap: 12,
  },
  yukleniyorYazi: {
    fontSize: 15,
    color: '#5EEAD4',
    fontWeight: '600',
  },
  hataKutu: {
    padding: 16,
    backgroundColor: 'rgba(251, 113, 133, 0.12)',
    borderRadius: 12,
  },
  hataYazi: {
    color: '#F87171',
    fontSize: 14,
  },
  sonucKutu: {
    padding: 18,
    backgroundColor: 'rgba(94, 234, 212, 0.07)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(94, 234, 212, 0.22)',
  },
  sonucMetin: {
    fontSize: 15,
    lineHeight: 24,
    color: '#E6FFFB',
  },
});
