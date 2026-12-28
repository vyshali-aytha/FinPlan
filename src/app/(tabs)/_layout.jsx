import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../../constants/colors';

const icons = {
  index: '⌂',
  tools: '▦',
  goals: '◎',
  planner: '↗',
  obligations: '◷',
};

export default function TabLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor: COLORS.border,
          height: 72 + insets.bottom,
          paddingTop: 8,
          paddingBottom: insets.bottom + 10,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '600',
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <TabGlyph glyph={icons.index} color={color} />,
        }}
      />
      <Tabs.Screen
        name="tools"
        options={{
          title: 'Calculators',
          tabBarIcon: ({ color }) => <TabGlyph glyph={icons.tools} color={color} />,
        }}
      />
      <Tabs.Screen
        name="goals"
        options={{
          title: 'Goals',
          tabBarIcon: ({ color }) => <TabGlyph glyph={icons.goals} color={color} />,
        }}
      />
      <Tabs.Screen
        name="planner"
        options={{
          title: 'Investments',
          tabBarIcon: ({ color }) => <TabGlyph glyph={icons.planner} color={color} />,
        }}
      />
      <Tabs.Screen
        name="obligations"
        options={{
          title: 'Obligations',
          tabBarIcon: ({ color }) => (
            <TabGlyph glyph={icons.obligations} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}

function TabGlyph({ glyph, color }) {
  return <Text style={{ color, fontSize: 22, fontWeight: '700' }}>{glyph}</Text>;
}
