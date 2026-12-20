import AsyncStorage from '@react-native-async-storage/async-storage';
import { ReactNode, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';

const bugun = () => new Date().toDateString();
const ikiHane = (n: number) => String(n).padStart(2, '0');
const saatYaz = (dakika: number) => {
  const d = ((dakika % 1440) + 1440) % 1440;
  return `${ikiHane(Math.floor(d / 60))}:${ikiHane(d % 60)}`;
};

function SuTakip() {
  const [hedef, setHedef] = useState(8);
  const [icilen, setIcilen] = useState(0);
  const [hazir, setHazir] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem('su-takip')
      .then((kayit) => {
        if (!kayit) return;
        const veri = JSON.parse(kayit);
        setHedef(veri.hedef);
        if (veri.tarih === bugun()) setIcilen(veri.icilen);
      })
      .catch(() => {})
      .finally(() => setHazir(true));
  }, []);

  useEffect(() => {
    if (!hazir) return;
    AsyncStorage.setItem('su-takip', JSON.stringify({ tarih: bugun(), hedef, icilen })).catch(() => {});
  }, [hazir, hedef, icilen]);

  // Bardaklar 09:00 - 21:00 arasına eşit dağıtılır
  const program = Array.from({ length: hedef }, (_, i) => saatYaz(540 + Math.round((i * 720) / (hedef - 1))));

  return (
    <View style={s.kart}>
      <Text style={s.baslik}>💧 Su Takibi</Text>
      <Text style={s.suSayi}>{icilen} / {hedef} bardak</Text>
      <Text style={s.soluk}>{icilen * 250} ml / {hedef * 250} ml</Text>
      <View style={s.cubuk}>
        <View style={[s.dolu, { width: `${Math.min(100, (icilen / hedef) * 100)}%` }]} />
      </View>
      <View style={s.satir}>
        <Pressable style={s.ikincil} onPress={() => setIcilen(Math.max(0, icilen - 1))}>
          <Text style={s.metin}>− Geri al</Text>
        </Pressable>
        <Pressable style={s.buton} onPress={() => setIcilen(Math.min(hedef, icilen + 1))}>
          <Text style={s.butonYazi}>+ 1 bardak</Text>
        </Pressable>
      </View>
      <View style={s.satir}>
        <Text style={s.soluk}>Günlük hedef</Text>
        <Pressable onPress={() => { setHedef(Math.max(4, hedef - 1)); setIcilen(Math.min(icilen, Math.max(4, hedef - 1))); }}>
          <Text style={s.ayar}>−</Text>
        </Pressable>
        <Text style={s.metin}>{hedef}</Text>
        <Pressable onPress={() => setHedef(Math.min(14, hedef + 1))}>
          <Text style={s.ayar}>+</Text>
        </Pressable>
      </View>
      <Text style={s.altBaslik}>Bugünkü program</Text>
      {program.map((saat, i) => (
        <Text key={i} style={i < icilen ? s.soluk : s.metin}>
          {i < icilen ? '✅' : '⬜'} {saat} · 1 bardak
        </Text>
      ))}
    </View>
  );
}

function Uyku() {
  const [saat, setSaat] = useState('07:00');
  const eslesme = saat.trim().match(/^([01]?\d|2[0-3]):([0-5]\d)$/);
  const uyanis = eslesme ? Number(eslesme[1]) * 60 + Number(eslesme[2]) : null;

  return (
    <View style={s.kart}>
      <Text style={s.baslik}>😴 Uyku Hesaplayıcı</Text>
      <Text style={s.soluk}>Kaçta uyanmak istiyorsun?</Text>
      <TextInput style={s.girdi} value={saat} onChangeText={setSaat} maxLength={5} />
      {uyanis === null ? (
        <Text style={s.soluk}>Saati şöyle yaz: 06:30</Text>
      ) : (
        <>
          <Text style={s.altBaslik}>Şu saatte yatağa gir:</Text>
          {[6, 5].map((dongu) => (
            <View key={dongu} style={s.secenek}>
              <Text style={s.uykuSayi}>{saatYaz(uyanis - dongu * 90 - 15)}</Text>
              <Text style={s.soluk}>{dongu * 1.5} saat uyku · {dongu} döngü</Text>
            </View>
          ))}
        </>
      )}
      <Text style={s.altBaslik}>Uyku düzeni önerileri</Text>
      <Text style={s.metin}>• Her gün aynı saatte yat ve kalk</Text>
      <Text style={s.metin}>• Yatmadan 1 saat önce ekranı bırak</Text>
      <Text style={s.metin}>• Öğleden sonra kafeini azalt</Text>
      <Text style={s.metin}>• Odan karanlık, sessiz ve serin olsun</Text>
      <Text style={s.not}>Süreler yaklaşıktır; yetişkinlere genelde en az 7 saat uyku önerilir.</Text>
    </View>
  );
}

// Orta sayfaya dokunmaz; kartları iki yandaki boşluğa koyar
export default function SuUyku({ children }: { children: ReactNode }) {
  const genis = useWindowDimensions().width >= 1340;
  const [acik, setAcik] = useState(false); // dar ekranda kartlar açık mı

  return (
    <View style={s.sayfa}>
      {children}
      {genis ? (
        <>
          <ScrollView style={[s.yan, s.sol]}><SuTakip /></ScrollView>
          <ScrollView style={[s.yan, s.sag]}><Uyku /></ScrollView>
        </>
      ) : (
        <>
          {acik && (
            <ScrollView style={s.ortu} contentContainerStyle={s.ortuIc}>
              <SuTakip />
              <Uyku />
            </ScrollView>
          )}
          <Pressable style={s.yuzenButon} onPress={() => setAcik(!acik)}>
            <Text style={s.butonYazi}>{acik ? '✕ Kapat' : '💧 Su · 😴 Uyku'}</Text>
          </Pressable>
        </>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  sayfa: { flex: 1 },
  yan: { position: 'absolute', top: 100, bottom: 12, width: 250 },
  sol: { left: 16 },
  sag: { right: 16 },
  ortu: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(94, 234, 212, 0.07)' },
  ortuIc: { padding: 16, paddingTop: 136, paddingBottom: 80, gap: 16 },
  yuzenButon: { position: 'absolute', right: 16, bottom: 16, backgroundColor: '#0F766E', padding: 12, borderRadius: 24 },
  kart: { backgroundColor: 'rgba(4, 34, 31, 0.72)', borderRadius: 18, padding: 16, gap: 8, borderWidth: 1, borderColor: 'rgba(94, 234, 212, 0.22)' },
  baslik: { fontSize: 17, fontWeight: '800', color: '#E6FFFB' },
  altBaslik: { fontWeight: '700', marginTop: 8, color: '#E6FFFB' },
  metin: { color: '#D7F5EF' },
  soluk: { color: '#9CCFC7' },
  suSayi: { fontSize: 26, fontWeight: '800', color: '#5EEAD4' },
  cubuk: { height: 10, borderRadius: 5, backgroundColor: 'rgba(94, 234, 212, 0.1)', overflow: 'hidden' },
  dolu: { height: '100%', backgroundColor: '#0EA5E9' },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  buton: { flex: 1, backgroundColor: '#0F766E', padding: 10, borderRadius: 10, alignItems: 'center' },
  butonYazi: { color: '#FFFFFF', fontWeight: '700' },
  ikincil: { padding: 10, borderRadius: 10, backgroundColor: 'rgba(94, 234, 212, 0.07)' },
  ayar: { fontSize: 20, paddingHorizontal: 10, color: '#5EEAD4' },
  girdi: { borderWidth: 1, borderColor: 'rgba(94, 234, 212, 0.22)', borderRadius: 10, padding: 10, fontSize: 18, color: '#E6FFFB' },
  secenek: { backgroundColor: 'rgba(129, 140, 248, 0.14)', borderRadius: 10, padding: 10 },
  uykuSayi: { fontSize: 24, fontWeight: '800', color: '#A5B4FC' },
  not: { color: '#6FA8A0', fontSize: 12 },
});
