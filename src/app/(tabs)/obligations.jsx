import { StyleSheet, Text, View } from 'react-native';
import Screen from '../../components/Screen';
import SectionTitle from '../../components/SectionTitle';
import { COLORS } from '../../constants/colors';

const features = [
  {
    icon: '↻',
    title: 'Recurring Payments',
    description:
      'Organize rent, subscriptions, insurance and other scheduled payments.',
  },
  {
    icon: 'EMI',
    title: 'Loan EMIs',
    description:
      'Keep loan instalments and repayment commitments in one place.',
  },
  {
    icon: 'B',
    title: 'Bills',
    description:
      'Track utilities, tuition, household bills and other regular expenses.',
  },
  {
    icon: '◷',
    title: 'Other Commitments',
    description:
      'Record one-time and personal financial commitments that need attention.',
  },
];

export default function ObligationsScreen() {
  return (
    <Screen contentStyle={styles.tabContent}>
      <SectionTitle
        title="Obligations"
        subtitle="Keep recurring payments and financial commitments organized."
      />
      {features.map((feature) => (
        <View key={feature.title} style={styles.card}>
          <Text style={styles.icon}>{feature.icon}</Text>
          <Text style={styles.title}>{feature.title}</Text>
          <Text style={styles.copy}>{feature.description}</Text>
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  tabContent: {
    paddingBottom: 96,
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
    fontSize: 20,
    fontWeight: '800',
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
});
