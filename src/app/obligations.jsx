import { StyleSheet, Text, View } from 'react-native';
import Screen from '../components/Screen';
import SectionTitle from '../components/SectionTitle';
import { COLORS } from '../constants/colors';
export default function ObligationsScreen() { return <Screen><SectionTitle title="Obligations" subtitle="Keep track of payments you are committed to make." /><View style={styles.card}><Text style={styles.title}>Your obligations workspace</Text><Text style={styles.copy}>This module will let you record one-time and recurring commitments such as tuition fees, rent, insurance premiums, loan EMIs and other due payments.</Text><Text style={styles.copy}>Next: add obligation forms, due dates, recurrence, categories and outstanding status.</Text></View></Screen>; }
const styles = StyleSheet.create({ card: { backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: 16, padding: 18 }, title: { color: COLORS.text, fontSize: 16, fontWeight: '700' }, copy: { color: COLORS.textSecondary, fontSize: 13, lineHeight: 20, marginTop: 9 } });
