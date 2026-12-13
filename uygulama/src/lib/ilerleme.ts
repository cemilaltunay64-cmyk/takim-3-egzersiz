import { useEffect, useState } from 'react';

// Kullanıcının tamamladığı egzersizleri gün gün saklar.
// Web'de tarayıcının localStorage'ına yazar; yoksa (telefon) uygulama açıkken bellekte tutar.

export const GUNLUK_HEDEF = 3;
const ANAHTAR = 'fizyoasistan-ilerleme-v1';

type Kayit = Record<string, string[]>; // '2026-12-13' -> ['3', '9']

let kayit: Kayit = {};
let yuklendi = false;
const dinleyiciler = new Set<() => void>();

function depo(): Storage | null {
  try {
    return typeof window !== 'undefined' && window.localStorage ? window.localStorage : null;
  } catch {
    return null;
  }
}

function yukle() {
  if (yuklendi) return;
  yuklendi = true;
  try {
    const ham = depo()?.getItem(ANAHTAR);
    if (ham) kayit = JSON.parse(ham) ?? {};
  } catch {
    kayit = {};
  }
}

function kaydet() {
  try {
    depo()?.setItem(ANAHTAR, JSON.stringify(kayit));
  } catch {}
  dinleyiciler.forEach((f) => f());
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
