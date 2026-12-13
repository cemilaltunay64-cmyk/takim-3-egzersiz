import { StyleProp, Text, TextStyle, View } from 'react-native';

// Yapay zekâdan gelen Markdown benzeri metni (**kalın**, * madde, # başlık)
// ekranda yıldızlar görünmeden, düzgün biçimde gösterir.

type Props = {
  metin: string;
  style?: StyleProp<TextStyle>;
};

function satiriParcala(satir: string, style?: StyleProp<TextStyle>) {
  // **kalın** kısımları ayır
  const parcalar = satir.split(/(\*\*[^*]+\*\*)/g).filter((p) => p !== '');
  return parcalar.map((p, i) => {
    if (p.startsWith('**') && p.endsWith('**')) {
      return (
        <Text key={i} style={[style, { fontWeight: '700' }]}>
          {p.slice(2, -2)}
        </Text>
      );
    }
    // tek yıldızlı *italik* işaretlerini temizle
    return (
      <Text key={i} style={style}>
        {p.replace(/(^|\s)\*([^*\s][^*]*)\*/g, '$1$2')}
      </Text>
    );
  });
}

export default function AiMetin({ metin, style }: Props) {
  const satirlar = (metin ?? '').replace(/\r/g, '').split('\n');

  return (
    <View style={{ gap: 4 }}>
      {satirlar.map((hamSatir, i) => {
        if (hamSatir.trim() === '') {
          return <View key={i} style={{ height: 4 }} />;
        }

        const girinti = hamSatir.match(/^\s*/)?.[0].length ?? 0;
        let satir = hamSatir.trim();

        // Başlık: # Başlık
        const baslik = satir.match(/^#{1,6}\s+(.*)$/);
        if (baslik) {
          return (
            <Text key={i} style={[style, { fontWeight: '800', marginTop: 4 }]}>
              {satiriParcala(baslik[1].replace(/\*\*/g, ''), style)}
            </Text>
          );
        }

        // Madde: * madde veya - madde
        const madde = satir.match(/^[*\-•]\s+(.*)$/);
        if (madde) {
          satir = madde[1];
          return (
            <View
              key={i}
              style={{ flexDirection: 'row', paddingLeft: girinti >= 2 ? 16 : 0, gap: 6 }}>
              <Text style={style}>{girinti >= 2 ? '◦' : '•'}</Text>
              <Text style={[style, { flex: 1 }]}>{satiriParcala(satir, style)}</Text>
            </View>
          );
        }

        return (
          <Text key={i} style={style}>
            {satiriParcala(satir, style)}
          </Text>
        );
      })}
    </View>
  );
}
