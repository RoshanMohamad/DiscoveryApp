import type { FavouritesState } from './favouritesSlice';

type WithFavourites = { favourites: FavouritesState };

/** One shared empty array, so components don't re-render on a new [] each time. */
const NO_CODES: string[] = [];

/** The signed-in user's saved codes (empty when signed out or nothing saved). */
export const selectFavouriteCodes = (state: WithFavourites): string[] => {
  const { activeUser, byUser } = state.favourites;
  return (activeUser !== null && byUser[activeUser]) || NO_CODES;
};

export const selectIsFavourite = (
  state: WithFavourites,
  code: string,
): boolean => selectFavouriteCodes(state).includes(code);
