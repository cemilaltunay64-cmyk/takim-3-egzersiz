import SuUyku from '@/components/su-uyku';
import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import AiMetin from '@/components/ai-metin';
import { AcilUyari } from '@/components/acil-uyari';
import { KartSusu } from '@/components/kart-susu';
import { GeriBildirimSatiri } from '@/components/geri-bildirim-satiri';
import { YaziyorMetin, YaziyorNoktalar } from '@/components/yaziyor';
import { acilDurumMu } from '@/lib/acil-durum';
import { GirisAnimasyonu, LOGO_SURESI } from '@/components/giris-animasyonu';
import IlerlemeKarti from '@/components/ilerleme-karti';
import VucutHaritasi from '@/components/vucut-haritasi';
import { metindekiEgzersizler } from '@/data/egzersiz-listesi';
import { CAM_KART, GRADYAN_KAHRAMAN } from '@/constants/tasarim';

type Mesaj = {
  id: string;
  gonderen: 'kullanici' | 'asistan' | 'acil';
  metin: string;
  soru?: string; // asistan cevabı hangi soruya verildi
  sureSn?: number; // cevap kaç saniyede geldi
  yeni?: boolean; // yeni gelen cevap harf harf yazılsın
};

const HIZLI_SORULAR = [
  'Masa başı boyun ağrısı için hangi egzersizi yapmalıyım?',
  'Diz esnekliği için günde kaç set çalışmalıyım?',
  'Sabah bel tutulması için hafif bir hareket önerir misin?',
  'Omuz gerginliğini azaltmak için ne yapabilirim?',
  'Bel fıtığı olanlar hangi egzersizlerden kaçınmalı?',
  'Topuk ağrısı için evde ne yapabilirim?',
  'Uzun süre ayakta kalınca dizim ağrıyor, ne önerirsin?',
  'Egzersizden önce ısınma nasıl yapılır?',
  'Duruşumu düzeltmek için günlük rutin önerir misin?',
  'Ağrı sırasında egzersiz yapmak güvenli mi?',
];

  function AnaSayfa() {
  const router = useRouter();
  const scrollRef = useRef<ScrollView>(null);

  const [soru, setSoru] = useState('');
  const [yukleniyor, setYukleniyor] = useState(false);
  const [mesajlar, setMesajlar] = useState<Mesaj[]>([
    {
      id: 'hosgeldin',
      gonderen: 'asistan',
      metin:
        'Merhaba! Ben FizyoAsistan. Evde yapabileceğin egzersizler, doğru duruş ve hareket tekrarları hakkında bana istediğini sorabilirsin.',
    },
  ]);

  const soruGonder = async (metinOverride?: string) => {
    const temizSoru = (metinOverride ?? soru).trim();
    if (!temizSoru || yukleniyor) return;

    const kullaniciMesaj: Mesaj = {
      id: Date.now().toString(),
      gonderen: 'kullanici',
      metin: temizSoru,
    };

    // Acil belirti varsa yapay zekâyı beklemeden kırmızı 112 uyarısını göster
    const acil = acilDurumMu(temizSoru);
    setMesajlar((onceki) => [
      ...onceki,
      kullaniciMesaj,
      ...(acil ? [{ id: Date.now() + '-acil', gonderen: 'acil' as const, metin: '' }] : []),
    ]);
    setSoru('');
    setYukleniyor(true);
    const baslangic = Date.now(); // cevap süresini ölçmek için

    try {
      const res = await fetch('/api/sor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ soru: temizSoru }),
      });

      const data = await res.json();

      const yanitMetni = res.ok
        ? data?.yanit || 'Şu an yanıt oluşturulamadı, lütfen tekrar deneyin.'
        : data?.hata || 'Sunucuyla bağlantı kurulurken bir hata oluştu.';

      setMesajlar((onceki) => [
        ...onceki,
        {
          id: (Date.now() + 1).toString(),
          gonderen: 'asistan',
          metin: yanitMetni,
          soru: temizSoru,
          sureSn: res.ok ? (Date.now() - baslangic) / 1000 : undefined,
          yeni: true,
        },
      ]);
    } catch {
      setMesajlar((onceki) => [
        ...onceki,
        {
          id: (Date.now() + 1).toString(),
          gonderen: 'asistan',
          metin: 'Bağlantı hatası oluştu. Lütfen internetinizi kontrol edip tekrar deneyin.',
        },
      ]);
    } finally {
      setYukleniyor(false);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
    }
  };

  return (
    <ScrollView
      ref={scrollRef}
      contentContainerStyle={styles.kap}
      keyboardShouldPersistTaps="handled">
      {/* Üst Karşılama Kartı */}
      <GirisAnimasyonu gecikme={LOGO_SURESI}>
      <View style={styles.heroKart}>
        <KartSusu />
        <Text style={styles.heroRozet}>FİZYOASİSTAN • YAPAY ZEKA DESTEKLİ</Text>
        <Text style={styles.heroBaslik}>Evde Güvenli Egzersiz Asistanı</Text>
        <Text style={styles.heroAciklama}>
          Ağrıyan bölgeni veya hedefini yaz, yapay zeka asistanımız sana uygun egzersizi önersin.
        </Text>

        <Pressable
          onPress={() => router.push('/rehber')}
          style={styles.rehberBtn}>
          <Text style={styles.rehberBtnYazi}>▶ Videolu Egzersiz Rehberine Git</Text>
        </Pressable>
      </View>
      </GirisAnimasyonu>

      {/* Günlük ilerleme ve rozetler */}
      <GirisAnimasyonu gecikme={LOGO_SURESI + 150}>
        <IlerlemeKarti />
      </GirisAnimasyonu>

      {/* Vücut haritası */}
      <GirisAnimasyonu gecikme={LOGO_SURESI + 300}>
        <VucutHaritasi />
      </GirisAnimasyonu>

      {/* Hızlı Sorular */}
      <View style={styles.bolum}>
        <Text style={styles.bolumBaslik}>Hızlı Sorular</Text>
        <View style={styles.cipKapsayici}>
          {HIZLI_SORULAR.map((ornek, i) => (
            <Pressable
              key={i}
              onPress={() => soruGonder(ornek)}
              style={styles.cipBtn}>
              <Text style={styles.cipYazi}>{ornek}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Sohbet Alanı */}
      <View style={styles.sohbetKart}>
        <View style={styles.sohbetUst}>
          <View style={styles.durumNokta} />
          <Text style={styles.sohbetBaslik}>FizyoAsistan Sohbet</Text>
        </View>

        <View style={styles.mesajListe}>
          {mesajlar.map((m) => {
            if (m.gonderen === 'acil') return <AcilUyari key={m.id} />;
            const kullaniciMi = m.gonderen === 'kullanici';
            return (
              <View
                key={m.id}
                style={[
                  styles.balon,
                  kullaniciMi ? styles.balonKullanici : styles.balonAsistan,
                ]}>
                <Text
                  style={[
                    styles.balonEtiket,
                    kullaniciMi ? styles.etiketKullanici : styles.etiketAsistan,
                  ]}>
                  {kullaniciMi ? 'Sen' : 'FizyoAsistan'}
                </Text>
                {kullaniciMi ? (
                  <Text style={[styles.balonMetin, styles.metinKullanici]}>{m.metin}</Text>
                ) : m.yeni ? (
                  <YaziyorMetin metin={m.metin} style={[styles.balonMetin, styles.metinAsistan]} />
                ) : (
                  <AiMetin metin={m.metin} style={[styles.balonMetin, styles.metinAsistan]} />
                )}
                {!kullaniciMi && m.id !== 'hosgeldin' &&
                  metindekiEgzersizler(m.metin).map((e) => (
                    <Pressable
                      key={e.id}
                      onPress={() => router.push({ pathname: '/rehber', params: { id: e.id } })}
                      style={styles.videoKart}>
                      <View style={styles.videoIkon}>
                        <Text style={styles.videoIkonYazi}>▶</Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.videoAd}>{e.ad}</Text>
                        <Text style={styles.videoAlt}>Videoyu izle · {e.tekrar}</Text>
                      </View>
                    </Pressable>
                  ))}
                {!kullaniciMi && m.soru && m.sureSn !== undefined && (
                  <GeriBildirimSatiri soru={m.soru} sureSn={m.sureSn} />
                )}
              </View>
            );
          })}

          {yukleniyor && (
            <View style={[styles.balon, styles.balonAsistan, styles.yukleniyorSatir]}>
              <YaziyorNoktalar />
              <Text style={styles.yukleniyorYazi}>Asistan yazıyor...</Text>
            </View>
          )}
        </View>

        {/* Soru Yazma Kutusu */}
        <View style={styles.girisSatir}>
          <TextInput
            value={soru}
            onChangeText={setSoru}
            placeholder="Sorunu buraya yaz (ör. Boynum tutuluyor...)"
            placeholderTextColor="#94A3B8"
            style={styles.girisKutu}
            multiline
            onSubmitEditing={() => soruGonder()}
          />
          <Pressable
            onPress={() => soruGonder()}
            disabled={yukleniyor || !soru.trim()}
            style={[
              styles.gonderBtn,
              (yukleniyor || !soru.trim()) && styles.gonderBtnPasif,
            ]}>
            <Text style={styles.gonderBtnYazi}>Gönder</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.uyariKutu}>
        <Text style={styles.uyari}>
          Bu uygulama tıbbi tanı koymaz veya tedavi yerine geçmez. Şiddetli veya geçmeyen ağrılarda mutlaka bir doktora veya fizyoterapiste başvurun.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  kap: {
    padding: 18,
    paddingTop: Platform.OS === 'web' ? 136 : 20,
    gap: 16,
    backgroundColor: 'transparent', // hareketli arka plan görünsün
    flexGrow: 1,
    maxWidth: 780,
    width: '100%',
    alignSelf: 'center',
  },
  heroKart: {
    ...GRADYAN_KAHRAMAN,
    borderRadius: 20,
    padding: 22,
    gap: 8,
  },
  heroRozet: {
    fontSize: 11,
    fontWeight: '700',
    color: '#99F6E4',
    letterSpacing: 1,
  },
  heroBaslik: {
    fontSize: 25,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  heroAciklama: {
    fontSize: 14,
    color: '#CCFBF1',
    lineHeight: 20,
  },
  rehberBtn: {
    marginTop: 8,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  rehberBtnYazi: {
    color: '#0F766E',
    fontSize: 14,
    fontWeight: '700',
  },
  bolum: {
    gap: 8,
  },
  bolumBaslik: {
    fontSize: 14,
    fontWeight: '700',
    color: '#334155',
  },
  cipKapsayici: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  cipBtn: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  cipYazi: {
    fontSize: 13,
    color: '#0F172A',
    fontWeight: '500',
  },
  sohbetKart: {
    ...CAM_KART,
    borderRadius: 18,
    padding: 16,
    gap: 14,
  },
  sohbetUst: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingBottom: 10,
  },
  durumNokta: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#14B8A6',
  },
  sohbetBaslik: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  mesajListe: {
    gap: 10,
  },
  balon: {
    maxWidth: '88%',
    borderRadius: 14,
    padding: 12,
    gap: 4,
  },
  balonKullanici: {
    alignSelf: 'flex-end',
    backgroundColor: '#0F766E',
  },
  balonAsistan: {
    alignSelf: 'flex-start',
    backgroundColor: '#F1F5F9',
  },
  balonEtiket: {
    fontSize: 11,
    fontWeight: '700',
  },
  etiketKullanici: {
    color: '#99F6E4',
  },
  etiketAsistan: {
    color: '#0F766E',
  },
  balonMetin: {
    fontSize: 14,
    lineHeight: 20,
  },
  metinKullanici: {
    color: '#FFFFFF',
  },
  metinAsistan: {
    color: '#1E293B',
  },
  yukleniyorSatir: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  yukleniyorYazi: {
    fontSize: 13,
    color: '#475569',
    fontWeight: '500',
  },
  girisSatir: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 12,
  },
  girisKutu: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: '#0F172A',
    minHeight: 44,
    maxHeight: 110,
  },
  gonderBtn: {
    backgroundColor: '#0F766E',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 12,
  },
  gonderBtnPasif: {
    backgroundColor: '#94A3B8',
  },
  gonderBtnYazi: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  videoKart: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 6,
    padding: 10,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CCFBF1',
  },
  videoIkon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#0F766E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoIkonYazi: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
  videoAd: { fontSize: 13, fontWeight: '700', color: '#0F172A' },
  videoAlt: { fontSize: 12, color: '#0F766E', fontWeight: '600' },
  uyariKutu: {
    backgroundColor: '#FFFBEB',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  uyari: {
    fontSize: 12,
    color: '#92400E',
    textAlign: 'center',
    lineHeight: 18,
  },
});
export default function YanKartliAnaSayfa() {
  return (
    <SuUyku>
      <AnaSayfa />
    </SuUyku>
  );
}