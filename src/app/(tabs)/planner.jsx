import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';
import Screen from '../../components/Screen';
import SectionTitle from '../../components/SectionTitle';
import { COLORS } from '../../constants/colors';

const features = [
  {
    icon: '↗',
    title: 'Portfolio Generation',
    description:
      'Build an allocation across conservative investments, large-cap, mid-cap, small-cap and land categories.',
    href: '/investments/portfolio-generation',
  },
  {
    icon: '▥',
    title: 'Portfolio Breakdown',
    description:
      'Review invested amounts, projected values, gains, estimated tax and net values by category.',
    href: '/investments/portfolio-breakdown',
  },
  {
    icon: '◷',
    title: 'Investment Schedule',
    description:
      'Review installment-wise dates, investments, remaining periods and projected maturity.',
    href: '/investments/investment-schedule',
  },
];

export default function PlannerScreen() {
  const router = useRouter();

  return (
    <Screen safeAreaTop safeAreaBottom={false} contentStyle={styles.tabContent}>
      <SectionTitle
        title="Investments"
        subtitle="Plan and review your investment portfolio separately from calculators."
      />
      {features.map((feature) => (
        <Pressable
          key={feature.title}
          onPress={() => router.push(feature.href)}
          style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
          <Text style={styles.icon}>{feature.icon}</Text>
          <Text style={styles.title}>{feature.title}</Text>
          <Text style={styles.copy}>{feature.description}</Text>
          <Text style={styles.open}>Open module ›</Text>
        </Pressable>
      ))}
      <Text style={styles.disclaimer}>
        Projections use assumptions entered by you. They are estimates, not
        guaranteed returns or personalized investment recommendations.
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  tabContent: {
    paddingBottom: 24,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    padding: 18,
    marginBottom: 13,
  },
  icon: {
    color: COLORS.primary,
    fontSize: 25,
    marginBottom: 10,
  },
  title: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '700',
  },
  copy: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 7,
  },
  disclaimer: {
    color: COLORS.textSecondary,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 8,
  },
  open: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 12,
  },
  pressed: {
    opacity: 0.75,
  },
});
