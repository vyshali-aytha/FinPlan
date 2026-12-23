import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import FeatureCard from '../../components/FeatureCard';
import Screen from '../../components/Screen';
import SectionTitle from '../../components/SectionTitle';
import { COLORS } from '../../constants/colors';

export default function HomeScreen() {
  const router = useRouter();
  return <Screen>
    <View style={styles.header}><View><Text style={styles.brand}>FinPlan</Text><Text style={styles.tagline}>Your personal finance companion</Text></View><View style={styles.logo}><Text style={styles.logoText}>₹</Text></View></View>
    <View style={styles.hero}><Text style={styles.eyebrow}>YOUR FINANCIAL WORKSPACE</Text><Text style={styles.heroTitle}>Plan today.{ '\n' }Build tomorrow.</Text><Text style={styles.heroCopy}>Calculate, organize and plan your financial goals in one place.</Text></View>
    <SectionTitle title="Explore FinPlan" subtitle="Choose where you want to begin." />
    <View style={styles.grid}>
      <FeatureCard icon="▦" title="Calculators" description="Interest, SIP, FD, EMI and more" onPress={() => router.push('/tools')} />
      <FeatureCard icon="◎" title="Purpose / Wish" description="Estimate the future cost of goals" onPress={() => router.push('/goals')} />
      <FeatureCard icon="▤" title="Obligations" description="Organize upcoming commitments" onPress={() => router.push('/obligations')} />
      <FeatureCard icon="◫" title="Portfolio Planner" description="Explore allocation and projections" onPress={() => router.push('/planner')} />
    </View>
    <View style={styles.note}><Text style={styles.noteTitle}>A fresh start</Text><Text style={styles.noteCopy}>Your calculations and planning data will be stored on this device. No account or cloud sync is required.</Text></View>
  </Screen>;
}
const styles = StyleSheet.create({ header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 }, brand: { color: COLORS.text, fontSize: 27, fontWeight: '800', letterSpacing: -0.5 }, tagline: { color: COLORS.textSecondary, fontSize: 12, marginTop: 3 }, logo: { width: 46, height: 46, borderRadius: 15, backgroundColor: '#163B43', alignItems: 'center', justifyContent: 'center' }, logoText: { color: COLORS.primary, fontSize: 25, fontWeight: '800' }, hero: { backgroundColor: COLORS.surface, borderColor: COLORS.border, borderWidth: 1, borderRadius: 20, padding: 20, marginBottom: 27 }, eyebrow: { color: COLORS.primary, fontSize: 10, letterSpacing: 1.3, fontWeight: '800' }, heroTitle: { color: COLORS.text, fontSize: 28, lineHeight: 34, fontWeight: '800', marginTop: 12 }, heroCopy: { color: COLORS.textSecondary, fontSize: 13, lineHeight: 20, marginTop: 9 }, grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }, note: { backgroundColor: '#102D32', borderRadius: 15, padding: 16, borderWidth: 1, borderColor: '#1D5555', marginTop: 4 }, noteTitle: { color: COLORS.primary, fontWeight: '700', marginBottom: 5 }, noteCopy: { color: COLORS.textSecondary, fontSize: 12, lineHeight: 18 } });
