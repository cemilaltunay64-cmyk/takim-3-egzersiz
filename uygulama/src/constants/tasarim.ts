// Uygulamanın ortak tasarım parçaları: cam efektli kartlar ve renk geçişli (gradyan) kartlar.
// Bir yerden değiştirince tüm ekranlar birlikte değişir.
import { Platform, ViewStyle } from 'react-native';

const WEB = Platform.OS === 'web';

// Renk geçişi: web'de CSS "backgroundImage", telefonda React Native'in "experimental_backgroundImage"
function gradyan(css: string, yedekRenk: string): ViewStyle {
  return (WEB
    ? { backgroundColor: yedekRenk, backgroundImage: css }
    : { backgroundColor: yedekRenk, experimental_backgroundImage: css }) as ViewStyle;
}

// Buzlu cam görünümlü beyaz kart: arkadaki hareketli renkler hafifçe görünür
export const CAM_KART: ViewStyle = {
  backgroundColor: WEB ? 'rgba(255, 255, 255, 0.68)' : 'rgba(255, 255, 255, 0.9)',
  borderWidth: 1,
  borderColor: 'rgba(255, 255, 255, 0.85)',
  shadowColor: '#0F766E',
  shadowOpacity: 0.1,
  shadowRadius: 24,
  shadowOffset: { width: 0, height: 10 },
  elevation: 3,
  ...(WEB ? ({ backdropFilter: 'blur(18px)', WebkitBackdropFilter: 'blur(18px)' } as any) : {}),
};

// Turkuazdan maviye geçen parlak başlık kartı
export const GRADYAN_KAHRAMAN: ViewStyle = {
  ...gradyan('linear-gradient(135deg, #0F766E 0%, #0D9488 45%, #0891B2 100%)', '#0F766E'),
  shadowColor: '#0D9488',
  shadowOpacity: 0.35,
  shadowRadius: 26,
  shadowOffset: { width: 0, height: 12 },
  elevation: 8,
  overflow: 'hidden',
};

// Koyu yeşilden petrol mavisine geçen kart (ilerleme kartları için)
export const GRADYAN_KOYU: ViewStyle = {
  ...gradyan('linear-gradient(145deg, #115E59 0%, #0F766E 55%, #155E75 100%)', '#115E59'),
  shadowColor: '#115E59',
  shadowOpacity: 0.3,
  shadowRadius: 22,
  shadowOffset: { width: 0, height: 10 },
  elevation: 6,
};
