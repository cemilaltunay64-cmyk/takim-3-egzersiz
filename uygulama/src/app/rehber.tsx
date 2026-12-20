import { useLocalSearchParams } from 'expo-router';
import { useVideoPlayer, VideoView, type VideoSource } from 'expo-video';
import { useEffect, useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import EgzersizAraclari from '@/components/egzersiz-araclari';
import { KartSusu } from '@/components/kart-susu';
import { Konfeti } from '@/components/konfeti';
import { egzersizGeriAl, egzersizTamamla, useIlerleme } from '@/lib/ilerleme';
import { CAM_KART, GRADYAN_KAHRAMAN } from '@/constants/tasarim';

type Egzersiz = {
  id: string;
  ad: string;
  bolge: string;
  kategori: 'Diz' | 'Omuz' | 'Boyun' | 'Bel' | 'Kalça' | 'Ayak';
  neIseYarar: string;
  nasilYapilir: string[];
  tekrar: string;
  video: VideoSource;
  fazlar: [string, string, string];
};

const SURE_SN = 15;
const KATEGORILER = ['Tümü', 'Diz', 'Omuz', 'Boyun', 'Bel', 'Kalça', 'Ayak'] as const;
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
  {
    id: '9',
    ad: 'Çene Geri Çekme (Chin Tuck)',
    bolge: 'Boyun & Postür',
    kategori: 'Boyun',
    neIseYarar:
      'Derin boyun fleksörlerini güçlendirir, başın öne eğik duruşunu (teknoloji boynu) düzeltmeye yardımcı olur.',
    nasilYapilir: [
      'Dik oturun ve karşıya düz bakın.',
      'Başınızı öne eğmeden çenenizi yatay olarak geriye doğru çekin.',
      '5 saniye tutun ve yavaşça gevşeyin.',
    ],
    tekrar: '2 set × 10 tekrar',
    video: require('../../assets/egzersizler/chin-tuck.mp4'),
    fazlar: ['Çeneyi yatay geri çek', '5 saniye pozisyonu koru', 'Yavaşça gevşe'],
  },
  {
    id: '10',
    ad: 'Omuz Sarkaç (Pendulum) Egzersizi',
    bolge: 'Omuz & Kol',
    kategori: 'Omuz',
    neIseYarar:
      'Omuz ekleminde pasif gevşeme ve hareketlilik sağlar, eklem sertliğini azaltır.',
    nasilYapilir: [
      'Sağlam elinizle bir masa veya sandalyeye yaslanıp gövdenizi öne eğin.',
      'Diğer kolunuzu yerçekimine bırakarak tamamen serbest sallandırın.',
      'Gövdenizin hafif hareketiyle kolunuzla küçük daireler çizin.',
    ],
    tekrar: '2 set × 45 saniye',
    video: require('../../assets/egzersizler/omuz-sarkac.mp4'),
    fazlar: ['Kolu serbest bırak', 'Küçük daireler çiz', 'Yavaşça durdur'],
  },
  {
    id: '11',
    ad: 'Kürek Kemiği Sıkıştırma',
    bolge: 'Omuz & Üst Sırt',
    kategori: 'Omuz',
    neIseYarar:
      'Romboid kaslarını güçlendirir, kamburluğu azaltır ve omuz duruşunu destekler.',
    nasilYapilir: [
      'Dik oturun veya ayakta durun, omuzlarınız rahat olsun.',
      'İki kürek kemiğinizi sırtınızın ortasında birbirine doğru yaklaştırın.',
      '5 saniye sıkılı tutun ve kontrollü şekilde bırakın.',
    ],
    tekrar: '3 set × 12 tekrar',
    video: require('../../assets/egzersizler/kurek-kemigi-sikistirma.mp4'),
    fazlar: ['Kürek kemiklerini yaklaştır', '5 saniye sıkılı tut', 'Kontrollü gevşet'],
  },
  {
    id: '12',
    ad: 'Duvar Kaydırma (Wall Slides)',
    bolge: 'Omuz & Sırt',
    kategori: 'Omuz',
    neIseYarar:
      'Omuz hareket açıklığını ve üst sırt esnekliğini artırır.',
    nasilYapilir: [
      'Sırtınızı, başınızı ve kalçanızı duvara yaslayın.',
      'Dirseklerinizi 90 derece büküp el sırtlarınızı duvara temas ettirin.',
      'Teması bozmadan kollarınızı yukarı kaydırıp yavaşça indirin.',
    ],
    tekrar: '2 set × 10 tekrar',
    video: require('../../assets/egzersizler/duvar-kaydirma.mp4'),
    fazlar: ['Kolları yukarı kaydır', 'Üst noktada kontrol et', 'Yavaşça aşağı indir'],
  },
  {
    id: '13',
    ad: 'Kuş-Köpek (Bird-Dog) Stabilizasyonu',
    bolge: 'Bel & Core',
    kategori: 'Bel',
    neIseYarar:
      'Omurga dengesini ve derin karın-sırt kaslarının koordinasyonunu geliştirir.',
    nasilYapilir: [
      'Dört ayak pozisyonunda omurganızı düz tutun.',
      'Sağ kolunuzu öne, sol bacağınızı geriye yere paralel uzatın.',
      '3 saniye dengede kalın ve diğer tarafla tekrarlayın.',
    ],
    tekrar: 'Her taraf × 8 tekrar',
    video: require('../../assets/egzersizler/bird-dog.mp4'),
    fazlar: ['Ters kol ve bacağı uzat', '3 saniye dengede kal', 'Başlangıca dön'],
  },
  {
    id: '14',
    ad: 'Pelvik Tilt (Bel Bastırma)',
    bolge: 'Alt Bel',
    kategori: 'Bel',
    neIseYarar:
      'Alt bel kontrolünü artırır ve derin karın kaslarını güvenli şekilde aktive eder.',
    nasilYapilir: [
      'Sırtüstü uzanın, dizleriniz bükülü ve ayaklarınız yerde olsun.',
      'Karın kaslarınızı hafifçe sıkarak bel boşluğunuzu zemine bastırın.',
      '5 saniye tutun ve nefes alarak gevşeyin.',
    ],
    tekrar: '2 set × 12 tekrar',
    video: require('../../assets/egzersizler/pelvik-tilt.mp4'),
    fazlar: ['Beli zemine bastır', '5 saniye tut', 'Nefesle gevşe'],
  },
  {
    id: '15',
    ad: 'İstiridye (Clamshell) Egzersizi',
    bolge: 'Yan Kalça',
    kategori: 'Kalça',
    neIseYarar:
      'Yan kalça (gluteus medius) kaslarını güçlendirerek bel ve diz stabilitesini destekler.',
    nasilYapilir: [
      'Yan yatın, dizlerinizi 45 derece büküp ayak tabanlarınızı birleştirin.',
      'Ayaklarınız bitişik kalacak şekilde üstteki dizinizi yukarı açın.',
      'Kalçayı geriye devirmeden yavaşça kapatın.',
    ],
    tekrar: '2 set × 15 tekrar',
    video: require('../../assets/egzersizler/istiridye-egzersizi.mp4'),
    fazlar: ['Üst dizi yukarı aç', 'Tepede 1 sn bekle', 'Yavaşça kapat'],
  },
  {
    id: '16',
    ad: 'Piriformis (4 Şekli) Esnetme',
    bolge: 'Derin Kalça',
    kategori: 'Kalça',
    neIseYarar:
      'Derin kalça kaslarındaki gerginliği azaltır ve siyatik çevresini rahatlatır.',
    nasilYapilir: [
      'Sırtüstü uzanın ve dizlerinizi bükün.',
      'Sağ ayak bileğinizi sol dizinizin üzerine yerleştirin.',
      'Sol uyluğunuzun arkasından tutarak göğsünüze doğru nazikçe çekin.',
    ],
    tekrar: 'Her taraf × 30 saniye',
    video: require('../../assets/egzersizler/piriformis-esnetme.mp4'),
    fazlar: ['Uyluğu nazikçe çek', 'Kalçada esnemeyi hisset', 'Yavaşça bırak'],
  },
  {
    id: '17',
    ad: 'Kalça Önü (Fleksör) Esnetme',
    bolge: 'Kalça Önü',
    kategori: 'Kalça',
    neIseYarar:
      'Uzun süre oturmaya bağlı kalça önü kısalığını ve bel yükünü azaltır.',
    nasilYapilir: [
      'Bir diziniz yerde, diğer ayağınız önde yarım diz çökme pozisyonu alın.',
      'Gövdenizi dik tutup kalçanızı hafifçe öne doğru itin.',
      'Arkadaki bacağın ön üst kısmında gerilme hissedince 30 saniye bekleyin.',
    ],
    tekrar: 'Her taraf × 30 saniye',
    video: require('../../assets/egzersizler/kalca-fleksor-esnetme.mp4'),
    fazlar: ['Kalçayı öne kaydır', 'Esnemeyi koru', 'Kontrollü geri dön'],
  },
  {
    id: '18',
    ad: 'Düz Bacak Kaldırma',
    bolge: 'Diz & Ön Uyluk',
    kategori: 'Diz',
    neIseYarar:
      'Diz eklemine aşırı yük bindirmeden ön uyluk (kuadriseps) kaslarını güçlendirir.',
    nasilYapilir: [
      'Sırtüstü uzanın; bir dizinizi büküp ayağınızı yere basın, diğer bacağınızı düz tutun.',
      'Düz bacağınızın ön kasını sıkıp yerden yaklaşık 30 cm yukarı kaldırın.',
      '2 saniye tutun ve kontrollü şekilde yere indirin.',
    ],
    tekrar: '2 set × 10 tekrar',
    video: require('../../assets/egzersizler/duz-bacak-kaldirma.mp4'),
    fazlar: ['Düz bacağı kaldır', '2 saniye yukarıda tut', 'Yavaşça yere indir'],
  },
  {
    id: '19',
    ad: 'İzometrik Diz Sıkıştırma (Quad Set)',
    bolge: 'Diz & Kuadriseps',
    kategori: 'Diz',
    neIseYarar:
      'Diz kapağı çevresini ve ön uyluk kasını en güvenli şekilde aktive eder.',
    nasilYapilir: [
      'Bacaklarınız düz uzatılmış oturun, dizinizin altına ince rulo bir havlu koyun.',
      'Dizinizin arkasını havluya bastırarak ön uyluk kasınızı sıkın.',
      '5 saniye sıkılı tutun ve tamamen gevşeyin.',
    ],
    tekrar: '3 set × 10 tekrar',
    video: require('../../assets/egzersizler/kuadriseps-sikistirma.mp4'),
    fazlar: ['Dizi havluya bastır', '5 saniye sıkılı tut', 'Tamamen gevşe'],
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
  const params = useLocalSearchParams<{ id?: string }>();
  const [acikId, setAcikId] = useState<string>(params.id ?? '1');
  const [seciliKat, setSeciliKat] = useState<(typeof KATEGORILER)[number]>('Tümü');
  const [arama, setArama] = useState('');
  const { bugunListe } = useIlerleme();
  const [kutlama, setKutlama] = useState(0); // konfeti için sayaç

  useEffect(() => {
    if (params.id) {
      setAcikId(params.id);
      setSeciliKat('Tümü');
      setArama('');
    }
  }, [params.id]);

  const temizArama = arama.trim().toLocaleLowerCase('tr');
  const filtreli = EGZERSIZLER.filter((e) => {
    const katUygun = seciliKat === 'Tümü' || e.kategori === seciliKat;
    if (!katUygun) return false;
    if (!temizArama) return true;
    return (
      e.ad.toLocaleLowerCase('tr').includes(temizArama) ||
      e.bolge.toLocaleLowerCase('tr').includes(temizArama) ||
      e.neIseYarar.toLocaleLowerCase('tr').includes(temizArama)
    );
  });

  return (
    <View style={{ flex: 1 }}>
    <ScrollView contentContainerStyle={styles.kap}>
      <View style={styles.ustBanner}>
        <KartSusu />
        <Text style={styles.bannerRozet}>FİZYOTERAPİ REHBERİ • {EGZERSIZLER.length} EGZERSİZ</Text>
        <Text style={styles.baslik}>Videolu Egzersiz Rehberi</Text>
        <Text style={styles.altBaslik}>
          Her hareket için 15 saniyelik gerçek uygulama videosunu izleyin, ne işe yaradığını ve doğru yapılış adımlarını inceleyin.
        </Text>
      </View>

      <View style={styles.aramaKutu}>
        <TextInput
          value={arama}
          onChangeText={setArama}
          placeholder="Egzersiz veya bölge ara (örn. diz, bel, esnetme)..."
          placeholderTextColor="#5F8F88"
          style={styles.aramaInput}
        />
        {arama.length > 0 && (
          <Pressable onPress={() => setArama('')} style={styles.temizleBtn}>
            <Text style={styles.temizleYazi}>✕</Text>
          </Pressable>
        )}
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

      {filtreli.length === 0 && (
        <View style={styles.bosKutu}>
          <Text style={styles.bosYazi}>Aramanızla eşleşen egzersiz bulunamadı.</Text>
        </View>
      )}

      {filtreli.map((e) => {
        const acik = acikId === e.id;
        return (
          <View key={e.id} style={[styles.kart, acik && styles.kartAcik]}>
            <Pressable onPress={() => setAcikId(acik ? '' : e.id)} style={styles.kartBaslikSatir}>
              <View style={{ flex: 1 }}>
                <View style={styles.rozetSatir}>
                  <Text style={styles.bolgeRozet}>{e.bolge}</Text>
                  <Text style={styles.tekrarRozet}>{e.tekrar}</Text>
                  <Text style={styles.sureEtiket}>~15 sn Video</Text>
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

                {bugunListe.includes(e.id) ? (
                  <Pressable onPress={() => egzersizGeriAl(e.id)} style={styles.tamamBtnYapildi}>
                    <Text style={styles.tamamBtnYapildiYazi}>✓ Bugün tamamlandı (geri al)</Text>
                  </Pressable>
                ) : (
                  <Pressable
                    onPress={() => {
                      egzersizTamamla(e.id);
                      setKutlama((k) => k + 1);
                    }}
                    style={styles.tamamBtn}>
                    <Text style={styles.tamamBtnYazi}>✓ Tamamladım</Text>
                  </Pressable>
                )}

                <EgzersizAraclari varsayilanSaniye={30} />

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
    {kutlama > 0 && <Konfeti key={kutlama} bitince={() => setKutlama(0)} />}
    </View>
  );
}

const styles = StyleSheet.create({
  kap: {
    padding: 18,
    paddingTop: Platform.OS === 'web' ? 136 : 20,
    gap: 14,
    backgroundColor: 'transparent', // hareketli arka plan görünsün
    flexGrow: 1,
    maxWidth: 780,
    width: '100%',
    alignSelf: 'center',
  },
  ustBanner: {
    ...GRADYAN_KAHRAMAN,
    borderRadius: 18,
    padding: 20,
    gap: 6,
  },
  bannerRozet: { fontSize: 11, fontWeight: '700', color: '#99F6E4', letterSpacing: 1 },
  baslik: { fontSize: 24, fontWeight: '800', color: '#FFFFFF' },
  altBaslik: { fontSize: 13, color: '#CCFBF1', lineHeight: 19 },
  aramaKutu: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(4, 34, 31, 0.72)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(94, 234, 212, 0.22)',
    paddingHorizontal: 12,
  },
  aramaInput: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 14,
    color: '#E6FFFB',
  },
  temizleBtn: {
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  temizleYazi: {
    fontSize: 14,
    fontWeight: '700',
    color: '#9CCFC7',
  },
  bosKutu: {
    backgroundColor: 'rgba(4, 34, 31, 0.72)',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(94, 234, 212, 0.22)',
  },
  bosYazi: {
    fontSize: 14,
    color: '#9CCFC7',
    fontWeight: '600',
  },
  filtreSatir: { gap: 8, paddingVertical: 2 },
  filtreBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(4, 34, 31, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(94, 234, 212, 0.22)',
  },
  filtreBtnAktif: { backgroundColor: '#0F766E', borderColor: '#0F766E' },
  filtreYazi: { fontSize: 13, fontWeight: '600', color: '#D7F5EF' },
  filtreYaziAktif: { color: '#FFFFFF' },
  kart: {
    ...CAM_KART,
    borderRadius: 16,
    padding: 16,
  },
  kartAcik: { borderColor: '#14B8A6', borderWidth: 1.5 },
  kartBaslikSatir: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rozetSatir: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 6 },
  bolgeRozet: {
    fontSize: 11,
    fontWeight: '700',
    color: '#5EEAD4',
    backgroundColor: 'rgba(94, 234, 212, 0.16)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    overflow: 'hidden',
  },
  tekrarRozet: {
    fontSize: 11,
    fontWeight: '600',
    color: '#9CCFC7',
    backgroundColor: 'rgba(94, 234, 212, 0.07)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    overflow: 'hidden',
  },
  sureEtiket: {
    fontSize: 11,
    fontWeight: '600',
    color: '#7DD3FC',
    backgroundColor: 'rgba(56, 189, 248, 0.14)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    overflow: 'hidden',
  },
  kartBaslik: { fontSize: 17, fontWeight: '700', color: '#E6FFFB' },
  okKutu: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(94, 234, 212, 0.07)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ok: { fontSize: 12, color: '#5EEAD4' },
  detay: { marginTop: 14, gap: 12 },
  tamamBtn: {
    backgroundColor: '#0F766E',
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
  },
  tamamBtnYazi: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  tamamBtnYapildi: {
    backgroundColor: 'rgba(94, 234, 212, 0.07)',
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#5EEAD4',
  },
  tamamBtnYapildiYazi: { color: '#5EEAD4', fontSize: 15, fontWeight: '800' },
  animKutu: {
    backgroundColor: '#0F172A',
    borderRadius: 16,
    padding: 14,
    gap: 10,
  },
  sahneUst: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tekrarUst: { color: '#9CCFC7', fontSize: 10, fontWeight: '700', letterSpacing: 0.8 },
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
    backgroundColor: 'rgba(94, 234, 212, 0.07)',
    borderLeftWidth: 4,
    borderLeftColor: '#14B8A6',
    padding: 12,
    borderRadius: 8,
    gap: 4,
  },
  faydaBaslik: { fontSize: 13, fontWeight: '700', color: '#5EEAD4' },
  faydaMetin: { fontSize: 14, color: '#E6FFFB', lineHeight: 20 },
  bolumBaslik: { fontSize: 15, fontWeight: '700', color: '#E6FFFB' },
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
  adimMetin: { flex: 1, fontSize: 14, color: '#D7F5EF', lineHeight: 20 },
  uyariKutu: {
    backgroundColor: 'rgba(251, 191, 36, 0.1)',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(251, 191, 36, 0.4)',
  },
  uyari: { fontSize: 12, color: '#FCD34D', textAlign: 'center', lineHeight: 18 },
});