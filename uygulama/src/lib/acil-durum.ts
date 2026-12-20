// Sorunun içinde acil belirti (göğüs ağrısı, bayılma vb.) var mı?
// Yapay zekâ cevap vermeden ÖNCE, telefonda hemen kontrol edilir.
// Bu bir tanı değildir; sadece güvenlik için kullanıcıyı 112'ye yönlendirir.

const ACIL_IFADELER = [
  'göğsüm', 'göğüs ağrı', 'göğsümde', 'göğüste',
  'nefes alamıyorum', 'nefes darlığı', 'nefesim daralıyor', 'nefesim kesiliyor',
  'bayıl', 'bayılacak', 'bilincimi', 'kendimi kaybed',
  'kalbim', 'kalp çarpıntı', 'çarpıntı',
  'felç', 'konuşamıyorum', 'yüzüm kaydı', 'kolum uyuştu aniden',
  'kusuyorum ve başım', 'şiddetli baş ağrısı',
];

function sadelestir(metin: string) {
  return metin.toLocaleLowerCase('tr').replace(/\s+/g, ' ');
}

export function acilDurumMu(metin: string): boolean {
  const temiz = sadelestir(metin);
  return ACIL_IFADELER.some((ifade) => temiz.includes(ifade));
}
