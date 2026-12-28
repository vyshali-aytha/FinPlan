import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Screen from '../../components/Screen';
import SectionTitle from '../../components/SectionTitle';
import { COLORS } from '../../constants/colors';

const categories = [
  {
    title: 'Interest',
    subtitle: 'Calculate interest earned on a principal amount.',
    items: [
      {
        title: 'Simple Interest',
        description: 'Calculate interest on the original principal.',
        icon: 'SI',
        path: '/calculators/simple-interest',
      },
      {
        title: 'Compound Interest',
        description: 'Project growth with compounding.',
        icon: 'CI',
        path: '/calculators/compound-interest',
      },
    ],
  },
  {
    title: 'Investments',
    subtitle: 'Explore recurring and one-time investment growth.',
    items: [
      {
        title: 'SIP & Lumpsum',
        description: 'Compare recurring and one-time investment growth.',
        icon: 'S/L',
        path: '/calculators/sip-lumpsum',
      },
    ],
  },
  {
    title: 'Deposits',
    subtitle: 'Estimate maturity for fixed and recurring deposits.',
    items: [
      {
        title: 'FD & RD',
        description: 'Calculate fixed and recurring deposit maturity.',
        icon: 'D',
        path: '/calculators/fd-rd',
      },
    ],
  },
  {
    title: 'Loans',
    subtitle: 'Understand loan instalments and repayment totals.',
    items: [
      {
        title: 'EMI & Loan',
        description: 'Calculate monthly instalments and total interest.',
        icon: 'EMI',
        path: '/calculators/emi-loan',
      },
    ],
  },
  {
    title: 'Returns',
    subtitle: 'Measure annualized investment performance.',
    items: [
      {
        title: 'CAGR & XIRR',
        description: 'Measure growth with period or dated cash flows.',
        icon: 'R',
        path: '/calculators/cagr-xirr',
      },
    ],
  },
  {
    title: 'Inflation',
    subtitle: 'Estimate how a current cost may change over time.',
    items: [
      {
        title: 'Inflation Calculator',
        description: 'Project future cost using your inflation assumption.',
        icon: 'IN',
        path: '/calculators/inflation',
      },
    ],
  },
];

export default function CalculatorsScreen() {
  const router = useRouter();

  return (
    <Screen safeAreaTop safeAreaBottom={false} contentStyle={styles.tabContent}>
      <SectionTitle
        title="Calculators"
        subtitle="Choose a category and open the calculator directly."
      />
      {categories.map((category) => (
        <View key={category.title} style={styles.category}>
          <Text style={styles.categoryTitle}>{category.title}</Text>
          <Text style={styles.categorySubtitle}>{category.subtitle}</Text>
          <View style={styles.grid}>
            {category.items.map((item) => (
              <Pressable
                key={item.title}
                onPress={() => router.push(item.path)}
                style={({ pressed }) => [
                  styles.card,
                  category.items.length === 1 ? styles.fullCard : styles.gridCard,
                  pressed && styles.pressed,
                ]}>
                <View style={styles.iconBadge}>
                  <Text style={styles.iconText}>{item.icon}</Text>
                </View>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.desc}>{item.description}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  tabContent: {
    paddingBottom: 24,
  },
  category: {
    marginBottom: 20,
  },
  categoryTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '700',
  },
  categorySubtitle: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 4,
    marginBottom: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  card: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 15,
    padding: 15,
    marginBottom: 10,
    minHeight: 112,
  },
  gridCard: {
    width: '48%',
  },
  fullCard: {
    width: '100%',
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: '#163B43',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  iconText: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: '800',
  },
  title: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
  },
  desc: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 5,
    lineHeight: 17,
  },
  pressed: {
    opacity: 0.75,
  },
});
