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
  'rgba(224, 112, 159, 0)',
  'rgba(155, 77, 181, 0.45)',
  'rgba(224, 112, 159, 0.75)',
] as const;

// Deep navy wash so the stars stay visible but text and glass fields read clearly.
const NAVY_SCRIM = [
  'rgba(6, 5, 30, 0.82)',
  'rgba(10, 8, 48, 0.66)',
  'rgba(10, 8, 48, 0.2)',
] as const;

/**
 * Auth screens backdrop: starry night photo, a pink dusk glow rising from the
 * bottom and three mountain ridges in front of it. Children scroll over it.
 */
export const AuthBackdrop = ({ source, children }: Props) => (
  <HeroBackground source={source} style={styles.root}>
    <LinearGradient
      colors={[...NAVY_SCRIM]}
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
          fill="#4A2F94"
          opacity={0.95}
        />
        <Path
          d="M0 178L60 136L120 172L190 118L250 166L310 130L400 172V230H0Z"
          fill="#2A1C6C"
        />
        <Path
          d="M0 204L70 166L140 198L220 160L300 198L360 172L400 192V230H0Z"
          fill="#190F4D"
        />
      </Svg>
    </View>
    {children}
  </HeroBackground>
);
