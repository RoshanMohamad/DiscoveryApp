import React from 'react';
import { StyleSheet, View, type ImageSourcePropType } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Svg, { Path } from 'react-native-svg';
import { HeroBackground } from './HeroBackground';

type Props = {
  /** Night-sky photo behind everything. */
  source: ImageSourcePropType;
  children: React.ReactNode;
};

const RIDGES_HEIGHT = 230;
const GLOW_HEIGHT = 380;

const styles = StyleSheet.create({
  root: { flex: 1 },
  glow: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: GLOW_HEIGHT,
  },
  ridges: { position: 'absolute', left: 0, right: 0, bottom: 0 },
});

// Illustration colours are fixed on purpose (artwork, not UI), like the
// twilight scene in HeroBackground.
const GLOW_COLORS = [
  'rgba(214, 164, 104, 0)',
  'rgba(120, 150, 100, 0.40)',
  'rgba(214, 164, 104, 0.70)',
] as const;

// Deep forest wash so the stars stay visible but text and glass fields read clearly.
const FOREST_SCRIM = [
  'rgba(6, 20, 13, 0.82)',
  'rgba(10, 32, 22, 0.66)',
  'rgba(10, 32, 22, 0.2)',
] as const;

/**
 * Auth screens backdrop: starry night photo, a warm sand-coloured glow rising from the
 * bottom and three mountain ridges in front of it. Children scroll over it.
 */
export const AuthBackdrop = ({ source, children }: Props) => (
  <HeroBackground source={source} style={styles.root}>
    <LinearGradient
      colors={[...FOREST_SCRIM]}
      locations={[0, 0.55, 1]}
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
    />
    <LinearGradient
      colors={[...GLOW_COLORS]}
      style={styles.glow}
      pointerEvents="none"
    />
    <View style={styles.ridges} pointerEvents="none">
      <Svg
        width="100%"
        height={RIDGES_HEIGHT}
        viewBox="0 0 400 230"
        preserveAspectRatio="xMidYMax slice"
      >
        <Path
          d="M0 150L50 108L95 140L150 82L210 135L265 92L320 140L370 104L400 124V230H0Z"
          fill="#3D6B4C"
          opacity={0.95}
        />
        <Path
          d="M0 178L60 136L120 172L190 118L250 166L310 130L400 172V230H0Z"
          fill="#244A35"
        />
        <Path
          d="M0 204L70 166L140 198L220 160L300 198L360 172L400 192V230H0Z"
          fill="#123022"
        />
      </Svg>
    </View>
    {children}
  </HeroBackground>
);
