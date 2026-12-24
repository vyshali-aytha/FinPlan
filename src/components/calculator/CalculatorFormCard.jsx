import { StyleSheet, View } from 'react-native';
import { COLORS } from '../../constants/colors';

export default function CalculatorFormCard({ children }) {
  return <View style={styles.card}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    padding: 16,
  },
});
