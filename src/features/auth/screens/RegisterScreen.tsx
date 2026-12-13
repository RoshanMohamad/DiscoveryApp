import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { ROUTES } from '../../../app/navigation/routes';
import type { AuthScreenProps } from '../../../app/navigation/types';
import { images } from '../../../assets/images';
import { Banner } from '../../../shared/components/Banner';
import { HeroBackground } from '../../../shared/components/HeroBackground';
import { useTheme, type Theme } from '../../../theme';
import { useAppDispatch } from '../../../app/hooks';
import { registerAccount } from '../authThunks';
import { AuthHero } from '../components/AuthHero';
import { RegisterForm } from '../components/RegisterForm';
import type { RegisterValues } from '../schemas';

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    background: { flex: 1 },
    content: {
      paddingHorizontal: theme.spacing.lg,
      paddingBottom: theme.spacing.xl,
    },
  });

export const RegisterScreen = ({
  navigation,
}: AuthScreenProps<typeof ROUTES.Register>) => {
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const dispatch = useAppDispatch();
  const [error, setError] = useState<string | null>(null);

  const handleRegister = async ({
    confirmPassword: _confirm,
    ...body
  }: RegisterValues) => {
    setError(null);
    // The form has no name fields, so greet people by their username.
    const result = await dispatch(
      registerAccount({ ...body, firstName: body.username, lastName: '' }),
    );
    if (registerAccount.rejected.match(result)) {
      setError(result.payload ?? 'Could not create the account.');
      return;
    }
    // The account now exists on this phone, so the new user can log in.
    navigation.navigate(ROUTES.Login, { registered: true });
  };

  return (
    <HeroBackground source={images.night} scrim style={styles.background}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <AuthHero
          title="Create Account"
          subtitle="Start building your travel wishlist."
          onBack={() => navigation.goBack()}
        />
        <View style={styles.content}>
          {error ? <Banner kind="error" message={error} /> : null}
          <RegisterForm onSubmit={handleRegister} />
        </View>
      </ScrollView>
    </HeroBackground>
  );
};
