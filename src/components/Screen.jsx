import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../constants/colors';

export default function Screen({
  children,
  contentStyle,
  safeAreaTop = false,
  safeAreaBottom = true,
}) {
  const insets = useSafeAreaInsets();
  const contentPadding = {
    paddingTop: safeAreaTop ? 20 + insets.top : 20,
    paddingBottom: safeAreaBottom ? 36 + insets.bottom : 36,
  };

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[
        styles.content,
        contentPadding,
        contentStyle,
      ]}
      keyboardShouldPersistTaps="handled">
      <View>{children}</View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    paddingHorizontal: 20,
  },
});
