import React from 'react';
import { StyleSheet, type ImageSourcePropType } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { HeroBackground } from './HeroBackground';

type Props = {
  /** Night-sky photo behind everything. */
  source: ImageSourcePropType;
  children: React.ReactNode;
};

const styles = StyleSheet.create({
  root: { flex: 1 },
});

// Deep forest wash so the stars stay visible but text and glass fields read
// clearly. Fixed colours on purpose (photo treatment, not UI).
const FOREST_SCRIM = [
  'rgba(6, 20, 13, 0.82)',
  'rgba(10, 32, 22, 0.66)',
  'rgba(10, 32, 22, 0.2)',
] as const;

/** Auth screens backdrop: starry night photo under a forest-green wash. Children scroll over it. */
export const AuthBackdrop = ({ source, children }: Props) => (
  <HeroBackground source={source} style={styles.root}>
    <LinearGradient
      colors={[...FOREST_SCRIM]}
      locations={[0, 0.55, 1]}
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
    />
    {children}
  </HeroBackground>
);
