import { Pressable, StyleSheet, Text } from 'react-native';
import { COLORS } from '../constants/colors';
export default function FeatureCard({ icon, title, description, onPress, style }) {
  return <Pressable onPress={onPress} style={({ pressed }) => [styles.card, style, pressed && { opacity: 0.75 }]}><Text style={styles.icon}>{icon}</Text><Text style={styles.title}>{title}</Text><Text style={styles.description}>{description}</Text></Pressable>;
}
const styles = StyleSheet.create({ card: { flex: 1, minHeight: 132, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: 17, padding: 15, marginBottom: 12 }, icon: { color: COLORS.primary, fontSize: 23, marginBottom: 13 }, title: { color: COLORS.text, fontSize: 14, fontWeight: '700' }, description: { color: COLORS.textSecondary, fontSize: 11, marginTop: 5, lineHeight: 16 } });
