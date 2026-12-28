import { StyleSheet, Text, View } from 'react-native';
import Screen from '../../components/Screen';
import SectionTitle from '../../components/SectionTitle';
import { COLORS } from '../../constants/colors';

const features = [
  {
    icon: '◎',
    title: 'Purpose / Wish Planning',
    description:
      'Plan a specific purpose or wish by estimating its future cost and target date.',
  },
  {
    icon: '✦',
    title: 'Retirement Planning',
    description:
      'Organize retirement assumptions and understand the amount needed for later life.',
  },
  {
    icon: '◇',
    title: 'Savings Goals',
    description:
      'Set a target amount and timeframe, then plan regular savings toward it.',
  },
];

export default function GoalsScreen() {
  return (
    <Screen contentStyle={styles.tabContent}>
      <SectionTitle
        title="Goals"
        subtitle="Organize the financial purposes that matter to you."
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
});
