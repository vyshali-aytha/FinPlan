import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';
import Screen from '../../components/Screen';
import SectionTitle from '../../components/SectionTitle';
import { COLORS } from '../../constants/colors';

const features = [
  {
    icon: '◎',
    title: 'Purpose / Wish Planning',
    description:
      'Plan a specific purpose or wish by estimating its future cost and target date.',
    href: '/goals/purpose-wish',
  },
  {
    icon: '✦',
    title: 'Retirement Planning',
    description:
      'Organize retirement assumptions and understand the amount needed for later life.',
    href: '/goals/retirement',
  },
  {
    icon: '◇',
    title: 'Savings Goals',
    description:
      'Set a target amount and timeframe, then plan regular savings toward it.',
    href: '/goals/savings-goals',
  },
];

export default function GoalsScreen() {
  const router = useRouter();

  return (
    <Screen safeAreaTop safeAreaBottom={false} contentStyle={styles.tabContent}>
      <SectionTitle
        title="Goals"
        subtitle="Organize the financial purposes that matter to you."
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
