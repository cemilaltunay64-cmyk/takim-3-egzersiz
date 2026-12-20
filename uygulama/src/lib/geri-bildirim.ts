// Kullanıcının yapay zekâ cevaplarına verdiği 👍/👎 puanlarını ve cevap sürelerini saklar.
// Bu veriler AI ölçümü için kullanılır (hangi cevaplar beğenildi, ortalama süre kaç saniye).
// Veri yalnızca bu cihazda tutulur, sunucuya gönderilmez.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

const ANAHTAR = 'fizyoasistan-ai-geri-bildirim-v1';

export type GeriBildirim = {
  tarih: string;
  soru: string;
  puan: 1 | -1;
  sureSn: number;
};

let liste: GeriBildirim[] = [];
let yuklendi: Promise<void> | null = null;
const dinleyiciler = new Set<() => void>();

function yukle() {
  if (yuklendi) return yuklendi;
  yuklendi = AsyncStorage.getItem(ANAHTAR)
    .then((ham) => {
      if (ham) liste = [...(JSON.parse(ham) as GeriBildirim[]), ...liste];
    })
    .catch(() => {})
    .then(() => dinleyiciler.forEach((f) => f()));
  return yuklendi;
}

export function geriBildirimKaydet(k: GeriBildirim) {
  liste = [...liste, k];
  dinleyiciler.forEach((f) => f());
  yukle()
    .then(() => AsyncStorage.setItem(ANAHTAR, JSON.stringify(liste)))
    .catch(() => {});
}

export function useAiKalite() {
  const [, yenile] = useState(0);
  useEffect(() => {
    const f = () => yenile((x) => x + 1);
    dinleyiciler.add(f);
    yukle();
    return () => {
      dinleyiciler.delete(f);
    };
  }, []);
  const begeni = liste.filter((k) => k.puan === 1).length;
  const begenmeme = liste.filter((k) => k.puan === -1).length;
  const ortSure = liste.length ? liste.reduce((t, k) => t + k.sureSn, 0) / liste.length : 0;
  const memnuniyet = liste.length ? Math.round((begeni / liste.length) * 100) : 0;
  return { toplam: liste.length, begeni, begenmeme, ortSure, memnuniyet };
}
