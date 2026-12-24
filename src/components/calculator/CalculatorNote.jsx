import { StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../../constants/colors';

export default function CalculatorNote({ children }) {
  return (
    <View style={styles.note}>
      <Text style={styles.text}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  note: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 12,
    padding: 13,
    marginBottom: 14,
  },
  text: {
    color: COLORS.textSecondary,
    fontSize: 11,
    lineHeight: 17,
  },
});
