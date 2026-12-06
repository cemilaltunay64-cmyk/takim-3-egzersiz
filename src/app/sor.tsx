import { useState } from 'react';
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { onayIste } from '../lib/onay';

const BENZER_ONERILER = [
  'Şınav kartında kaç set ve tekrar var?',
  'Dizimde ağrı hissediyorum, ne yapmalıyım?',
  'Egzersizi bitirdim, nasıl tamamlandı olarak işaretleyebilirim?',
];

export default function Sor() {
  const [soru, setSoru] = useState('');
  const [cevap, setCevap] = useState('');
  const [bekliyor, setBekliyor] = useState(false);
  const [odakli, setOdakli] = useState(false);

  async function soruGonder(metin: string) {
    const temizSoru = metin.trim();
    if (!temizSoru || bekliyor) return;

    setSoru(temizSoru);
    setBekliyor(true);
    setCevap('');

    try {
      const res = await fetch('/api/sor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ soru: temizSoru }),
      });
      const veri = await res.json();
      setCevap(veri.yanit ?? veri.hata ?? 'Yanıt alınamadı.');
    } catch {
      setCevap('Bağlantı sırasında bir hata oluştu.');
    } finally {
      setBekliyor(false);
    }
  }

  function oneriSec(oneri: string) {
    if (bekliyor) return;
    onayIste(`"${oneri}" sorusu gönderilsin mi?`, () => {
      soruGonder(oneri);
    });
  }

  return (
    <KeyboardAvoidingView
      style={styles.sayfa}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.icerik}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.kapsayici}>
          <View style={styles.baslikAlani}>
            <Text style={styles.rozet}>EGZERSİZ KARTI ASİSTANI • 12. HAFTA</Text>
            <Text style={styles.baslik}>Kartlara Ne Sormak İstersin?</Text>
            <Text style={styles.altBaslik}>
              Hareketleri, set/tekrar sayılarını veya egzersiz kurallarını sorabilirsin.
            </Text>
          </View>

          <View style={styles.kart}>
            <Text style={styles.etiket}>Sorun</Text>
            <TextInput
              value={soru}
              onChangeText={setSoru}
              onFocus={() => setOdakli(true)}
              onBlur={() => setOdakli(false)}
              onSubmitEditing={() => soruGonder(soru)}
              placeholder="Örn: Şınav kartında kaç set ve tekrar var?"
              placeholderTextColor="#71717a"
              multiline
              pointerEvents="auto"
              style={[
                styles.input,
                odakli && styles.inputOdakli,
                Platform.OS === 'web' && ({ outlineStyle: 'none' } as any),
              ]}
            />

            <Pressable
              onPress={() => soruGonder(soru)}
              disabled={bekliyor || !soru.trim()}
              style={({ pressed }) => [
                styles.buton,
                (bekliyor || !soru.trim()) && styles.butonPasif,
                pressed && !bekliyor && styles.butonBasili,
              ]}
            >
              {bekliyor ? (
                <View style={styles.butonIci}>
                  <ActivityIndicator size="small" color="#ffffff" />
                  <Text style={styles.butonYazisi}>Yanıt hazırlanıyor...</Text>
                </View>
              ) : (
                <Text style={styles.butonYazisi}>Gönder</Text>
              )}
            </Pressable>
          </View>

          {(bekliyor || cevap !== '') && (
            <View style={styles.cevapKarti}>
              <Text style={styles.cevapEtiket}>ASİSTAN YANITI</Text>
              {bekliyor ? (
                <Text style={styles.beklemeYazisi}>Kartlar kontrol ediliyor...</Text>
              ) : (
                <Text style={styles.cevapYazisi} selectable>
                  {cevap}
                </Text>
              )}
            </View>
          )}

          <View style={styles.onerilerKarti}>
            <Text style={styles.oneriBaslik}>BENZER ÖNERİLER</Text>
            <View style={styles.oneriListesi}>
              {BENZER_ONERILER.map((oneri) => (
                <Pressable
                  key={oneri}
                  onPress={() => oneriSec(oneri)}
                  style={({ pressed }) => [
                    styles.oneriButon,
                    pressed && styles.oneriButonBasili,
                  ]}
                >
                  <Text style={styles.oneriYazisi}>{oneri}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  sayfa: {
    flex: 1,
    backgroundColor: '#09090b',
    position: 'relative',
    zIndex: 1,
  },
  icerik: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 32,
    paddingHorizontal: 16,
  },
  kapsayici: {
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
    gap: 18,
  },
  baslikAlani: {
    gap: 6,
  },
  rozet: {
    alignSelf: 'flex-start',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.1,
    color: '#38bdf8',
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  baslik: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fafafa',
    letterSpacing: -0.4,
  },
  altBaslik: {
    fontSize: 15,
    lineHeight: 22,
    color: '#a1a1aa',
  },
  kart: {
    backgroundColor: '#18181b',
    borderWidth: 1,
    borderColor: '#27272a',
    borderRadius: 18,
    padding: 18,
    gap: 14,
  },
  etiket: {
    fontSize: 13,
    fontWeight: '600',
    color: '#d4d4d8',
  },
  input: {
    minHeight: 96,
    backgroundColor: '#09090b',
    borderWidth: 1.5,
    borderColor: '#27272a',
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    lineHeight: 22,
    color: '#fafafa',
    textAlignVertical: 'top',
    position: 'relative',
    zIndex: 10,
  },
  inputOdakli: {
    borderColor: '#38bdf8',
  },
  buton: {
    backgroundColor: '#2563eb',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  butonBasili: {
    backgroundColor: '#1d4ed8',
  },
  butonPasif: {
    backgroundColor: '#27272a',
    opacity: 0.7,
  },
  butonIci: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  butonYazisi: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '600',
  },
  cevapKarti: {
    backgroundColor: '#18181b',
    borderWidth: 1,
    borderColor: '#27272a',
    borderRadius: 18,
    padding: 18,
    gap: 10,
  },
  cevapEtiket: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    color: '#4ade80',
  },
  beklemeYazisi: {
    fontSize: 14,
    color: '#a1a1aa',
  },
  cevapYazisi: {
    fontSize: 15,
    lineHeight: 24,
    color: '#f4f4f5',
  },
  onerilerKarti: {
    backgroundColor: '#18181b',
    borderWidth: 1,
    borderColor: '#27272a',
    borderRadius: 18,
    padding: 18,
    gap: 12,
  },
  oneriBaslik: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    color: '#fbbf24',
  },
  oneriListesi: {
    gap: 8,
  },
  oneriButon: {
    backgroundColor: '#09090b',
    borderWidth: 1,
    borderColor: '#27272a',
    borderRadius: 12,
    paddingVertical: 11,
    paddingHorizontal: 14,
  },
  oneriButonBasili: {
    borderColor: '#fbbf24',
  },
  oneriYazisi: {
    fontSize: 14,
    color: '#e4e4e7',
  },
});