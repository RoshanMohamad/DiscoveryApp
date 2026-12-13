import React from 'react';
import { fireEvent, screen } from '@testing-library/react-native';
import { makeTestStore } from '../../../test/makeTestStore';
import { renderWithStore } from '../../../test/renderWithStore';
import { signedIn } from '../../auth/authSlice';
import { favouriteAdded } from '../favouritesSlice';
import { selectFavouriteCodes } from '../selectors';

const emily = { id: 1, username: 'emilys', firstName: 'Emily', lastName: 'J' };
import { FavouriteButton } from './FavouriteButton';

describe('FavouriteButton', () => {
  it('toggles the country in the store and updates its label', async () => {
    const store = makeTestStore();
    store.dispatch(signedIn(emily));
    await renderWithStore(
      <FavouriteButton code="LKA" name="Sri Lanka" />,
      store,
    );

    await fireEvent.press(screen.getByLabelText('Add Sri Lanka to favourites'));
    expect(selectFavouriteCodes(store.getState())).toEqual(['LKA']);

    await fireEvent.press(
      await screen.findByLabelText('Remove Sri Lanka from favourites'),
    );
    expect(selectFavouriteCodes(store.getState())).toEqual([]);
    expect(
      await screen.findByLabelText('Add Sri Lanka to favourites'),
    ).toBeTruthy();
  });

  it('starts selected when the country is already a favourite', async () => {
    const store = makeTestStore();
    store.dispatch(signedIn(emily));
    store.dispatch(favouriteAdded('LKA'));
    await renderWithStore(
      <FavouriteButton code="LKA" name="Sri Lanka" />,
      store,
    );
    expect(
      screen.getByLabelText('Remove Sri Lanka from favourites'),
    ).toBeTruthy();
  });
});
