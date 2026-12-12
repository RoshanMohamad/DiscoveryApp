import {
  getGenericPassword,
  resetGenericPassword,
  setGenericPassword,
} from 'react-native-keychain';

/**
 * Accounts created on this phone via the Register screen. DummyJSON can't
 * store new users, so we keep them here. They hold a password, so they live in
 * the OS Keychain/Keystore (encrypted), never in Redux, MMKV or AsyncStorage.
 */
const KEYCHAIN_SERVICE = 'passport.auth.localAccounts';
const KEYCHAIN_USERNAME = 'accounts';

export type LocalAccount = {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  password: string;
};

/** What the rest of the app may see: the account without its password. */
export type LocalProfile = Omit<LocalAccount, 'password' | 'email'>;

export type NewLocalAccount = Omit<LocalAccount, 'id'>;

export class UsernameTakenError extends Error {
  constructor() {
    super('That username is already taken.');
    this.name = 'UsernameTakenError';
  }
}

/** Usernames are case-insensitive: "Roshan" and "roshan" are the same account. */
const normalise = (username: string): string => username.trim().toLowerCase();

const readAll = async (): Promise<LocalAccount[]> => {
  const entry = await getGenericPassword({ service: KEYCHAIN_SERVICE });
  if (!entry) {
    return [];
  }
  try {
    const parsed: unknown = JSON.parse(entry.password);
    return Array.isArray(parsed) ? (parsed as LocalAccount[]) : [];
  } catch {
    // Corrupt entry: treat as "no accounts".
    return [];
  }
};

const writeAll = async (accounts: LocalAccount[]): Promise<void> => {
  await setGenericPassword(KEYCHAIN_USERNAME, JSON.stringify(accounts), {
    service: KEYCHAIN_SERVICE,
  });
};

/**
 * Accounts registered before the form greeted people by username were saved
 * with the placeholder name "Passport Traveller". Show the username for those
 * too, so older accounts don't keep greeting "Hello, Passport".
 */
const LEGACY_FIRST_NAME = 'Passport';
const LEGACY_LAST_NAME = 'Traveller';

const toProfile = ({
  id,
  username,
  firstName,
  lastName,
}: LocalAccount): LocalProfile => {
  const isLegacyPlaceholder =
    firstName === LEGACY_FIRST_NAME && lastName === LEGACY_LAST_NAME;
  return {
    id,
    username,
    firstName: isLegacyPlaceholder ? username : firstName,
    lastName: isLegacyPlaceholder ? '' : lastName,
  };
};

export const registerLocalAccount = async (
  values: NewLocalAccount,
): Promise<LocalProfile> => {
  const accounts = await readAll();
  const key = normalise(values.username);
  if (accounts.some(a => normalise(a.username) === key)) {
    throw new UsernameTakenError();
  }
  const account: LocalAccount = {
    ...values,
    username: values.username.trim(),
    // Timestamps are unique per phone and never clash with DummyJSON ids (1-208).
    id: Date.now(),
  };
  await writeAll([...accounts, account]);
  return toProfile(account);
};

export const hasLocalAccount = async (username: string): Promise<boolean> => {
  const key = normalise(username);
  return (await readAll()).some(a => normalise(a.username) === key);
};

/** Returns the profile when username + password match, otherwise null. */
export const verifyLocalAccount = async (
  username: string,
  password: string,
): Promise<LocalProfile | null> => {
  const key = normalise(username);
  const match = (await readAll()).find(
    a => normalise(a.username) === key && a.password === password,
  );
  return match ? toProfile(match) : null;
};

export const getLocalProfile = async (
  username: string,
): Promise<LocalProfile | null> => {
  const key = normalise(username);
  const match = (await readAll()).find(a => normalise(a.username) === key);
  return match ? toProfile(match) : null;
};

/** Test helper / "delete everything" hook. Logout does NOT call this. */
export const clearLocalAccounts = async (): Promise<void> => {
  await resetGenericPassword({ service: KEYCHAIN_SERVICE });
};
