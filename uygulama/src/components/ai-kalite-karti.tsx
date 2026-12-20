// Kontrol Özeti ekranında: kullanıcıların AI cevaplarını nasıl değerlendirdiği.
import { StyleSheet, Text, View } from 'react-native';

import { useAiKalite } from '@/lib/geri-bildirim';

export function AiKaliteKarti() {
  const k = useAiKalite();
  return (
    <View style={styles.kart}>
      <Text style={styles.rozet}>AI ÖLÇÜMÜ</Text>
      <Text style={styles.baslik}>Yapay zekâ cevap kalitesi</Text>
      {k.toplam === 0 ? (
        <Text style={styles.bos}>
          Henüz değerlendirme yok. Asistana Sor ekranında cevapların altındaki 👍/👎 düğmelerini
          kullanınca burada görünür.
        </Text>
      ) : (
        <View style={styles.satir}>
          <View style={styles.kutu}>
            <Text style={styles.sayi}>%{k.memnuniyet}</Text>
            <Text style={styles.yazi}>memnuniyet</Text>
          </View>
          <View style={styles.kutu}>
            <Text style={styles.sayi}>
              {k.begeni}👍 {k.begenmeme}👎
            </Text>
            <Text style={styles.yazi}>{k.toplam} değerlendirme</Text>
          </View>
          <View style={styles.kutu}>
            <Text style={styles.sayi}>{k.ortSure.toFixed(1)} sn</Text>
            <Text style={styles.yazi}>ortalama cevap süresi</Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  kart: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    gap: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  rozet: { fontSize: 11, fontWeight: '800', letterSpacing: 1, color: '#7C3AED' },
  baslik: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
  bos: { fontSize: 14, color: '#64748B', lineHeight: 20 },
  satir: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  kutu: {
    flexGrow: 1,
    flexBasis: 90,
    backgroundColor: '#F5F3FF',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    gap: 2,
  },
  sayi: { fontSize: 18, fontWeight: '800', color: '#5B21B6' },
  yazi: { fontSize: 12, color: '#6D28D9', textAlign: 'center' },
});
