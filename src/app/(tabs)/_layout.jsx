import { Tabs } from 'expo-router';
import { COLORS } from '../../constants/colors';

const icons = { index: '⌂', tools: '▦', goals: '◎', planner: '▥' };
export default function TabLayout() {
  return <Tabs screenOptions={({ route }) => ({ headerShown: false, tabBarActiveTintColor: COLORS.primary, tabBarInactiveTintColor: COLORS.textSecondary, tabBarStyle: { backgroundColor: COLORS.surface, borderTopColor: COLORS.border, height: 65, paddingTop: 7, paddingBottom: 8 }, tabBarLabelStyle: { fontSize: 11, fontWeight: '600' } })}>
    <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: ({ color }) => <TabGlyph glyph={icons.index} color={color} /> }} />
    <Tabs.Screen name="tools" options={{ title: 'Calculators', tabBarIcon: ({ color }) => <TabGlyph glyph={icons.calculators} color={color} /> }} />
    <Tabs.Screen name="goals" options={{ title: 'Goals', tabBarIcon: ({ color }) => <TabGlyph glyph={icons.goals} color={color} /> }} />
    <Tabs.Screen name="planner" options={{ title: 'Planner', tabBarIcon: ({ color }) => <TabGlyph glyph={icons.planner} color={color} /> }} />
  </Tabs>;
}
function TabGlyph({ glyph, color }) { const { Text } = require('react-native'); return <Text style={{ color, fontSize: 22, fontWeight: '700' }}>{glyph}</Text>; }
