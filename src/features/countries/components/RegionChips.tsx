import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet } from 'react-native';
import Feather from '@react-native-vector-icons/feather';
import LinearGradient from 'react-native-linear-gradient';
import { useTheme, type Theme } from '../../../theme';
import { AppText } from '../../../shared/components/AppText';
import { ALL_REGIONS, iconForRegion } from '../regionIcons';

type Props = {
  regions: string[];
  selected: string;
  onSelect: (region: string) => void;
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    // RN ScrollViews shrink by default, which would clip the chips' labels.
    scroller: { flexGrow: 0, flexShrink: 0 },
    row: {
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.sm,
    },
    chip: {
      minWidth: theme.minTouchSize + theme.spacing.md,
      minHeight: theme.minTouchSize + theme.spacing.md,
      marginRight: theme.spacing.sm,
      paddingHorizontal: theme.spacing.sm,
      borderRadius: theme.radius.md,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing.xs,
      overflow: 'hidden',
    },
    // Selected chip: brand gradient (drawn behind the label) plus a soft glow.
    selected: {
      borderColor: theme.colors.primary,
      shadowColor: theme.colors.primary,
      shadowOpacity: 0.6,
      shadowRadius: 10,
      elevation: 6,
    },
    unselected: {
      backgroundColor: theme.colors.glass,
      borderColor: theme.colors.glassBorder,
    },
    gradient: StyleSheet.absoluteFill,
  });

/** Horizontal region filter ("All" + one chip per region found in the data). */
export const RegionChips = ({ regions, selected, onSelect }: Props) => {
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
      style={styles.scroller}
    >
      {[ALL_REGIONS, ...regions].map(region => {
        const isSelected = region === selected;
        const tint = isSelected
          ? theme.colors.textOnPrimary
          : theme.colors.textMuted;
        return (
          <Pressable
            key={region}
            accessibilityRole="button"
            accessibilityLabel={`Filter by ${region}`}
            accessibilityState={{ selected: isSelected }}
            onPress={() => onSelect(region)}
            style={[
              styles.chip,
              isSelected ? styles.selected : styles.unselected,
            ]}
          >
            {isSelected ? (
              <LinearGradient
                colors={[...theme.gradients.primary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.gradient}
                pointerEvents="none"
              />
            ) : null}
            <Feather
              name={iconForRegion(region)}
              size={theme.iconSize.md}
              color={tint}
            />
            <AppText variant="caption" style={{ color: tint }}>
              {region}
            </AppText>
          </Pressable>
        );
      })}
    </ScrollView>
  );
};
