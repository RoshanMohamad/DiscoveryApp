import { signedIn, signedOut, type AuthUser } from '../auth/authSlice';
import {
  favouriteAdded,
  favouriteRemoved,
  favouritesReducer,
  favouriteToggled,
  type FavouritesState,
} from './favouritesSlice';
import { selectFavouriteCodes, selectIsFavourite } from './selectors';

const user = (username: string): AuthUser => ({
  id: 1,
  username,
  firstName: 'Test',
  lastName: 'User',
});

/** Signed in as emilys with the given list. */
const as = (codes: string[]): FavouritesState => ({
  byUser: { emilys: codes },
  activeUser: 'emilys',
});

const codesOf = (state: FavouritesState) =>
  selectFavouriteCodes({ favourites: state });

describe('favouritesSlice', () => {
  it('adds a country', () => {
    expect(codesOf(favouritesReducer(as([]), favouriteAdded('LKA')))).toEqual([
      'LKA',
    ]);
  });

  it('never stores the same country twice', () => {
    let state = favouritesReducer(as([]), favouriteAdded('LKA'));
    state = favouritesReducer(state, favouriteAdded('LKA'));
    expect(codesOf(state)).toEqual(['LKA']);
  });

  it('removes a country and ignores codes that are not saved', () => {
    const state = as(['LKA', 'JPN']);
    expect(codesOf(favouritesReducer(state, favouriteRemoved('LKA')))).toEqual([
      'JPN',
    ]);
    expect(codesOf(favouritesReducer(state, favouriteRemoved('FRA')))).toEqual([
      'LKA',
      'JPN',
    ]);
  });

  it('toggles on, then off', () => {
    const on = favouritesReducer(as([]), favouriteToggled('LKA'));
    expect(codesOf(on)).toEqual(['LKA']);
    const off = favouritesReducer(on, favouriteToggled('LKA'));
    expect(codesOf(off)).toEqual([]);
  });

  it('keeps insertion order and does not mutate the previous state', () => {
    const before = as(['LKA']);
    const after = favouritesReducer(before, favouriteAdded('JPN'));
    expect(codesOf(after)).toEqual(['LKA', 'JPN']);
    expect(codesOf(before)).toEqual(['LKA']);
  });

  it('keeps a separate wishlist for each account', () => {
    let state = favouritesReducer(undefined, signedIn(user('emilys')));
    state = favouritesReducer(state, favouriteAdded('LKA'));
    state = favouritesReducer(state, signedOut());
    expect(codesOf(state)).toEqual([]);

    state = favouritesReducer(state, signedIn(user('michaelw')));
    expect(codesOf(state)).toEqual([]);
    state = favouritesReducer(state, favouriteAdded('JPN'));
    state = favouritesReducer(state, signedOut());

    state = favouritesReducer(state, signedIn(user('emilys')));
    expect(codesOf(state)).toEqual(['LKA']);
  });

  it('ignores changes while signed out', () => {
    const state = favouritesReducer(undefined, favouriteAdded('LKA'));
    expect(state.byUser).toEqual({});
  });

  it('selectors read the signed-in user’s codes', () => {
    const state = { favourites: as(['LKA']) };
    expect(selectFavouriteCodes(state)).toEqual(['LKA']);
    expect(selectIsFavourite(state, 'LKA')).toBe(true);
    expect(selectIsFavourite(state, 'JPN')).toBe(false);
  });
});
