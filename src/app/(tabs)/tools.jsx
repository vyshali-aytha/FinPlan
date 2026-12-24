import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Screen from '../../components/Screen';
import SectionTitle from '../../components/SectionTitle';
import { COLORS } from '../../constants/colors';

const items = [
  {
    title: 'Simple Interest',
    description: 'Calculate interest on the original principal.',
    path: '/calculators/simple-interest',
  },
  {
    title: 'Compound Interest',
    description: 'Project growth with compounding.',
    path: '/calculators/compound-interest',
  },
  {
    title: 'SIP & Lumpsum',
    description: 'Estimate investment growth and required contributions.',
    path: '/calculators/sip-lumpsum',
  },
  {
    title: 'FD & RD',
    description: 'Estimate fixed and recurring deposit maturity.',
    path: '/calculators/fd-rd',
  },
  {
    title: 'EMI & Loans',
    description: 'Calculate instalments and repayment totals.',
    path: '/calculators/emi-loan',
  },
  {
    title: 'CAGR & XIRR',
    description: 'Measure annualized investment performance.',
    path: '/calculators/cagr-xirr',
  },
  {
    title: 'Inflation',
    description: 'Estimate how costs may change over time.',
    path: '/calculators/inflation',
  },
];

export default function CalculatorsScreen() {
  const router = useRouter();

  return (
    <Screen>
      <SectionTitle
        title="Calculators"
        subtitle="Financial tools for everyday decisions."
      />
      {items.map((item) => (
        <Pressable
          key={item.title}
          onPress={() => router.push(item.path)}
          style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
          <View style={styles.copy}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.desc}>{item.description}</Text>
          </View>
          <Text style={styles.arrow}>›</Text>
        </Pressable>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({ card: { backgroundColor: COLORS.surface, borderColor: COLORS.border, borderWidth: 1, borderRadius: 15, padding: 17, marginBottom: 11, flexDirection: 'row', alignItems: 'center' }, title: { color: COLORS.text, fontSize: 15, fontWeight: '700' }, desc: { color: COLORS.textSecondary, fontSize: 12, marginTop: 5, lineHeight: 17 }, arrow: { color: COLORS.primary, fontSize: 27, paddingLeft: 10 } });
