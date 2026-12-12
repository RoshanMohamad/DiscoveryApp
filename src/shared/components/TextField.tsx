import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type TextInputFocusEvent,
  type TextInputProps,
} from 'react-native';
import Feather from '@react-native-vector-icons/feather';
import { useTheme, type Theme } from '../../theme';
import { AppText } from './AppText';
import type { IconName } from './icons';

type Props = TextInputProps & {
  /** Used as the placeholder and the accessibility label. */
  label: string;
  error?: string;
  /** Feather icon shown at the start of the field. */
  icon?: IconName;
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    container: { marginBottom: theme.spacing.md },
    field: {
      minHeight: theme.minTouchSize,
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.colors.glassBorder,
      borderRadius: theme.radius.md,
      paddingHorizontal: theme.spacing.md,
      backgroundColor: theme.colors.glass,
    },
    // Focus highlight: violet edge and a slightly lifted fill. Colours only, so
    // nothing about the layout or native view changes while the user types.
    fieldFocused: {
      borderColor: theme.colors.primary,
      backgroundColor: theme.colors.primaryMuted,
    },
    fieldError: { borderColor: theme.colors.danger },
    icon: { marginRight: theme.spacing.sm },
    input: {
      flex: 1,
      minHeight: theme.minTouchSize,
      color: theme.colors.text,
      ...theme.typography.body,
    },
    toggle: {
      minWidth: theme.minTouchSize,
      minHeight: theme.minTouchSize,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: -theme.spacing.md,
    },
    error: { marginTop: theme.spacing.xs, color: theme.colors.danger },
  });

/** Input with a leading icon, an inline error underneath and a show/hide toggle for passwords. */
export const TextField = ({
  label,
  error,
  icon,
  style,
  secureTextEntry,
  ...rest
}: Props) => {
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const [hidden, setHidden] = useState(true);
  const [focused, setFocused] = useState(false);
  const isPassword = secureTextEntry === true;

  // Keep the latest caller handlers in refs so the handlers we give TextInput
  // never change identity between renders (react-hook-form relies on onBlur).
  const onFocusRef = useRef(rest.onFocus);
  const onBlurRef = useRef(rest.onBlur);
  onFocusRef.current = rest.onFocus;
  onBlurRef.current = rest.onBlur;
  const handleFocus = useCallback((event: TextInputFocusEvent) => {
    setFocused(true);
    onFocusRef.current?.(event);
  }, []);
  const handleBlur = useCallback((event: TextInputFocusEvent) => {
    setFocused(false);
    onBlurRef.current?.(event);
  }, []);

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.field,
          focused ? styles.fieldFocused : null,
          error ? styles.fieldError : null,
        ]}
      >
        {icon ? (
          <Feather
            name={icon}
            size={theme.iconSize.md}
            color={focused ? theme.colors.primary : theme.colors.textMuted}
            style={styles.icon}
          />
        ) : null}
        <TextInput
          accessibilityLabel={label}
          placeholder={label}
          placeholderTextColor={theme.colors.textMuted}
          {...rest}
          onFocus={handleFocus}
          onBlur={handleBlur}
          secureTextEntry={isPassword && hidden}
          style={[styles.input, style]}
        />
        {isPassword ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            onPress={() => setHidden(value => !value)}
            style={styles.toggle}
          >
            <Feather
              name={hidden ? 'eye-off' : 'eye'}
              size={theme.iconSize.md}
              color={theme.colors.textMuted}
            />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <AppText
          variant="caption"
          style={styles.error}
          accessibilityRole="alert"
        >
          {error}
        </AppText>
      ) : null}
    </View>
  );
};
