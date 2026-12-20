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
  'Boyun ve Ense',
  'Omuz ve Üst Ekstremite',
  'Bel ve Sırt (Lomber)',
  'Diz Eklem Çevresi',
  'Ayak Bileği ve Topuk',
];

const SURELER = [
  { id: 'Akut (2 haftadan az)', etiket: 'Akut (< 2 Hafta)' },
  { id: 'Subakut (2-6 hafta)', etiket: 'Subakut (2-6 Hafta)' },
  { id: 'Kronik (6 haftadan uzun)', etiket: 'Kronik (> 6 Hafta)' },
];

const KARAKTERLER = [
  'Künt / Kas gerginliği hissi',
  'Hareketle artan mekanik ağrı',
  'Batıcı veya keskin ağrı',
  'Yanıcı / yayılan ağrı',
];

const KIRMIZI_BAYRAKLAR = [
  'Kollarda veya bacaklarda uyuşma, karıncalanma ya da güç kaybı',
  'Yakın zamanda düşme, darbe veya spor yaralanması (travma)',
  'Gece uykudan uyandıran ve dinlenmeyle geçmeyen ağrı',
  'Eklemde belirgin şişlik, kızarıklık veya ateş',
];

type RiskSeviyesi = 'DUSUK' | 'ORTA' | 'YUKSEK';

export default function KlinikDegerlendirme() {
  const router = useRouter();
  // Başlangıçta hiçbir şey seçili değil: kullanıcı kendisi seçmeli
  const [bolge, setBolge] = useState<string | null>(null);
  const [sure, setSure] = useState<string | null>(null);
  const [karakter, setKarakter] = useState<string | null>(null);
  const [siddet, setSiddet] = useState<number | null>(null);
  const [seciliBayraklar, setSeciliBayraklar] = useState<string[]>([]);

  const [yukleniyor, setYukleniyor] = useState<boolean>(false);
  const [rapor, setRapor] = useState<string>('');
  const [hata, setHata] = useState<string>('');
  const [kopyalandi, setKopyalandi] = useState<boolean>(false);

  const bayrakToggle = (madde: string) => {
    setSeciliBayraklar((prev) =>
      prev.includes(madde) ? prev.filter((item) => item !== madde) : [...prev, madde]
    );
  };

  const riskHesapla = (): {
    seviye: RiskSeviyesi;
    baslik: string;
    aciklama: string;
    renk: string;
    arkaPlan: string;
    cerceve: string;
  } => {
    if (seciliBayraklar.length > 0 || (siddet ?? 0) >= 8) {
      return {
        seviye: 'YUKSEK',
        baslik: 'Yüksek Öncelik — Önce Hekim Değerlendirmesi Önerilir',
        aciklama:
          'Seçtiğiniz belirtiler arasında kırmızı bayrak bulgusu veya yüksek ağrı şiddeti bulunuyor. Ev egzersizlerine başlamadan önce bir Fizik Tedavi (FTR) veya Ortopedi uzmanına görünmeniz güvenliğiniz açısından önemlidir.',
        renk: '#BE123C',
        arkaPlan: '#FFF1F2',
        cerceve: '#FECDD3',
      };
    }
    if ((siddet ?? 0) >= 5 || (sure ?? '').includes('Kronik')) {
      return {
        seviye: 'ORTA',
        baslik: 'Orta Düzey — Kontrollü Egzersiz ve Takip',
        aciklama:
          'Şikayetiniz orta şiddette veya uzun sürelidir. Ağrı sınırını aşmayan düşük tempolu mobilite egzersizleri tercih edilmeli, şikayet 1-2 hafta içinde azalmazsa uzman görüşü alınmalıdır.',
        renk: '#B45309',
        arkaPlan: '#FFFBEB',
        cerceve: '#FDE68A',
      };
    }
    return {
      seviye: 'DUSUK',
      baslik: 'Düşük Risk — Ev Egzersiz Programına Uygun',
      aciklama:
        'Kırmızı bayrak belirtisi saptanmadı. Uygulamadaki rehber videolar ve kişisel plan sihirbazı ile kademeli esneme ve güçlendirme çalışmalarına başlayabilirsiniz.',
      renk: '#0F766E',
      arkaPlan: '#F0FDFA',
      cerceve: '#99F6E4',
    };
  };

  // Sonuç sadece 4 soru da yanıtlanınca hesaplanır
  const hazir = !!bolge && !!sure && !!karakter && siddet !== null;
  const risk = hazir ? riskHesapla() : null;

  const raporOlustur = async () => {
    if (!hazir || !risk) return;
    setYukleniyor(true);
    setHata('');
    setRapor('');

    const tarih = new Date().toLocaleDateString('tr-TR');
    const prompt = `Bir hastanın Fizik Tedavi / Ortopedi randevusuna giderken doktora gösterebileceği düzenli, kısa ve profesyonel bir "Klinik Ön Değerlendirme Özeti" hazırla. Teşhis koyma, sadece verileri klinik dille düzenle.

Hasta Bildirim Verileri (${tarih}):
- Şikayet Bölgesi: ${bolge}
- Şikayet Süresi: ${sure}
- Ağrı Karakteri: ${karakter}
- Ağrı Şiddeti (VAS): ${siddet}/10
- Kırmızı Bayrak Bulguları: ${seciliBayraklar.length > 0 ? seciliBayraklar.join('; ') : 'Bildirilmedi'}
- Sistem Triyaj Kararı: ${risk.baslik}

Lütfen çıktıyı şu 4 net başlık altında, sade ve profesyonel Türkçe ile yaz:
1. Şikayet Özeti (Doktor için 2-3 cümlelik özet)
2. Dikkat Edilmesi Gereken Güvenlik Notları
3. Randevuda Hekime Sorulabilecek 3 Faydalı Soru
4. Sonraki Adım Önerisi`;

    try {
      const res = await fetch('/api/sor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ soru: prompt }),
      });
      const data = await res.json();
      if (res.ok && data?.yanit) {
        setRapor(data.yanit);
      } else {
        setHata(data?.hata || 'Rapor oluşturulurken bir hata oluştu.');
      }
    } catch {
      setHata('Sunucuya bağlanılamadı. Lütfen tekrar deneyin.');
    } finally {
      setYukleniyor(false);
    }
  };

  const kopyala = async () => {
    if (!rapor) return;
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(rapor);
        setKopyalandi(true);
        setTimeout(() => setKopyalandi(false), 2000);
      }
    } catch {}
  };

  const yazdir = () => {
    if (typeof window !== 'undefined' && window.print) {
      window.print();
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.kart}>
        <View style={styles.ustBant}>
          <Text style={styles.rozet}>KLİNİK ÖN DEĞERLENDİRME & TRİYAJ</Text>
          <Text style={styles.tarihYazi}>
            {new Date().toLocaleDateString('tr-TR')}
          </Text>
        </View>
        <Text style={styles.baslik}>Güvenlik Taraması ve Doktor Ön Raporu</Text>
        <Text style={styles.altBaslik}>
          Egzersize başlamadan önce risk durumunuzu analiz edin ve hekim randevunuz için düzenli
          bir şikayet özeti oluşturun.
        </Text>

        <View style={styles.bolum}>
          <Text style={styles.etiket}>1. Şikayet Bölgesi</Text>
          <View style={styles.chipGrup}>
            {BOLGELER.map((item) => {
              const aktif = bolge === item;
              return (
                <TouchableOpacity
                  key={item}
                  style={[styles.chip, aktif && styles.chipAktif]}
                  onPress={() => setBolge(item)}
                >
                  <Text style={[styles.chipYazi, aktif && styles.chipYaziAktif]}>
                    {item}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.bolum}>
          <Text style={styles.etiket}>2. Şikayet Süresi</Text>
          <View style={styles.chipGrup}>
            {SURELER.map((item) => {
              const aktif = sure === item.id;
              return (
                <TouchableOpacity
                  key={item.id}
                  style={[styles.chip, aktif && styles.chipAktif]}
                  onPress={() => setSure(item.id)}
                >
                  <Text style={[styles.chipYazi, aktif && styles.chipYaziAktif]}>
                    {item.etiket}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.bolum}>
          <Text style={styles.etiket}>3. Ağrı Karakteri</Text>
          <View style={styles.chipGrup}>
            {KARAKTERLER.map((item) => {
              const aktif = karakter === item;
              return (
                <TouchableOpacity
                  key={item}
                  style={[styles.chip, aktif && styles.chipAktif]}
                  onPress={() => setKarakter(item)}
                >
                  <Text style={[styles.chipYazi, aktif && styles.chipYaziAktif]}>
                    {item}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.bolum}>
          <Text style={styles.etiket}>4. Ağrı Şiddeti (VAS Skoru: {siddet === null ? '-' : siddet}/10)</Text>
          <View style={styles.puanSatir}>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((p) => {
              const aktif = siddet === p;
              return (
                <TouchableOpacity
                  key={p}
                  style={[styles.puanButon, aktif && styles.puanButonAktif]}
                  onPress={() => setSiddet(p)}
                >
                  <Text style={[styles.puanYazi, aktif && styles.puanYaziAktif]}>
                    {p}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.bolum}>
          <Text style={styles.etiket}>
            5. Kırmızı Bayrak (Kritik Belirti) Taraması — Varsa işaretleyin
          </Text>
          <View style={styles.bayrakListe}>
            {KIRMIZI_BAYRAKLAR.map((madde) => {
              const secili = seciliBayraklar.includes(madde);
              return (
                <TouchableOpacity
                  key={madde}
                  style={[styles.bayrakKart, secili && styles.bayrakKartSecili]}
                  onPress={() => bayrakToggle(madde)}
                >
                  <View style={[styles.kutu, secili && styles.kutuSecili]}>
                    {secili && <Text style={styles.kutuTik}>✓</Text>}
                  </View>
                  <Text style={[styles.bayrakYazi, secili && styles.bayrakYaziSecili]}>
                    {madde}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {risk ? (
          <View
            style={[
              styles.riskKart,
              { backgroundColor: risk.arkaPlan, borderColor: risk.cerceve },
            ]}
          >
            <Text style={[styles.riskBaslik, { color: risk.renk }]}>{risk.baslik}</Text>
            <Text style={styles.riskAciklama}>{risk.aciklama}</Text>
          </View>
        ) : (
          <View style={[styles.riskKart, { backgroundColor: 'rgba(94, 234, 212, 0.07)', borderColor: 'rgba(94, 234, 212, 0.22)' }]}>
            <Text style={styles.riskAciklama}>
              Risk sonucunu görmek için ilk 4 sorunun hepsini yanıtlayın.
            </Text>
          </View>
        )}

        <TouchableOpacity
          style={[styles.anaButon, (yukleniyor || !hazir) && styles.butonPasif]}
          disabled={yukleniyor || !hazir}
          onPress={raporOlustur}
        >
          <Text style={styles.anaButonYazi}>
            {yukleniyor
              ? 'Klinik Ön Rapor Hazırlanıyor...'
              : 'Doktor İçin Klinik Ön Rapor Oluştur'}
          </Text>
        </TouchableOpacity>

        {yukleniyor && (
          <View style={styles.yukleniyorKutu}>
            <ActivityIndicator size="large" color="#FB7185" />
            <Text style={styles.yukleniyorYazi}>
              Verileriniz klinik rapor formatına dönüştürülüyor...
            </Text>
          </View>
        )}

        {!!hata && (
          <View style={styles.hataKutu}>
            <Text style={styles.hataYazi}>{hata}</Text>
          </View>
        )}

        {!!rapor && (
          <View style={styles.raporKutu}>
            <View style={styles.raporUst}>
              <Text style={styles.raporBaslik}>FizyoAsistan Klinik Ön Raporu</Text>
              <View style={styles.raporAksiyonlar}>
                <TouchableOpacity style={styles.kucukButon} onPress={kopyala}>
                  <Text style={styles.kucukButonYazi}>
                    {kopyalandi ? 'Kopyalandı' : 'Kopyala'}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.kucukButonKoyu} onPress={yazdir}>
                  <Text style={styles.kucukButonKoyuYazi}>Yazdır / PDF</Text>
                </TouchableOpacity>
              </View>
            </View>
            <AiMetin metin={rapor} style={styles.raporMetin} />

            {risk && risk.seviye !== 'YUKSEK' && (
              <TouchableOpacity
                style={styles.yonlendirmeButon}
                onPress={() => router.push('/plan')}
              >
                <Text style={styles.yonlendirmeYazi}>
                  Kişisel 7 Günlük Egzersiz Planı Oluştur →
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        <View style={styles.yasalBant}>
          <Text style={styles.yasalYazi}>
            Yasal Bilgilendirme: Bu modül tıbbi tanı koymaz. Amaç, kullanıcı güvenliğini artırmak
            ve hekim muayenesi öncesinde şikayetlerin düzenli aktarılmasını sağlamaktır.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: 'transparent', // hareketli arka plan görünsün
    paddingTop: 136,
    paddingBottom: 48,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  kart: {
    ...CAM_KART,
    width: '100%',
    maxWidth: 840,
    borderRadius: 20,
    padding: 28,
    shadowColor: '#881337',
    shadowOpacity: 0.07,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    gap: 20,
  },
  ustBant: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rozet: {
    backgroundColor: 'rgba(251, 113, 133, 0.16)',
    color: '#FB7185',
    fontSize: 11,
    fontWeight: '800',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 6,
    letterSpacing: 0.6,
  },
  tarihYazi: {
    fontSize: 12,
    fontWeight: '600',
    color: '#9CCFC7',
  },
  baslik: {
    fontSize: 24,
    fontWeight: '800',
    color: '#E6FFFB',
    letterSpacing: -0.4,
    marginTop: -10,
  },
  altBaslik: {
    fontSize: 14,
    color: '#9CCFC7',
    lineHeight: 21,
    marginTop: -12,
  },
  bolum: {
    gap: 10,
  },
  etiket: {
    fontSize: 14,
    fontWeight: '700',
    color: '#E6FFFB',
  },
  chipGrup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: 'rgba(94, 234, 212, 0.07)',
    borderWidth: 1.5,
    borderColor: 'rgba(94, 234, 212, 0.22)',
  },
  chipAktif: {
    backgroundColor: '#BE123C',
    borderColor: '#BE123C',
  },
  chipYazi: {
    fontSize: 13,
    fontWeight: '600',
    color: '#D7F5EF',
  },
  chipYaziAktif: {
    color: '#FFFFFF',
  },
  puanSatir: {
    flexDirection: 'row',
    gap: 4,
  },
  puanButon: {
    flex: 1,
    maxWidth: 48,
    height: 44,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: 'rgba(94, 234, 212, 0.22)',
    backgroundColor: 'rgba(94, 234, 212, 0.07)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  puanButonAktif: {
    backgroundColor: '#BE123C',
    borderColor: '#BE123C',
  },
  puanYazi: {
    fontSize: 15,
    fontWeight: '700',
    color: '#D7F5EF',
  },
  puanYaziAktif: {
    color: '#FFFFFF',
  },
  bayrakListe: {
    gap: 8,
  },
  bayrakKart: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 13,
    borderRadius: 12,
    backgroundColor: 'rgba(94, 234, 212, 0.07)',
    borderWidth: 1.5,
    borderColor: 'rgba(94, 234, 212, 0.22)',
  },
  bayrakKartSecili: {
    backgroundColor: 'rgba(251, 113, 133, 0.12)',
    borderColor: 'rgba(251, 113, 133, 0.45)',
  },
  kutu: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: 'rgba(94, 234, 212, 0.22)',
    backgroundColor: 'rgba(4, 34, 31, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  kutuSecili: {
    backgroundColor: '#BE123C',
    borderColor: '#BE123C',
  },
  kutuTik: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  bayrakYazi: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
    color: '#D7F5EF',
  },
  bayrakYaziSecili: {
    color: '#FDA4AF',
    fontWeight: '600',
  },
  riskKart: {
    padding: 18,
    borderRadius: 14,
    borderWidth: 1.5,
    gap: 6,
  },
  riskBaslik: {
    fontSize: 15,
    fontWeight: '800',
  },
  riskAciklama: {
    fontSize: 13,
    color: '#D7F5EF',
    lineHeight: 20,
  },
  anaButon: {
    backgroundColor: '#BE123C',
    paddingVertical: 15,
    paddingHorizontal: 22,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#BE123C',
    shadowOpacity: 0.25,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  butonPasif: {
    backgroundColor: '#3B5B57',
    shadowOpacity: 0,
  },
  anaButonYazi: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  yukleniyorKutu: {
    paddingVertical: 30,
    alignItems: 'center',
    gap: 10,
  },
  yukleniyorYazi: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FB7185',
  },
  hataKutu: {
    padding: 14,
    backgroundColor: 'rgba(251, 113, 133, 0.12)',
    borderRadius: 10,
  },
  hataYazi: {
    color: '#F87171',
    fontSize: 13,
  },
  raporKutu: {
    backgroundColor: 'rgba(94, 234, 212, 0.07)',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(94, 234, 212, 0.22)',
    gap: 14,
  },
  raporUst: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(94, 234, 212, 0.22)',
  },
  raporBaslik: {
    fontSize: 16,
    fontWeight: '800',
    color: '#E6FFFB',
  },
  raporAksiyonlar: {
    flexDirection: 'row',
    gap: 8,
  },
  kucukButon: {
    backgroundColor: 'rgba(4, 34, 31, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(94, 234, 212, 0.22)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  kucukButonYazi: {
    fontSize: 12,
    fontWeight: '700',
    color: '#D7F5EF',
  },
  kucukButonKoyu: {
    backgroundColor: '#0F172A',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  kucukButonKoyuYazi: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  raporMetin: {
    fontSize: 14,
    lineHeight: 23,
    color: '#E6FFFB',
  },
  yonlendirmeButon: {
    marginTop: 6,
    backgroundColor: 'rgba(129, 140, 248, 0.14)',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  yonlendirmeYazi: {
    color: '#A5B4FC',
    fontSize: 14,
    fontWeight: '700',
  },
  yasalBant: {
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(94, 234, 212, 0.18)',
  },
  yasalYazi: {
    fontSize: 12,
    color: '#9CCFC7',
    lineHeight: 18,
  },
});
