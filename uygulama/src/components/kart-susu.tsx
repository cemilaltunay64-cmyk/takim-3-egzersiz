// Renkli başlık kartlarının sağ üst köşesindeki yarı saydam süs daireleri.
import { StyleSheet, View } from 'react-native';

export function KartSusu() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View style={[styles.daire, { width: 220, height: 220, top: -90, right: -60 }]} />
      <View style={[styles.daire, { width: 120, height: 120, top: 40, right: 70, opacity: 0.6 }]} />
      <View style={[styles.daire, { width: 60, height: 60, bottom: -20, right: 20, opacity: 0.8 }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  daire: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
});
