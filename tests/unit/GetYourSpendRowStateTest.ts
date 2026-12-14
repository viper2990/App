import type {OnyxEntry} from 'react-native-onyx';
import type SearchResults from '@src/types/onyx/SearchResults';
import {YOUR_SPEND_ROW_STATE, getYourSpendRowState} from '@src/pages/home/YourSpendSection/useYourSpendData';

describe('getYourSpendRowState', () => {
    it('returns LOADING for a partial snapshot that has no search payload yet', () => {
        // A snapshot key can land before its `search` member does; reading `.search.count`
        // off it must not throw, it must report LOADING.
        expect(
            getYourSpendRowState({isApplicable: true, isOffline: false, searchResults: {} as OnyxEntry<SearchResults>}),
        ).toBe(YOUR_SPEND_ROW_STATE.LOADING);
    });

    it('returns HIDDEN_EMPTY when the search payload has no results', () => {
        expect(
            getYourSpendRowState({
                isApplicable: true,
                isOffline: false,
                searchResults: {search: {count: 0}} as OnyxEntry<SearchResults>,
            }),
        ).toBe(YOUR_SPEND_ROW_STATE.HIDDEN_EMPTY);
    });

    it('returns READY when the search payload has results', () => {
        expect(
            getYourSpendRowState({
                isApplicable: true,
                isOffline: false,
                searchResults: {search: {count: 3}} as OnyxEntry<SearchResults>,
            }),
        ).toBe(YOUR_SPEND_ROW_STATE.READY);
    });

    it('returns HIDDEN when the row is not applicable', () => {
        expect(
            getYourSpendRowState({isApplicable: false, isOffline: false, searchResults: {search: {count: 3}} as OnyxEntry<SearchResults>}),
        ).toBe(YOUR_SPEND_ROW_STATE.HIDDEN);
    });

    it('returns HIDDEN_EMPTY offline with no snapshot at all', () => {
        expect(getYourSpendRowState({isApplicable: true, isOffline: true, searchResults: undefined})).toBe(YOUR_SPEND_ROW_STATE.HIDDEN_EMPTY);
    });
});