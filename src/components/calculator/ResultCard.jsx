import { StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../../constants/colors';

export default function ResultCard({ label, value, rows }) {
  return (
    <View style={styles.card}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
      {rows.map((row) => (
        <View key={row.label} style={styles.row}>
          <Text style={styles.rowLabel}>{row.label}</Text>
          <Text style={styles.rowValue}>{row.value}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#102D32',
    borderWidth: 1,
    borderColor: '#1D5555',
    borderRadius: 16,
    padding: 17,
    marginTop: 18,
  },
  label: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  value: {
    color: COLORS.text,
    fontSize: 28,
    fontWeight: '800',
    marginVertical: 9,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 8,
  },
  rowLabel: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  rowValue: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'right',
  },
});
