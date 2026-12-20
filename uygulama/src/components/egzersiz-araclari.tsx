import { useEffect, useState } from 'react';
import { Alert, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

type Props = {
  varsayilanSaniye?: number;
};

export default function EgzersizAraclari({ varsayilanSaniye = 30 }: Props) {
  const [saniye, setSaniye] = useState(varsayilanSaniye);
  const [calisiyor, setCalisiyor] = useState(false);

  useEffect(() => {
    if (!calisiyor) return;
    if (saniye <= 0) {
      setCalisiyor(false);
      return;
    }
    const timer = setInterval(() => {
      setSaniye((onceki) => (onceki > 0 ? onceki - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [calisiyor, saniye]);

  function agriUyarisiGoster() {
    setCalisiyor(false);
    const mesaj =
      'Egzersiz sırasında artan veya keskin bir ağrı hissediyorsanız hareketi hemen durdurun ve programınızı gözden geçirmesi için fizyoterapistinize danışın.\n\nGöğüs ağrısı, nefes darlığı veya baş dönmesi gibi acil durumlarda 112’yi arayın.';

    if (Platform.OS === 'web') {
      window.alert(mesaj);
      return;
    }
    Alert.alert('Egzersizi Durdurun', mesaj, [{ text: 'Anladım' }]);
  }

  return (
    <View style={styles.kutu}>
      <View style={styles.sayacSatir}>
        <Text style={styles.sureMetni}>⏱ {saniye} sn</Text>

        <View style={styles.butonlar}>
          <Pressable
            onPress={() => setCalisiyor((v) => !v)}
            style={[styles.btn, calisiyor ? styles.durdurBtn : styles.baslatBtn]}
          >
            <Text style={styles.btnMetin}>{calisiyor ? 'Durdur' : 'Başlat'}</Text>
          </Pressable>

          <Pressable
            onPress={() => {
              setCalisiyor(false);
              setSaniye(varsayilanSaniye);
            }}
            style={[styles.btn, styles.sifirlaBtn]}
          >
            <Text style={styles.sifirlaMetin}>Sıfırla</Text>
          </Pressable>
        </View>
      </View>

      <Pressable onPress={agriUyarisiGoster} style={styles.agriBtn}>
        <Text style={styles.agriMetin}>⚠️ Ağrı Hissettim</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  kutu: {
    marginTop: 10,
    padding: 10,
    borderRadius: 10,
    backgroundColor: 'rgba(94, 234, 212, 0.07)',
    borderWidth: 1,
    borderColor: 'rgba(94, 234, 212, 0.22)',
    gap: 8,
  },
  sayacSatir: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  sureMetni: {
    fontSize: 16,
    fontWeight: '700',
    color: '#E6FFFB',
  },
  butonlar: {
    flexDirection: 'row',
    gap: 6,
  },
  btn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  baslatBtn: {
    backgroundColor: '#2563eb',
  },
  durdurBtn: {
    backgroundColor: '#d97706',
  },
  sifirlaBtn: {
    backgroundColor: 'rgba(94, 234, 212, 0.1)',
  },
  btnMetin: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 13,
  },
  sifirlaMetin: {
    color: '#D7F5EF',
    fontWeight: '600',
    fontSize: 13,
  },
  agriBtn: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: 'rgba(251, 113, 133, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(251, 113, 133, 0.4)',
    alignItems: 'center',
  },
  agriMetin: {
    color: '#F87171',
    fontWeight: '600',
    fontSize: 13,
  },
});