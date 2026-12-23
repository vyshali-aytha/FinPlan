import { ScrollView, StyleSheet, View } from 'react-native';
import { COLORS } from '../constants/colors';

export default function Screen({ children, contentStyle }) {
  return <ScrollView style={styles.root} contentContainerStyle={[styles.content, contentStyle]} keyboardShouldPersistTaps="handled"><View>{children}</View></ScrollView>;
}
const styles = StyleSheet.create({ root: { flex: 1, backgroundColor: COLORS.background }, content: { padding: 20, paddingBottom: 36 } });
