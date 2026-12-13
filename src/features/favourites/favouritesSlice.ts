import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { signedIn, signedOut } from '../auth/authSlice';

export type FavouritesState = {
  /**
   * Each account's wishlist, keyed by username. Values are ISO alpha-3 codes
   * in the order they were added, never duplicated.
   */
  byUser: Record<string, string[]>;
  /** Whose list the add/remove/toggle actions edit. Null while signed out. */
  activeUser: string | null;
};

const initialState: FavouritesState = { byUser: {}, activeUser: null };

/** The signed-in user's list, created on first write. Null when signed out. */
const activeList = (state: FavouritesState): string[] | null => {
  if (state.activeUser === null) {
    return null;
  }
  state.byUser[state.activeUser] ??= [];
  return state.byUser[state.activeUser];
};

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    favouriteAdded: (state, action: PayloadAction<string>) => {
      const codes = activeList(state);
      if (codes && !codes.includes(action.payload)) {
        codes.push(action.payload);
      }
    },
    favouriteRemoved: (state, action: PayloadAction<string>) => {
      const codes = activeList(state);
      if (codes) {
        const index = codes.indexOf(action.payload);
        if (index !== -1) {
          codes.splice(index, 1);
        }
      }
    },
    favouriteToggled: (state, action: PayloadAction<string>) => {
      const codes = activeList(state);
      if (!codes) {
        return;
      }
      const index = codes.indexOf(action.payload);
      if (index === -1) {
        codes.push(action.payload);
      } else {
        codes.splice(index, 1);
      }
    },
  },
  // Follow the auth slice so each account only ever sees its own wishlist.
  extraReducers: builder => {
    builder
      .addCase(signedIn, (state, action) => {
        state.activeUser = action.payload.username;
      })
      .addCase(signedOut, state => {
        state.activeUser = null;
      });
  },
});

export const { favouriteAdded, favouriteRemoved, favouriteToggled } =
  favouritesSlice.actions;
export const favouritesReducer = favouritesSlice.reducer;
