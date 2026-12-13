import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

// Kullanıcının tamamladığı egzersizleri gün gün saklar.
// Web ve telefonda AsyncStorage kullanır; uygulama kapanıp açılınca veri kaybolmaz.
// Veri yalnızca bu cihazda tutulur, sunucuya gönderilmez.

export const GUNLUK_HEDEF = 3;
const ANAHTAR = 'fizyoasistan-ilerleme-v1';

type Kayit = Record<string, string[]>; // '2026-12-13' -> ['3', '9']

let kayit: Kayit = {};
let yuklemeSozu: Promise<void> | null = null;
const dinleyiciler = new Set<() => void>();

// İlk çağrıda kayıtlı veriyi okur. Okuma bitince açık ekranlar yenilenir.
function yukle() {
  if (yuklemeSozu) return;
  yuklemeSozu = AsyncStorage.getItem(ANAHTAR)
    .then((ham) => {
      if (!ham) return;
      const eski = (JSON.parse(ham) ?? {}) as Kayit;
      // Okuma sürerken yapılmış işaretlemeleri kaybetmemek için günleri birleştir
      const birlesik: Kayit = { ...eski };
      for (const [gun, liste] of Object.entries(kayit)) {
        birlesik[gun] = Array.from(new Set([...(birlesik[gun] ?? []), ...liste]));
      }
      kayit = birlesik;
    })
    .catch(() => {})
    .then(() => {
      dinleyiciler.forEach((f) => f());
    });
}

function kaydet() {
  dinleyiciler.forEach((f) => f());
  // Okuma bitmeden yazarak eski veriyi ezmemek için önce okumanın bitmesini bekle
  (yuklemeSozu ?? Promise.resolve())
    .then(() => AsyncStorage.setItem(ANAHTAR, JSON.stringify(kayit)))
    .catch(() => {});
}

export function gunAnahtari(tarih = new Date()) {
  const y = tarih.getFullYear();
  const a = String(tarih.getMonth() + 1).padStart(2, '0');
  const g = String(tarih.getDate()).padStart(2, '0');
  return `${y}-${a}-${g}`;
}

function gunOnce(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
}

export function egzersizTamamla(id: string) {
  yukle();
  const bugun = gunAnahtari();
  const liste = kayit[bugun] ?? [];
  if (!liste.includes(id)) {
    kayit = { ...kayit, [bugun]: [...liste, id] };
    kaydet();
  }
}

export function egzersizGeriAl(id: string) {
  yukle();
  const bugun = gunAnahtari();
  kayit = { ...kayit, [bugun]: (kayit[bugun] ?? []).filter((x) => x !== id) };
  kaydet();
}

export type Rozet = { ad: string; aciklama: string; kazanildi: boolean };

export function ilerlemeHesapla() {
  yukle();
  const bugunListe = kayit[gunAnahtari()] ?? [];

  // Seri: bugünden (bugün boşsa dünden) geriye kesintisiz gün sayısı
  let seri = 0;
  let basla = bugunListe.length > 0 ? 0 : 1;
  for (let i = basla; i < 365; i++) {
    if ((kayit[gunAnahtari(gunOnce(i))] ?? []).length > 0) seri++;
    else break;
  }

  const GUNLER = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
  const hafta = Array.from({ length: 7 }, (_, i) => {
    const d = gunOnce(6 - i);
    return { gun: GUNLER[d.getDay()], sayi: (kayit[gunAnahtari(d)] ?? []).length, bugun: i === 6 };
  });

  const toplam = Object.values(kayit).reduce((t, l) => t + l.length, 0);
  const farkli = new Set(Object.values(kayit).flat()).size;
  const enIyiGun = Math.max(0, ...Object.values(kayit).map((l) => l.length));

  const rozetler: Rozet[] = [
    { ad: 'İlk adım', aciklama: 'İlk egzersizini tamamla', kazanildi: toplam >= 1 },
    { ad: 'Günlük hedef', aciklama: `Bir günde ${GUNLUK_HEDEF} egzersiz yap`, kazanildi: enIyiGun >= GUNLUK_HEDEF },
    { ad: '3 gün seri', aciklama: '3 gün üst üste egzersiz yap', kazanildi: seri >= 3 },
    { ad: 'Kaşif', aciklama: '5 farklı egzersiz dene', kazanildi: farkli >= 5 },
    { ad: '10 egzersiz', aciklama: 'Toplam 10 egzersiz tamamla', kazanildi: toplam >= 10 },
    { ad: '7 gün seri', aciklama: '7 gün üst üste egzersiz yap', kazanildi: seri >= 7 },
  ];

  return { bugunListe, bugunSayi: bugunListe.length, seri, hafta, toplam, rozetler };
}

// Ekranlar bu hook ile ilerlemeyi okur; bir egzersiz tamamlanınca hepsi güncellenir.
export function useIlerleme() {
  const [, yenile] = useState(0);
  useEffect(() => {
    const f = () => yenile((n) => n + 1);
    dinleyiciler.add(f);
    return () => {
      dinleyiciler.delete(f);
    };
  }, []);
  return ilerlemeHesapla();
}

// ---- Kontrol Özeti: son N günün özeti (fizyoterapist kontrolünde göstermek için) ----

export function kontrolOzeti(gunSayisi = 14) {
  yukle();
  const gunler = Array.from({ length: gunSayisi }, (_, i) => {
    const d = gunOnce(gunSayisi - 1 - i);
    const liste = kayit[gunAnahtari(d)] ?? [];
    return { etiket: `${d.getDate()}.${d.getMonth() + 1}`, sayi: liste.length, liste };
  });

  const aktifGun = gunler.filter((g) => g.sayi > 0).length;
  const hedefGunu = gunler.filter((g) => g.sayi >= GUNLUK_HEDEF).length;
  const toplam = gunler.reduce((t, g) => t + g.sayi, 0);

  const sayac: Record<string, number> = {};
  gunler.forEach((g) => g.liste.forEach((id) => (sayac[id] = (sayac[id] ?? 0) + 1)));
  const enCokYapilan = Object.entries(sayac)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([id, adet]) => ({ id, adet }));

  return {
    gunSayisi,
    gunler,
    aktifGun,
    hedefGunu,
    toplam,
    uyum: Math.round((aktifGun / gunSayisi) * 100), // egzersiz yapılan günlerin oranı
    enCokYapilan,
  };
}

export function useKontrolOzeti(gunSayisi = 14) {
  const [, yenile] = useState(0);
  useEffect(() => {
    const f = () => yenile((n) => n + 1);
    dinleyiciler.add(f);
    return () => {
      dinleyiciler.delete(f);
    };
  }, []);
  return kontrolOzeti(gunSayisi);
}
