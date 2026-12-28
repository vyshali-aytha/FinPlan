import { StyleSheet, Text, View } from 'react-native';
import Screen from '../../components/Screen';
import SectionTitle from '../../components/SectionTitle';
import { COLORS } from '../../constants/colors';

const features = [
  {
    icon: '↗',
    title: 'Portfolio Generation',
    description:
      'Build an allocation across conservative investments, large-cap, mid-cap, small-cap and land categories.',
  },
  {
    icon: '▥',
    title: 'Portfolio Breakdown',
    description:
      'Review invested amounts, projected values, gains, estimated tax and net values by category.',
  },
];

export default function PlannerScreen() {
  return (
    <Screen contentStyle={styles.tabContent}>
      <SectionTitle
        title="Investments"
        subtitle="Plan and review your investment portfolio separately from calculators."
      />
      {features.map((feature) => (
        <View key={feature.title} style={styles.card}>
          <Text style={styles.icon}>{feature.icon}</Text>
          <Text style={styles.title}>{feature.title}</Text>
          <Text style={styles.copy}>{feature.description}</Text>
        </View>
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
  disclaimer: {
    color: COLORS.textSecondary,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 8,
  },
});
