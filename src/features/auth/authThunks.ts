import { createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '../../app/api';
import { ACCESS_TOKEN_MINUTES } from '../../app/config';
import { getErrorMessage } from '../../shared/utils/errors';
import { pendingLinkCleared } from '../share/pendingLinkSlice';
import { authApi } from './authApi';
import {
  restoreFinished,
  signedIn,
  signedOut,
  type AuthUser,
} from './authSlice';
import type { LoginValues, RegisterValues } from './schemas';
import {
  getLocalProfile,
  hasLocalAccount,
  registerLocalAccount,
  verifyLocalAccount,
} from './services/localAccounts';
import { clearTokens, getTokens, saveTokens } from './services/tokenStorage';

/**
 * Sessions for accounts created on this phone have no server tokens. We store
 * a marker instead ("local:<username>") so restoreSession knows to look the
 * profile up locally rather than call /auth/me. It carries no secret.
 */
const LOCAL_TOKEN_PREFIX = 'local:';

/**
 * Register on this phone (DummyJSON can't keep new users). Rejects with a
 * readable message, e.g. when the username already exists.
 */
export const registerAccount = createAsyncThunk<
  void,
  Omit<RegisterValues, 'confirmPassword'>,
  { rejectValue: string }
>('auth/registerAccount', async (values, { rejectWithValue }) => {
  try {
    await registerLocalAccount(values);
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

/**
 * Login flow in one place. Accounts made on this phone are checked first; if
 * the username isn't one of ours we fall through to DummyJSON (emilys etc.).
 * Either way tokens go to the Keychain and only the (non-secret) profile goes
 * to Redux. If any step fails the user stays signed out with a readable message.
 */
export const signIn = createAsyncThunk<
  AuthUser,
  LoginValues,
  { rejectValue: string }
>('auth/signIn', async (values, { dispatch, rejectWithValue }) => {
  try {
    if (await hasLocalAccount(values.username)) {
      const profile = await verifyLocalAccount(
        values.username,
        values.password,
      );
      if (!profile) {
        // A local username never falls through to DummyJSON.
        return rejectWithValue('Invalid credentials');
      }
      await saveTokens({
        accessToken: `${LOCAL_TOKEN_PREFIX}${profile.username}`,
        refreshToken: `${LOCAL_TOKEN_PREFIX}${profile.username}`,
      });
      dispatch(signedIn(profile));
      return profile;
    }

    // track:false keeps the response (it holds the tokens) out of the Redux store.
    const result = await dispatch(
      authApi.endpoints.login.initiate(
        { ...values, expiresInMins: ACCESS_TOKEN_MINUTES },
        { track: false },
      ),
    ).unwrap();

    await saveTokens({
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    });

    const user: AuthUser = {
      id: result.id,
      username: result.username,
      firstName: result.firstName,
      lastName: result.lastName,
      image: result.image,
    };
    dispatch(signedIn(user));
    return user;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

/** A 4xx from the server means "this token is no good", unlike a network blip. */
const isRejected = (error: unknown): boolean =>
  typeof error === 'object' &&
  error !== null &&
  'status' in error &&
  typeof error.status === 'number' &&
  error.status >= 400 &&
  error.status < 500;

/**
 * Runs once at launch: Keychain token -> GET /auth/me. If the access token
 * expired, try one refresh. A rejected session is wiped; a network failure
 * keeps the tokens so the next launch can try again. Always ends by clearing
 * `isRestoring` so the app never hangs on the splash screen.
 */
export const restoreSession = createAsyncThunk<void, void>(
  'auth/restoreSession',
  async (_arg, { dispatch }) => {
    const fetchMe = () =>
      dispatch(
        authApi.endpoints.me.initiate(undefined, { forceRefetch: true }),
      ).unwrap();

    try {
      const stored = await getTokens();
      if (!stored) {
        return;
      }
      if (stored.accessToken.startsWith(LOCAL_TOKEN_PREFIX)) {
        const profile = await getLocalProfile(
          stored.accessToken.slice(LOCAL_TOKEN_PREFIX.length),
        );
        if (profile) {
          dispatch(signedIn(profile));
        } else {
          await clearTokens();
        }
        return;
      }
      let me;
      try {
        me = await fetchMe();
      } catch (error) {
        if (!isRejected(error)) {
          throw error;
        }
        await dispatch(
          authApi.endpoints.refresh.initiate(undefined, { track: false }),
        ).unwrap();
        me = await fetchMe();
      }
      dispatch(
        signedIn({
          id: me.id,
          username: me.username,
          firstName: me.firstName,
          lastName: me.lastName,
          image: me.image,
        }),
      );
    } catch (error) {
      if (isRejected(error)) {
        await clearTokens();
      }
    } finally {
      dispatch(restoreFinished());
    }
  },
);

/** Logout = clear Keychain + reset auth + drop pending link + reset the RTK Query cache. */
export const signOut = createAsyncThunk<void, void>(
  'auth/signOut',
  async (_arg, { dispatch }) => {
    try {
      await clearTokens();
    } finally {
      // Even if the Keychain call fails the user must end up signed out in the UI.
      dispatch(signedOut());
      dispatch(pendingLinkCleared());
      dispatch(api.util.resetApiState());
    }
  },
);
