// Yapay zekâ cevabının altında: cevap süresi + 👍/👎 değerlendirme düğmeleri.
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { geriBildirimKaydet } from '@/lib/geri-bildirim';

export function GeriBildirimSatiri({ soru, sureSn }: { soru: string; sureSn: number }) {
  const [verilen, setVerilen] = useState<1 | -1 | null>(null);

  const puanla = (puan: 1 | -1) => {
    if (verilen !== null) return;
    setVerilen(puan);
    geriBildirimKaydet({ tarih: new Date().toISOString(), soru, puan, sureSn });
  };

  return (
    <View style={styles.satir}>
      <Text style={styles.sure}>⏱ {sureSn.toFixed(1)} sn</Text>
      {verilen === null ? (
        <View style={styles.butonlar}>
          <Text style={styles.soruYazi}>Cevap faydalı mıydı?</Text>
          <Pressable onPress={() => puanla(1)} style={styles.buton} accessibilityLabel="Faydalı">
            <Text style={styles.emoji}>👍</Text>
          </Pressable>
          <Pressable onPress={() => puanla(-1)} style={styles.buton} accessibilityLabel="Faydalı değil">
            <Text style={styles.emoji}>👎</Text>
          </Pressable>
        </View>
      ) : (
        <Text style={styles.tesekkur}>
          {verilen === 1 ? '👍' : '👎'} Teşekkürler, değerlendirmen kaydedildi
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  satir: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(94, 234, 212, 0.22)',
  },
  sure: { fontSize: 12, color: '#9CCFC7', fontWeight: '600' },
  butonlar: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  soruYazi: { fontSize: 12, color: '#9CCFC7' },
  buton: {
    backgroundColor: 'rgba(94, 234, 212, 0.07)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  emoji: { fontSize: 15 },
  tesekkur: { fontSize: 12, color: '#5EEAD4', fontWeight: '600' },
});
