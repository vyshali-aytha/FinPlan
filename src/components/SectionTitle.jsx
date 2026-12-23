import { StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../constants/colors';
export default function SectionTitle({ title, subtitle }) {
  return <View style={styles.wrap}><Text style={styles.title}>{title}</Text>{subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}</View>;
}
const styles = StyleSheet.create({ wrap: { marginBottom: 16 }, title: { color: COLORS.text, fontSize: 22, fontWeight: '700' }, subtitle: { color: COLORS.textSecondary, marginTop: 5, fontSize: 13, lineHeight: 19 } });
