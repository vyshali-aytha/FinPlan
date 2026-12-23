import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Screen from '../../components/Screen';
import SectionTitle from '../../components/SectionTitle';
import { COLORS } from '../../constants/colors';
const money = n => '₹' + Math.round(n).toLocaleString('en-IN');
export default function SimpleInterestScreen() {
  const [principal, setPrincipal] = useState('160000');
  const [rate, setRate] = useState('10.75');
  const [years, setYears] = useState('25');
  const [months, setMonths] = useState('0');
  const [result, setResult] = useState(null);
  const calculate = () => {
    const p = Number(principal), r = Number(rate), y = Number(years), m = Number(months);
    if (![p,r,y,m].every(Number.isFinite) || p <= 0 || r < 0 || y < 0 || m < 0 || m > 11 || y + m / 12 <= 0) { Alert.alert('Check inputs', 'Enter a positive principal, non-negative rate and a valid duration. Months must be between 0 and 11.'); return; }
    const duration = y + m / 12; const yearlyInterest = p * r / 100;
    const rows = Array.from({ length: y }, (_, i) => ({ label: `Year ${i + 1}`, interest: yearlyInterest, total: p + yearlyInterest * (i + 1) }));
    if (m > 0) rows.push({ label: `${m} months`, interest: yearlyInterest * m / 12, total: p + yearlyInterest * duration });
    setResult({ interest: p * r / 100 * duration, total: p * (1 + r / 100 * duration), rows });
  };
  return <Screen><SectionTitle title="Simple Interest" subtitle="Interest is calculated on the original principal throughout the duration." /><View style={styles.form}>{field('Principal amount (₹)', principal, setPrincipal)}{field('Annual interest rate (%)', rate, setRate)}<View style={styles.row}>{field('Years', years, setYears, true)}{field('Months (0–11)', months, setMonths, true)}</View><Pressable style={styles.button} onPress={calculate}><Text style={styles.buttonText}>Calculate interest</Text></Pressable></View>{result && <><View style={styles.result}><Text style={styles.resultLabel}>TOTAL AMOUNT</Text><Text style={styles.total}>{money(result.total)}</Text><View style={styles.resultRow}><Text style={styles.muted}>Interest earned</Text><Text style={styles.value}>{money(result.interest)}</Text></View><View style={styles.resultRow}><Text style={styles.muted}>Principal</Text><Text style={styles.value}>{money(Number(principal))}</Text></View></View><Text style={styles.heading}>Year-wise breakdown</Text>{result.rows.map((row,i)=><View key={i} style={styles.tableRow}><Text style={styles.rowTitle}>{row.label}</Text><View><Text style={styles.rowValue}>{money(row.interest)} interest</Text><Text style={styles.mutedSmall}>Cumulative: {money(row.total)}</Text></View></View>)}</>}</Screen>;
}
function field(label, value, onChangeText, half=false) { return <View style={[styles.field, half && { flex: 1 }]}><Text style={styles.label}>{label}</Text><TextInput value={value} onChangeText={onChangeText} keyboardType="decimal-pad" placeholder="0" placeholderTextColor={COLORS.textSecondary} style={styles.input}/></View>; }
const styles = StyleSheet.create({ form: { backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: 16, padding: 16 }, field: { marginBottom: 14 }, row: { flexDirection: 'row', gap: 12 }, label: { color: COLORS.textSecondary, fontSize: 12, marginBottom: 7 }, input: { color: COLORS.text, backgroundColor: COLORS.background, borderColor: COLORS.border, borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 12, fontSize: 15 }, button: { backgroundColor: COLORS.primary, borderRadius: 11, padding: 14, alignItems: 'center', marginTop: 3 }, buttonText: { color: '#06201E', fontWeight: '800', fontSize: 14 }, result: { backgroundColor: '#102D32', borderWidth: 1, borderColor: '#1D5555', borderRadius: 16, padding: 17, marginTop: 18 }, resultLabel: { color: COLORS.primary, fontSize: 10, fontWeight: '800', letterSpacing: 1 }, total: { color: COLORS.text, fontSize: 28, fontWeight: '800', marginVertical: 9 }, resultRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }, muted: { color: COLORS.textSecondary, fontSize: 12 }, value: { color: COLORS.text, fontSize: 13, fontWeight: '700' }, heading: { color: COLORS.text, fontSize: 17, fontWeight: '700', marginTop: 24, marginBottom: 10 }, tableRow: { backgroundColor: COLORS.surface, borderColor: COLORS.border, borderWidth: 1, borderRadius: 11, padding: 13, marginBottom: 8, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, rowTitle: { color: COLORS.text, fontWeight: '600', fontSize: 13 }, rowValue: { color: COLORS.text, fontSize: 12, textAlign: 'right' }, mutedSmall: { color: COLORS.textSecondary, fontSize: 10, textAlign: 'right', marginTop: 3 } });
