import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import FeatureCard from '../../components/FeatureCard';
import Screen from '../../components/Screen';
import SectionTitle from '../../components/SectionTitle';
import { usePlanning } from '../../context/PlanningContext';
import { COLORS } from '../../constants/colors';

const { formatCurrency } = require('../../utils/financial-calculators');
const {
  getObligationSections,
} = require('../../utils/obligation-utils');

const exploreSections = [
  {
    title: 'Calculators',
    description: 'Explore all financial calculators.',
    icon: '▦',
    href: '/tools',
  },
  {
    title: 'Goals',
    description: 'Plan purposes, retirement and savings.',
    icon: '◎',
    href: '/goals',
  },
  {
    title: 'Investments',
    description: 'Generate and review portfolio plans.',
    icon: '↗',
    href: '/planner',
  },
  {
    title: 'Obligations',
    description: 'Organize payments and commitments.',
    icon: '◷',
    href: '/obligations',
  },
  {
    title: 'Data & Settings',
    description: 'Manage local storage and backups.',
    icon: '⚙',
    href: '/settings',
  },
];

function EmptyState({ icon, title, copy }) {
  return (
    <View style={styles.emptyState}>
      <Text style={styles.emptyIcon}>{icon}</Text>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyCopy}>{copy}</Text>
    </View>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const {
    purposeGoals,
    savingsGoals,
    portfolios,
    obligations,
    calculationHistory,
  } = usePlanning();

  const totalInvestments = portfolios.reduce(
    (total, portfolio) => total + (portfolio.totalInvested || 0),
    0
  );
  const totalSavings = savingsGoals.reduce(
    (total, goal) => total + goal.currentSaved,
    0
  );
  const activeGoals =
    purposeGoals.length +
    savingsGoals.filter((goal) => !goal.completed).length;
  const sections = getObligationSections(obligations);
  const recentActivity = calculationHistory.slice(0, 3);
  const upcomingPayments = sections.upcoming.slice(0, 3);

  const overview = [
    { label: 'Total investments', value: formatCurrency(totalInvestments) },
    { label: 'Total savings', value: formatCurrency(totalSavings) },
    { label: 'Active financial goals', value: String(activeGoals) },
  ];
  const planSummary = [
    { label: 'Active goals', value: String(activeGoals) },
    {
      label: 'Upcoming payments',
      value: String(sections.upcoming.length),
    },
    {
      label: 'Calculations completed',
      value: String(calculationHistory.length),
    },
  ];

  return (
    <Screen safeAreaTop safeAreaBottom={false} contentStyle={styles.tabContent}>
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
        title="My Financial Plan"
        subtitle="A summary of your planning activity."
      />
      <View style={styles.planCard}>
        {planSummary.map((item) => (
          <View key={item.label} style={styles.planMetric}>
            <Text style={styles.planValue}>{item.value}</Text>
            <Text style={styles.planLabel}>{item.label}</Text>
          </View>
        ))}
      </View>

      <SectionTitle
        title="Explore FinPlan"
        subtitle="Choose a section to continue planning."
      />
      <View style={styles.grid}>
        {exploreSections.map((section) => (
          <FeatureCard
            key={section.title}
            icon={section.icon}
            title={section.title}
            description={section.description}
            onPress={() => router.navigate(section.href)}
            style={styles.gridCard}
          />
        ))}
      </View>

      <SectionTitle
        title="Recent Activity"
        subtitle="Your latest calculations and planning actions."
      />
      {recentActivity.length > 0 ? (
        <>
          <View style={styles.activityList}>
            {recentActivity.map((activity) => (
              <View key={activity.id} style={styles.activityCard}>
                <Text style={styles.activityTitle}>
                  {activity.calculatorType}
                </Text>
                <Text style={styles.activityCopy}>
                  {activity.mode || 'Calculation'} ·{' '}
                  {new Date(activity.calculatedAt).toLocaleString()}
                </Text>
              </View>
            ))}
          </View>
          <Pressable
            onPress={() => router.navigate('/history')}
            style={styles.historyButton}>
            <Text style={styles.historyText}>View calculation history</Text>
          </Pressable>
        </>
      ) : (
        <EmptyState
          icon="◌"
          title="No recent activity"
          copy="Completed calculations and planning actions will appear here."
        />
      )}

      <SectionTitle
        title="Upcoming Payments"
        subtitle="Payments and commitments that need your attention."
      />
      {upcomingPayments.length > 0 ? (
        <View style={styles.activityList}>
          {upcomingPayments.map((payment) => (
            <View key={payment.id} style={styles.activityCard}>
              <Text style={styles.activityTitle}>{payment.name}</Text>
              <Text style={styles.activityCopy}>
                {formatCurrency(payment.amount)} · Due {payment.nextDueDate}
              </Text>
            </View>
          ))}
        </View>
      ) : (
        <EmptyState
          icon="◷"
          title="No upcoming payments"
          copy="Your scheduled obligations will appear here when they are added."
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  tabContent: {
    paddingBottom: 24,
  },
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
  planCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 18,
    padding: 16,
    marginBottom: 28,
  },
  planMetric: {
    flex: 1,
    paddingHorizontal: 8,
  },
  planValue: {
    color: COLORS.primary,
    fontSize: 20,
    fontWeight: '800',
  },
  planLabel: {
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
  activityList: {
    marginBottom: 28,
  },
  activityCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 15,
    padding: 16,
    marginBottom: 10,
  },
  activityTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
  },
  activityCopy: {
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
    fontSize: 28,
    marginBottom: 8,
  },
  emptyTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
  },
  emptyCopy: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 7,
  },
  historyButton: {
    borderColor: COLORS.primary,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
    marginBottom: 28,
  },
  historyText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '700',
  },
});
