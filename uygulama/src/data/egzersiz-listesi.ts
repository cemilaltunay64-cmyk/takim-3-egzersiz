// Rehberdeki egzersizlerin kısa listesi (video olmadan).
// Ana sayfa, vücut haritası ve sohbet buradan okur; id'ler rehber.tsx ile aynıdır.

export type Bolge = 'Boyun' | 'Omuz' | 'Bel' | 'Kalça' | 'Diz' | 'Ayak';

export type KisaEgzersiz = {
  id: string;
  ad: string;
  bolge: Bolge;
  tekrar: string;
  // Sohbet cevabında bu egzersizi tanımak için aranacak kelimeler (küçük harf)
  anahtarlar: string[];
};

export const KISA_EGZERSIZLER: KisaEgzersiz[] = [
  { id: '1', ad: 'Oturarak Arka Bacak ve Diz Esnetme', bolge: 'Diz', tekrar: '3 set × 10 tekrar', anahtarlar: ['arka bacak ve diz esnetme', 'arka bacak esnetme'] },
  { id: '2', ad: 'Omuz Çemberi', bolge: 'Omuz', tekrar: '2 set × 10 tekrar', anahtarlar: ['omuz çemberi'] },
  { id: '3', ad: 'Boyun Yan Esnetme', bolge: 'Boyun', tekrar: 'Her yön × 5 tekrar', anahtarlar: ['boyun yan esnetme'] },
  { id: '4', ad: 'Köprü Egzersizi (Bridge)', bolge: 'Bel', tekrar: '3 set × 10 tekrar', anahtarlar: ['köprü', 'bridge'] },
  { id: '5', ad: 'Kedi-Deve Esnetmesi', bolge: 'Bel', tekrar: '2 set × 8 tekrar', anahtarlar: ['kedi-deve', 'kedi deve'] },
  { id: '6', ad: 'Kolları Yukarı Kaldırma', bolge: 'Omuz', tekrar: '3 set × 10 tekrar', anahtarlar: ['kolları yukarı kaldırma'] },
  { id: '7', ad: 'Ayak Bileği Pompası', bolge: 'Ayak', tekrar: '3 set × 15 tekrar', anahtarlar: ['ayak bileği pompası'] },
  { id: '8', ad: 'Topuk Yükseltme (Calf Raise)', bolge: 'Ayak', tekrar: '3 set × 12 tekrar', anahtarlar: ['topuk yükseltme', 'calf raise'] },
  { id: '9', ad: 'Çene Geri Çekme (Chin Tuck)', bolge: 'Boyun', tekrar: '2 set × 10 tekrar', anahtarlar: ['çene geri çekme', 'chin tuck'] },
  { id: '10', ad: 'Omuz Sarkaç (Pendulum) Egzersizi', bolge: 'Omuz', tekrar: '2 set × 45 saniye', anahtarlar: ['omuz sarkaç', 'sarkaç', 'pendulum'] },
  { id: '11', ad: 'Kürek Kemiği Sıkıştırma', bolge: 'Omuz', tekrar: '3 set × 12 tekrar', anahtarlar: ['kürek kemiği sıkıştırma', 'kürek kemiği'] },
  { id: '12', ad: 'Duvar Kaydırma (Wall Slides)', bolge: 'Omuz', tekrar: '2 set × 10 tekrar', anahtarlar: ['duvar kaydırma', 'wall slide'] },
  { id: '13', ad: 'Kuş-Köpek (Bird-Dog) Stabilizasyonu', bolge: 'Bel', tekrar: 'Her taraf × 8 tekrar', anahtarlar: ['kuş-köpek', 'kuş köpek', 'bird-dog', 'bird dog'] },
  { id: '14', ad: 'Pelvik Tilt (Bel Bastırma)', bolge: 'Bel', tekrar: '2 set × 12 tekrar', anahtarlar: ['pelvik tilt', 'bel bastırma'] },
  { id: '15', ad: 'İstiridye (Clamshell) Egzersizi', bolge: 'Kalça', tekrar: '2 set × 15 tekrar', anahtarlar: ['istiridye', 'clamshell'] },
  { id: '16', ad: 'Piriformis (4 Şekli) Esnetme', bolge: 'Kalça', tekrar: 'Her taraf × 30 saniye', anahtarlar: ['piriformis', '4 şekli'] },
  { id: '17', ad: 'Kalça Önü (Fleksör) Esnetme', bolge: 'Kalça', tekrar: 'Her taraf × 30 saniye', anahtarlar: ['kalça önü', 'fleksör'] },
  { id: '18', ad: 'Düz Bacak Kaldırma', bolge: 'Diz', tekrar: '2 set × 10 tekrar', anahtarlar: ['düz bacak kaldırma'] },
  { id: '19', ad: 'İzometrik Diz Sıkıştırma (Quad Set)', bolge: 'Diz', tekrar: '3 set × 10 tekrar', anahtarlar: ['izometrik diz', 'diz sıkıştırma', 'quad set'] },
];

export function egzersizBul(id: string) {
  return KISA_EGZERSIZLER.find((e) => e.id === id);
}

export function bolgeEgzersizleri(bolge: Bolge) {
  return KISA_EGZERSIZLER.filter((e) => e.bolge === bolge);
}

// Yapay zekâ cevabında adı geçen egzersizleri bulur (en fazla 3 tane)
export function metindekiEgzersizler(metin: string): KisaEgzersiz[] {
  const kucuk = metin.toLocaleLowerCase('tr-TR');
  return KISA_EGZERSIZLER.filter((e) => e.anahtarlar.some((k) => kucuk.includes(k))).slice(0, 3);
}
