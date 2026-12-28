import { StyleSheet, View } from 'react-native';
import { COLORS } from '../constants/colors';

export default function ProgressBar({ progress }) {
  const clampedProgress = Math.max(0, Math.min(100, progress));

  return (
    <View style={styles.track}>
      <View
        style={[
          styles.fill,
          { width: `${clampedProgress}%` },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 8,
    backgroundColor: COLORS.background,
    borderRadius: 8,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 8,
  },
});
