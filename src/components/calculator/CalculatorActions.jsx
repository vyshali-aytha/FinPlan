import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../../constants/colors';

export default function CalculatorActions({
  onCalculate,
  onReset,
  calculateLabel = 'Calculate',
  resetLabel = 'Reset',
}) {
  return (
    <View style={styles.actions}>
      <Pressable
        onPress={onReset}
        style={({ pressed }) => [styles.resetButton, pressed && styles.pressed]}>
        <Text style={styles.resetText}>{resetLabel}</Text>
      </Pressable>
      <Pressable
        onPress={onCalculate}
        style={({ pressed }) => [styles.calculateButton, pressed && styles.pressed]}>
        <Text style={styles.calculateText}>{calculateLabel}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  resetButton: {
    flex: 1,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 11,
    paddingVertical: 14,
    alignItems: 'center',
  },
  calculateButton: {
    flex: 2,
    backgroundColor: COLORS.primary,
    borderRadius: 11,
    paddingVertical: 14,
    alignItems: 'center',
  },
  resetText: {
    color: COLORS.textSecondary,
    fontWeight: '700',
  },
  calculateText: {
    color: '#06201E',
    fontWeight: '800',
  },
  pressed: {
    opacity: 0.75,
  },
});
