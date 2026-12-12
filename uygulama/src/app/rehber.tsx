import { useVideoPlayer, VideoView, type VideoSource } from 'expo-video';
import { useEffect, useRef, useState } from 'react';
import {
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

type Egzersiz = {
  id: string;
  ad: string;
  bolge: string;
  kategori: 'Diz' | 'Omuz' | 'Boyun' | 'Bel' | 'Ayak';
  neIseYarar: string;
  nasilYapilir: string[];
  tekrar: string;
  video: VideoSource;
  fazlar: [string, string, string];
};

const SURE_SN = 15;
const KATEGORILER = ['Tümü', 'Diz', 'Omuz', 'Boyun', 'Bel', 'Ayak'] as const;

const EGZERSIZLER: Egzersiz[] = [
  {
    id: '1',
    ad: 'Oturarak Arka Bacak ve Diz Esnetme',
    bolge: 'Diz & Arka Bacak',
    kategori: 'Diz',
    neIseYarar:
      'Diz ekleminin hareket açıklığını artırır, arka bacak (hamstring) kaslarını esnetir ve eklem sertliğini azaltır.',
    nasilYapilir: [
      'Mata oturun, bir bacağınızı öne doğru düz uzatın, diğerini içe doğru bükün.',
      'Sırtınızı dik tutarak yavaşça uzattığınız bacağınızın ayak ucuna doğru uzanın.',
      'Esneyen noktada kısa süre bekleyip kontrollü şekilde başlangıç pozisyonuna dönün.',
    ],
    tekrar: '3 set × 10 tekrar',
    video: require('../../assets/egzersizler/diz.mp4'),
    fazlar: ['Öne doğru yavaşça uzan', 'Esneyen noktada tut', 'Kontrollü geri dön'],
  },
  {
    id: '2',
    ad: 'Omuz Çemberi',
    bolge: 'Omuz & Üst Sırt',
    kategori: 'Omuz',
    neIseYarar:
      'Omuz ve üst sırt gerginliğini azaltır, eklem çevresindeki kan dolaşımını hızlandırır.',
    nasilYapilir: [
      'Ayakta dik durun, kollarınızı yanlarda serbest bırakın.',
      'Omuzlarınızı kulaklarınıza doğru yukarı kaldırın.',
      'Geriye ve aşağıya doğru geniş, akıcı daireler çizin.',
    ],
    tekrar: '2 set × 10 tekrar',
    video: require('../../assets/egzersizler/omuz.mp4'),
    fazlar: ['Omuzları yukarı kaldır', 'Geriye doğru aç', 'Aşağıya gevşet'],
  },
  {
    id: '3',
    ad: 'Boyun Yan Esnetme',
    bolge: 'Boyun & Trapez',
    kategori: 'Boyun',
    neIseYarar:
      'Masa başı duruştan kaynaklanan boyun tutulmalarını ve yan boyun kaslarındaki sertliği hafifletir.',
    nasilYapilir: [
      'Dik oturun veya ayakta durun, omuzlarınızı aşağıda tutun.',
      'Başınızı yavaşça sağ omzunuza doğru eğin (omzu kaldırmayın).',
      'Merkeze dönüp aynı hareketi diğer tarafa uygulayın.',
    ],
    tekrar: 'Her yön × 5 tekrar',
    video: require('../../assets/egzersizler/boyun.mp4'),
    fazlar: ['Sağa yavaşça eğ', 'Merkezde dengelen', 'Sola yavaşça eğ'],
  },
  {
    id: '4',
    ad: 'Köprü Egzersizi (Bridge)',
    bolge: 'Bel & Kalça',
    kategori: 'Bel',
    neIseYarar:
      'Bel çevresini destekleyen karın ve kalça kaslarını güçlendirir, omurga dengesini artırır.',
    nasilYapilir: [
      'Sırtüstü uzanın, dizlerinizi bükün ve ayak tabanlarınızı yere basın.',
      'Kalçanızı yukarı kaldırarak omuzdan dize düz bir hat oluşturun.',
      '2 saniye bekleyip belinizi yavaşça mata indirin.',
    ],
    tekrar: '3 set × 10 tekrar',
    video: require('../../assets/egzersizler/kopru.mp4'),
    fazlar: ['Kalçayı yukarı kaldır', 'Tepede sık ve tut', 'Yavaşça mata indir'],
  },
  {
    id: '5',
    ad: 'Kedi-Deve Esnetmesi',
    bolge: 'Bel & Omurga',
    kategori: 'Bel',
    neIseYarar:
      'Omurga esnekliğini artırır, bel ve sırt bölgesindeki sabah tutulmalarını rahatlatır.',
    nasilYapilir: [
      'Eller omuz hizasında, dizler kalça hizasında dört ayak pozisyonuna gelin.',
      'Nefes verirken sırtınızı kedi gibi yukarı doğru kamburlaştırın.',
      'Nefes alırken karnınızı aşağı bırakıp başınızı hafifçe kaldırın.',
    ],
    tekrar: '2 set × 8 tekrar',
    video: require('../../assets/egzersizler/kedi.mp4'),
    fazlar: ['Sırtı yukarı kamburlaştır', 'Nefesle geçiş yap', 'Beli nazikçe çukurlaştır'],
  },
  {
    id: '6',
    ad: 'Kolları Yukarı Kaldırma',
    bolge: 'Omuz Mobilitesi',
    kategori: 'Omuz',
    neIseYarar:
      'Donuk omuz riskini azaltır, omuz ekleminin yukarı yönlü hareket açıklığını geliştirir.',
    nasilYapilir: [
      'Ayakta dik durun, kollarınızı gövdenizin iki yanında tutun.',
      'Dirsekleri düz tutarak iki kolu yavaşça başınızın üzerine kaldırın.',
      'Ağrı sınırında kısa süre bekleyip kollarınızı yavaşça indirin.',
    ],
    tekrar: '3 set × 10 tekrar',
    video: require('../../assets/egzersizler/kol.mp4'),
    fazlar: ['Kolları yukarı kaldır', 'Üst noktada bekle', 'Yavaşça yanlara indir'],
  },
  {
    id: '7',
    ad: 'Ayak Bileği Pompası',
    bolge: 'Ayak Bileği',
    kategori: 'Ayak',
    neIseYarar:
      'Alt bacak kan dolaşımını destekler, uzun süre oturma sonrası oluşan bilek sertliğini ve ödemi azaltır.',
    nasilYapilir: [
      'Bacağınızı öne uzatarak rahatça oturun veya sırtüstü yatın.',
      'Ayak parmaklarınızı kendinize doğru yavaşça çekin.',
      'Ardından gaz pedalına basar gibi ileri doğru uzatın.',
    ],
    tekrar: '3 set × 15 tekrar',
    video: require('../../assets/egzersizler/ayak.mp4'),
    fazlar: ['Ayağı kendine çek', 'Gerginliği hisset', 'İleri doğru uzat'],
  },
  {
    id: '8',
    ad: 'Topuk Yükseltme (Calf Raise)',
    bolge: 'Baldır & Denge',
    kategori: 'Ayak',
    neIseYarar:
      'Baldır kaslarını ve ayak bileği dengesini güçlendirir, yürüyüş stabilitesini artırır.',
    nasilYapilir: [
      'Destek için bir sandalye arkasından hafifçe tutunarak dik durun.',
      'Topuklarınızı yerden kaldırıp parmak uçlarınızda yükselin.',
      '2 saniye bekleyip topuklarınızı yavaşça yere indirin.',
    ],
    tekrar: '3 set × 12 tekrar',
    video: require('../../assets/egzersizler/topuk.mp4'),
    fazlar: ['Parmak ucuna yüksel', 'Dengede bekle', 'Topukları yavaşça indir'],
  },
];

function EgzersizVideoOynatici({
  video,
  fazlar,
}: {
  video: VideoSource;
  fazlar: [string, string, string];
}) {
  const [oynuyor, setOynuyor] = useState(true);
  const [gecenMs, setGecenMs] = useState(0);
  const [bitti, setBitti] = useState(false);
  const sonZaman = useRef<number | null>(null);
  const videoRef = useRef<any>(null);

  const player = useVideoPlayer(video, (p) => {
    p.loop = true;
    p.muted = true;
    p.play();
  });

  useEffect(() => {
    if (oynuyor && !bitti) {
      player.play();
    } else {
      player.pause();
    }
  }, [oynuyor, bitti, player]);

  useEffect(() => {
    if (!oynuyor || bitti) {
      sonZaman.current = null;
      return;
    }
    let frameId: number;
    const adim = (now: number) => {
      if (sonZaman.current === null) sonZaman.current = now;
      const fark = now - sonZaman.current;
      sonZaman.current = now;

      setGecenMs((onceki) => {
        const yeni = onceki + fark;
        if (yeni >= SURE_SN * 1000) {
          setOynuyor(false);
          setBitti(true);
          return SURE_SN * 1000;
        }
        return yeni;
      });
      frameId = requestAnimationFrame(adim);
    };
    frameId = requestAnimationFrame(adim);
    return () => cancelAnimationFrame(frameId);
  }, [oynuyor, bitti]);

  const tekrarBaslat = () => {
    sonZaman.current = null;
    setGecenMs(0);
    setBitti(false);
    setOynuyor(true);
    player.currentTime = 0;
    player.play();
  };

  const tamEkranAc = () => {
    videoRef.current?.enterFullscreen?.();
  };

  const gecenSn = Math.floor(gecenMs / 1000);
  const fazIndex = Math.floor(((gecenMs % 3000) / 3000) * 3) % 3;
  const aktifFaz = bitti ? '15 saniyelik set tamamlandı!' : fazlar[fazIndex];
  const ilerlemeYuzde = `${Math.min(100, (gecenMs / (SURE_SN * 1000)) * 100)}%` as const;

  return (
    <View style={styles.animKutu}>
      <View style={styles.sahneUst}>
        <View>
          <Text style={styles.tekrarUst}>15 SANİYELİK REHBERLİ SET</Text>
          <Text style={styles.fazMetin}>{aktifFaz}</Text>
        </View>
        <View style={styles.sureRozet}>
          <Text style={styles.sureYazi}>
            {bitti ? '15 / 15 sn' : `${SURE_SN - gecenSn} sn`}
          </Text>
        </View>
      </View>

      <View style={styles.videoKutu}>
        <VideoView
          ref={videoRef}
          player={player}
          style={styles.video}
          contentFit="contain"
          nativeControls={true}
        />
      </View>

      <View style={styles.ilerlemeArka}>
        <View style={[styles.ilerlemeDolgu, { width: ilerlemeYuzde }]} />
      </View>

      <View style={styles.kontrolSatir}>
        {!bitti ? (
          <Pressable onPress={() => setOynuyor(!oynuyor)} style={styles.oynatBtn}>
            <Text style={styles.oynatBtnYazi}>
              {oynuyor ? '⏸ Duraklat' : '▶ Devam Et'}
            </Text>
          </Pressable>
        ) : (
          <Pressable onPress={tekrarBaslat} style={styles.oynatBtn}>
            <Text style={styles.oynatBtnYazi}>↻ 15 sn Tekrar Oynat</Text>
          </Pressable>
        )}

        <Pressable onPress={tekrarBaslat} style={styles.sifirlaBtn}>
          <Text style={styles.sifirlaBtnYazi}>Baştan Al</Text>
        </Pressable>

        <Pressable onPress={tamEkranAc} style={styles.tamEkranBtn}>
          <Text style={styles.tamEkranBtnYazi}>⛶ Tam Ekran</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function Rehber() {
  const [acikId, setAcikId] = useState<string>('1');
  const [seciliKat, setSeciliKat] = useState<(typeof KATEGORILER)[number]>('Tümü');

  const filtreli =
    seciliKat === 'Tümü'
      ? EGZERSIZLER
      : EGZERSIZLER.filter((e) => e.kategori === seciliKat);

  return (
    <ScrollView contentContainerStyle={styles.kap}>
      <View style={styles.ustBanner}>
        <Text style={styles.bannerRozet}>FİZYOTERAPİ REHBERİ • 8 EGZERSİZ</Text>
        <Text style={styles.baslik}>Videolu Egzersiz Rehberi</Text>
        <Text style={styles.altBaslik}>
          Her hareket için 15 saniyelik gerçek uygulama videosunu izleyin, ne işe yaradığını ve doğru yapılış adımlarını inceleyin.
        </Text>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtreSatir}>
        {KATEGORILER.map((kat) => {
          const aktif = seciliKat === kat;
          return (
            <Pressable
              key={kat}
              onPress={() => setSeciliKat(kat)}
              style={[styles.filtreBtn, aktif && styles.filtreBtnAktif]}>
              <Text style={[styles.filtreYazi, aktif && styles.filtreYaziAktif]}>{kat}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {filtreli.map((e) => {
        const acik = acikId === e.id;
        return (
          <View key={e.id} style={[styles.kart, acik && styles.kartAcik]}>
            <Pressable onPress={() => setAcikId(acik ? '' : e.id)} style={styles.kartBaslikSatir}>
              <View style={{ flex: 1 }}>
                <View style={styles.rozetSatir}>
                  <Text style={styles.bolgeRozet}>{e.bolge}</Text>
                  <Text style={styles.tekrarRozet}>{e.tekrar}</Text>
                  <Text style={styles.sureEtiket}>15 sn Video</Text>
                </View>
                <Text style={styles.kartBaslik}>{e.ad}</Text>
              </View>
              <View style={styles.okKutu}>
                <Text style={styles.ok}>{acik ? '▲' : '▼'}</Text>
              </View>
            </Pressable>

            {acik && (
              <View style={styles.detay}>
                <EgzersizVideoOynatici key={e.id} video={e.video} fazlar={e.fazlar} />

                <View style={styles.faydaKutu}>
                  <Text style={styles.faydaBaslik}>Ne İşe Yarar?</Text>
                  <Text style={styles.faydaMetin}>{e.neIseYarar}</Text>
                </View>

                <Text style={styles.bolumBaslik}>Nasıl Yapılır?</Text>
                <View style={{ gap: 8 }}>
                  {e.nasilYapilir.map((adim, i) => (
                    <View key={i} style={styles.adimSatir}>
                      <View style={styles.adimNo}>
                        <Text style={styles.adimNoYazi}>{i + 1}</Text>
                      </View>
                      <Text style={styles.adimMetin}>{adim}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </View>
        );
      })}

      <View style={styles.uyariKutu}>
        <Text style={styles.uyari}>
          Bu uygulama tanı koymaz veya tedavi önermez. Egzersiz sırasında ağrı artarsa hareketi bırakıp fizyoterapistinize danışın.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  kap: {
    padding: 18,
    paddingTop: Platform.OS === 'web' ? 84 : 20,
    gap: 14,
    backgroundColor: '#F0F7F6',
    flexGrow: 1,
    maxWidth: 780,
    width: '100%',
    alignSelf: 'center',
  },
  ustBanner: {
    backgroundColor: '#0F766E',
    borderRadius: 18,
    padding: 20,
    gap: 6,
  },
  bannerRozet: { fontSize: 11, fontWeight: '700', color: '#99F6E4', letterSpacing: 1 },
  baslik: { fontSize: 24, fontWeight: '800', color: '#FFFFFF' },
  altBaslik: { fontSize: 13, color: '#CCFBF1', lineHeight: 19 },
  filtreSatir: { gap: 8, paddingVertical: 2 },
  filtreBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  filtreBtnAktif: { backgroundColor: '#0F766E', borderColor: '#0F766E' },
  filtreYazi: { fontSize: 13, fontWeight: '600', color: '#334155' },
  filtreYaziAktif: { color: '#FFFFFF' },
  kart: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  kartAcik: { borderColor: '#14B8A6', borderWidth: 1.5 },
  kartBaslikSatir: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rozetSatir: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 6 },
  bolgeRozet: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0F766E',
    backgroundColor: '#CCFBF1',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    overflow: 'hidden',
  },
  tekrarRozet: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    overflow: 'hidden',
  },
  sureEtiket: {
    fontSize: 11,
    fontWeight: '600',
    color: '#0369A1',
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    overflow: 'hidden',
  },
  kartBaslik: { fontSize: 17, fontWeight: '700', color: '#0F172A' },
  okKutu: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F0FDFA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ok: { fontSize: 12, color: '#0F766E' },
  detay: { marginTop: 14, gap: 12 },
  animKutu: {
    backgroundColor: '#0F172A',
    borderRadius: 16,
    padding: 14,
    gap: 10,
  },
  sahneUst: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tekrarUst: { color: '#64748B', fontSize: 10, fontWeight: '700', letterSpacing: 0.8 },
  fazMetin: { color: '#99F6E4', fontSize: 14, fontWeight: '700' },
  sureRozet: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#14B8A6',
  },
  sureYazi: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  videoKutu: {
    width: '100%',
    aspectRatio: 16 / 9,
    minHeight: 280,
    backgroundColor: '#020617',
    borderRadius: 12,
    overflow: 'hidden',
  },
  video: {
    width: '100%',
    height: '100%',
  },
  ilerlemeArka: {
    height: 6,
    backgroundColor: '#334155',
    borderRadius: 4,
    overflow: 'hidden',
  },
  ilerlemeDolgu: {
    height: '100%',
    backgroundColor: '#14B8A6',
  },
  kontrolSatir: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  oynatBtn: {
    backgroundColor: '#14B8A6',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  oynatBtnYazi: { fontSize: 13, fontWeight: '700', color: '#FFFFFF' },
  sifirlaBtn: {
    backgroundColor: '#334155',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  sifirlaBtnYazi: { fontSize: 13, fontWeight: '600', color: '#E2E8F0' },
  tamEkranBtn: {
    backgroundColor: '#0284C7',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    marginLeft: 'auto',
  },
  tamEkranBtnYazi: { fontSize: 13, fontWeight: '700', color: '#FFFFFF' },
  faydaKutu: {
    backgroundColor: '#F0FDFA',
    borderLeftWidth: 4,
    borderLeftColor: '#14B8A6',
    padding: 12,
    borderRadius: 8,
    gap: 4,
  },
  faydaBaslik: { fontSize: 13, fontWeight: '700', color: '#0F766E' },
  faydaMetin: { fontSize: 14, color: '#1E293B', lineHeight: 20 },
  bolumBaslik: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
  adimSatir: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  adimNo: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#0F766E',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  adimNoYazi: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  adimMetin: { flex: 1, fontSize: 14, color: '#334155', lineHeight: 20 },
  uyariKutu: {
    backgroundColor: '#FFFBEB',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  uyari: { fontSize: 12, color: '#92400E', textAlign: 'center', lineHeight: 18 },
});