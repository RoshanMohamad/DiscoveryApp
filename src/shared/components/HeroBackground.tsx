import React, { useId } from 'react';
import {
  Image,
  StyleSheet,
  View,
  type ImageSourcePropType,
  type ViewProps,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Svg, {
  Circle,
  Defs,
  G,
  Image as SvgImage,
  LinearGradient as SvgGradient,
  Mask,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';
import { useTheme } from '../../theme';

type Props = ViewProps & {
  /** Photo to show. Ignored when `twilight` is set. */
  source?: ImageSourcePropType;
  /** Draw the green twilight mountain scene (vector artwork) instead of a photo. */
  twilight?: boolean;
  /** Darken the photo so text on top stays readable. */
  scrim?: boolean;
  /** Blend the bottom edge into the screen background. */
  fade?: boolean;
};

const styles = StyleSheet.create({
  root: { overflow: 'hidden' },
  fill: StyleSheet.absoluteFill,
  // resizeMode lives in the style on current React Native (the prop is deprecated).
  image: {
    ...StyleSheet.absoluteFill,
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
});

const STARS = [
  [40, 22, 1.4],
  [95, 55, 1],
  [150, 18, 1.2],
  [215, 40, 1.5],
  [270, 14, 1],
  [330, 48, 1.3],
  [372, 24, 1],
] as const;

/**
 * Hand-drawn dusk scene: forest-green sky glowing sand-gold at the horizon with three
 * mountain ridges. Illustration colours are fixed on purpose (artwork, not UI).
 */
const TwilightScene = () => (
  <Svg
    style={styles.fill}
    viewBox="0 0 400 230"
    preserveAspectRatio="xMidYMid slice"
  >
    <Defs>
      <SvgGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <Stop offset="0" stopColor="#0E2419" />
        <Stop offset="0.5" stopColor="#1E4A34" />
        <Stop offset="0.8" stopColor="#5C8A5E" />
        <Stop offset="1" stopColor="#D6A468" />
      </SvgGradient>
    </Defs>
    <Path d="M0 0H400V230H0Z" fill="url(#sky)" />
    {STARS.map(([cx, cy, r]) => (
      <Circle
        key={`${cx}-${cy}`}
        cx={cx}
        cy={cy}
        r={r}
        fill="#FFFFFF"
        opacity={0.8}
      />
    ))}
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
);

/** Where the bottom fade starts, as a fraction of the hero height. */
const FADE_START = 0.55;

/**
 * Photo (and scrim) drawn through an SVG mask that goes from opaque to fully
 * transparent at the bottom. Fading to transparent, rather than to a flat
 * colour, lets whatever is behind the hero (the Screen's gradient) show
 * through, so there is no visible seam where the hero ends.
 */
const FadedPhoto = ({
  source,
  scrim,
  scrimColors,
}: {
  source: ImageSourcePropType;
  scrim: boolean;
  scrimColors: readonly [string, string];
}) => {
  // useId returns ":r0:"-style ids; colons break SVG url(#id) references.
  const id = useId().replace(/:/g, '');
  return (
    <Svg style={styles.fill} width="100%" height="100%">
      <Defs>
        <SvgGradient id={`fade${id}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset={FADE_START} stopColor="#FFFFFF" stopOpacity={1} />
          <Stop offset={1} stopColor="#FFFFFF" stopOpacity={0} />
        </SvgGradient>
        <Mask id={`mask${id}`}>
          <Rect width="100%" height="100%" fill={`url(#fade${id})`} />
        </Mask>
        {scrim ? (
          <SvgGradient id={`scrim${id}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset={0} stopColor={scrimColors[0]} />
            <Stop offset={1} stopColor={scrimColors[1]} />
          </SvgGradient>
        ) : null}
      </Defs>
      <G mask={`url(#mask${id})`}>
        <SvgImage
          href={source}
          width="100%"
          height="100%"
          preserveAspectRatio="xMidYMid slice"
        />
        {scrim ? (
          <Rect width="100%" height="100%" fill={`url(#scrim${id})`} />
        ) : null}
      </G>
    </Svg>
  );
};

/** A photo with optional scrim and bottom fade; children sit on top of it. */
export const HeroBackground = ({
  source,
  twilight = false,
  scrim = false,
  fade = false,
  style,
  children,
  ...rest
}: Props) => {
  const theme = useTheme();
  if (fade && source && !twilight) {
    return (
      <View {...rest} style={[styles.root, style]}>
        <FadedPhoto
          source={source}
          scrim={scrim}
          scrimColors={theme.gradients.scrim}
        />
        {children}
      </View>
    );
  }
  return (
    <View {...rest} style={[styles.root, style]}>
      {twilight || !source ? (
        <TwilightScene />
      ) : (
        <Image
          source={source}
          accessibilityIgnoresInvertColors
          style={styles.image}
        />
      )}
      {scrim ? (
        <LinearGradient
          colors={[...theme.gradients.scrim]}
          style={styles.fill}
          pointerEvents="none"
        />
      ) : null}
      {fade ? (
        <LinearGradient
          colors={[...theme.gradients.fadeToBackground]}
          style={styles.fill}
          pointerEvents="none"
        />
      ) : null}
      {children}
    </View>
  );
};
