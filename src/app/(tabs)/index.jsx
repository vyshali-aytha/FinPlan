import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import FeatureCard from '../../components/FeatureCard';
import Screen from '../../components/Screen';
import SectionTitle from '../../components/SectionTitle';
import { COLORS } from '../../constants/colors';

const formatCurrency = (value) => `₹${value.toLocaleString('en-IN')}`;

const overview = [
  { label: 'Total investments', value: formatCurrency(0) },
  { label: 'Total savings', value: formatCurrency(0) },
  { label: 'Active financial goals', value: '0' },
];

const quickActions = [
  {
    title: 'Simple Interest',
    description: 'Calculate interest on your principal.',
    href: '/calculators/simple-interest',
  },
  {
    title: 'Compound Interest',
    description: 'Explore growth with compounding.',
    href: '/tools',
  },
  {
    title: 'SIP Calculator',
    description: 'Plan regular investments.',
    href: '/tools',
  },
  {
    title: 'EMI Calculator',
    description: 'Estimate loan instalments.',
    href: '/tools',
  },
];

const plannerShortcuts = [
  {
    title: 'Portfolio Generation',
    description: 'Create an allocation plan.',
    href: '/planner',
  },
  {
    title: 'Portfolio Breakdown',
    description: 'Review projected values.',
    href: '/planner',
  },
  {
    title: 'Obligations',
    description: 'Organize recurring commitments.',
    href: '/obligations',
  },
];

const savedGoals = [];

export default function HomeScreen() {
  const router = useRouter();

  return (
    <Screen>
      <View style={styles.header}>
        <View style={styles.headerCopy}>
          <Text style={styles.brand}>FinPlan</Text>
          <Text style={styles.tagline}>Plan Today. Secure Tomorrow.</Text>
        </View>
        <View style={styles.logo}>
          <Text style={styles.logoText}>₹</Text>
        </View>
      </View>

      <SectionTitle
        title="Financial Overview"
        subtitle="A clear snapshot of your financial workspace."
      />
      <View style={styles.overview}>
        {overview.map((item) => (
          <View key={item.label} style={styles.metric}>
            <Text style={styles.metricValue}>{item.value}</Text>
            <Text style={styles.metricLabel}>{item.label}</Text>
          </View>
        ))}
      </View>

      <SectionTitle
        title="Quick Actions"
        subtitle="Start with a calculator for your next decision."
      />
      <View style={styles.grid}>
        {quickActions.map((action) => (
          <FeatureCard
            key={action.title}
            icon="↗"
            title={action.title}
            description={action.description}
            onPress={() => router.navigate(action.href)}
            style={styles.gridCard}
          />
        ))}
      </View>

      <SectionTitle
        title="Financial Goals"
        subtitle="Keep every purpose and milestone in one place."
      />
      {savedGoals.length > 0 ? (
        <View style={styles.goalsList}>
          {savedGoals.map((goal) => (
            <View key={goal.id} style={styles.goalCard}>
              <Text style={styles.goalTitle}>{goal.title}</Text>
              <Text style={styles.goalCopy}>{goal.description}</Text>
            </View>
          ))}
        </View>
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>◎</Text>
          <Text style={styles.emptyTitle}>No goals yet</Text>
          <Text style={styles.emptyCopy}>
            Your saved financial goals will appear here once they are added.
          </Text>
          <Pressable
            onPress={() => router.navigate('/goals')}
            style={({ pressed }) => [styles.emptyButton, pressed && styles.pressed]}>
            <Text style={styles.emptyButtonText}>View Goals</Text>
          </Pressable>
        </View>
      )}

      <SectionTitle
        title="Planner Shortcuts"
        subtitle="Move from assumptions to a clearer plan."
      />
      <View style={styles.grid}>
        {plannerShortcuts.map((shortcut) => (
          <FeatureCard
            key={shortcut.title}
            icon="→"
            title={shortcut.title}
            description={shortcut.description}
            onPress={() => router.navigate(shortcut.href)}
            style={styles.gridCard}
          />
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 28,
  },
  headerCopy: {
    flex: 1,
    paddingRight: 16,
  },
  brand: {
    color: COLORS.text,
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  tagline: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginTop: 4,
  },
  logo: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#163B43',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    color: COLORS.primary,
    fontSize: 26,
    fontWeight: '800',
  },
  overview: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,
    marginBottom: 28,
  },
  metric: {
    flex: 1,
    paddingHorizontal: 8,
  },
  metricValue: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: '800',
  },
  metricLabel: {
    color: COLORS.textSecondary,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 5,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  gridCard: {
    flex: 0,
    width: '48%',
    marginBottom: 12,
  },
  goalsList: {
    marginBottom: 28,
  },
  goalCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 15,
    padding: 16,
    marginBottom: 10,
  },
  goalTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
  },
  goalCopy: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
  },
  emptyState: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 18,
    padding: 20,
    alignItems: 'center',
    marginBottom: 28,
  },
  emptyIcon: {
    color: COLORS.primary,
    fontSize: 30,
    marginBottom: 8,
  },
  emptyTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '700',
  },
  emptyCopy: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 7,
  },
  emptyButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    paddingHorizontal: 18,
    paddingVertical: 10,
    marginTop: 16,
  },
  pressed: {
    opacity: 0.75,
  },
  emptyButtonText: {
    color: '#06201E',
    fontSize: 13,
    fontWeight: '800',
  },
});
