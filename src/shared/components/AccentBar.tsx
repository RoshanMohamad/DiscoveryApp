import React from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useTheme } from '../../theme';

type Props = { style?: StyleProp<ViewStyle> };

const styles = StyleSheet.create({
  bar: { width: 64, height: 4, borderRadius: 999 },
});

/** Short brand-gradient underline used under screen headings. */
export const AccentBar = ({ style }: Props) => {
  const theme = useTheme();
  return (
    <LinearGradient
      colors={[...theme.gradients.primary]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0 }}
      style={[styles.bar, style]}
    />
  );
};
