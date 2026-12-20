// Uygulamanın ortak "Hologram" tasarımı — tasarım: Dariya Akhmetkaliyeva
// Bir yerden değiştirince tüm ekranlar birlikte değişir.
import { Platform, ViewStyle } from 'react-native';

const WEB = Platform.OS === 'web';

// Ana renkler (uygulamanın orijinal turkuaz tonlarına yakın)
export const HOLO = {
  zemin: '#021817',
  turkuaz: '#5EEAD4',
  derinTurkuaz: '#14B8A6',
  gokMavi: '#38BDF8',
  nane: '#A7F3D0',
  yazi: '#E6FFFB',
  yaziIkincil: '#9CCFC7',
};

// Renk geçişi: web'de CSS "backgroundImage", telefonda React Native'in "experimental_backgroundImage"
function gradyan(css: string, yedekRenk: string): ViewStyle {
  return (WEB
    ? { backgroundColor: yedekRenk, backgroundImage: css }
    : { backgroundColor: yedekRenk, experimental_backgroundImage: css }) as ViewStyle;
}

// Web'de kartın kenar rengi turkuaz → mavi → nane arasında yavaşça akar (holografik folyo gibi)
const KENAR_AKISI = WEB
  ? ({
      animationKeyframes: [
        {
          '0%': { borderColor: 'rgba(94, 234, 212, 0.55)' },
          '33%': { borderColor: 'rgba(56, 189, 248, 0.55)' },
          '66%': { borderColor: 'rgba(167, 243, 208, 0.55)' },
          '100%': { borderColor: 'rgba(94, 234, 212, 0.55)' },
        },
      ],
      animationDuration: '6s',
      animationIterationCount: 'infinite',
      animationTimingFunction: 'linear',
    } as any)
  : {};

// Koyu buzlu cam kart: kenarı parlayan, arkası bulanık
export const CAM_KART: ViewStyle = {
  backgroundColor: WEB ? 'rgba(4, 34, 31, 0.62)' : 'rgba(4, 34, 31, 0.92)',
  borderWidth: 1,
  borderColor: 'rgba(94, 234, 212, 0.4)',
  shadowColor: '#14B8A6',
  shadowOpacity: 0.25,
  shadowRadius: 24,
  shadowOffset: { width: 0, height: 0 },
  elevation: 4,
  ...(WEB ? ({ backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)' } as any) : {}),
  ...KENAR_AKISI,
};

// Başlık kartı: koyu petrol yeşilinden turkuaza geçen, parlak kenarlı
export const GRADYAN_KAHRAMAN: ViewStyle = {
  ...gradyan('linear-gradient(135deg, #053B37 0%, #0B5E57 45%, #075985 100%)', '#0B5E57'),
  borderWidth: 1,
  borderColor: 'rgba(94, 234, 212, 0.55)',
  shadowColor: '#5EEAD4',
  shadowOpacity: 0.35,
  shadowRadius: 28,
  shadowOffset: { width: 0, height: 0 },
  elevation: 8,
  overflow: 'hidden',
  ...KENAR_AKISI,
};

// Koyu ilerleme kartı
export const GRADYAN_KOYU: ViewStyle = {
  ...gradyan('linear-gradient(145deg, #032B28 0%, #064E47 55%, #0C4A6E 100%)', '#064E47'),
  borderWidth: 1,
  borderColor: 'rgba(94, 234, 212, 0.4)',
  shadowColor: '#14B8A6',
  shadowOpacity: 0.3,
  shadowRadius: 22,
  shadowOffset: { width: 0, height: 0 },
  elevation: 6,
  ...KENAR_AKISI,
};
