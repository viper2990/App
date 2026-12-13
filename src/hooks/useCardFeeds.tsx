import {getCombinedCardFeedsFromAllFeeds, getWorkspaceCardFeedsStatus} from '@libs/CardFeedUtils';

import ONYXKEYS from '@src/ONYXKEYS';
import type {CardFeeds, CardFeedsStatusByDomainID, CombinedCardFeed, CombinedCardFeeds, CompanyCardFeedWithDomainID} from '@src/types/onyx';

import type {ResultMetadata} from 'react-native-onyx';

import useFeedKeysWithAssignedCards from './useFeedKeysWithAssignedCards';
import useOnyx from './useOnyx';
import useWorkspaceAccountID from './useWorkspaceAccountID';

/**
 * This is a custom hook that combines workspace and domain card feeds for a given policy.
 *
 * This hook:
 * - Gets all available feeds (ONYXKEYS.COLLECTION.SHARED_NVP_PRIVATE_DOMAIN_MEMBER) from Onyx.
 * - Extracts and compiles card feeds data including only feeds explicitly linked to the policy via `linkedPolicyIDs`.
 *
 * @param policyID - The workspace policyID to filter and construct card feeds for.
 * @returns -
 *   A tuple containing:
 *     1. Combined workspace and domain card feeds specific to the given policyID (or `undefined` if unavailable).
 *     2. The result metadata from the Onyx collection fetch.
 *     3. Card feeds specific to the given policyID (or `undefined` if unavailable).
 *     4. Card feed status by domain ID.
 *     5. Workspace account ID for the policy.
 */
const useCardFeeds = (policyID: string | undefined): [CombinedCardFeeds | undefined, ResultMetadata, CardFeeds | undefined, CardFeedsStatusByDomainID, number] => {
    const workspaceAccountID = useWorkspaceAccountID(policyID);
    const [allFeeds, allFeedsResult] = useOnyx(ONYXKEYS.COLLECTION.SHARED_NVP_PRIVATE_DOMAIN_MEMBER);
    const feedKeysWithCards = useFeedKeysWithAssignedCards();
    const defaultFeed = allFeeds?.[`${ONYXKEYS.COLLECTION.SHARED_NVP_PRIVATE_DOMAIN_MEMBER}${workspaceAccountID}`];

    let workspaceFeeds: CombinedCardFeeds | undefined;
    if (policyID && allFeeds) {
        // `policyID` is stable for this hook invocation, so uppercase it once instead of per feed evaluation.
        const upperPolicyID = policyID.toUpperCase();
        const shouldIncludeFeedPredicate = (combinedCardFeed: CombinedCardFeed) => {
            // A domain-level company card feed is available on this workspace only when it is explicitly linked to
            // the policy via `linkedPolicyIDs`. Unlinked feeds must not be treated as workspace feeds just because
            // they share a domain; they stay discoverable through the "From other workspaces" selector instead.
            // Linked policy IDs can differ in casing, so compare case-insensitively. This keeps the "available"
            // list aligned with the case-insensitive "From other workspaces" check in useOtherFeedsForFeedSelector,
            // so a case-mismatched linked feed isn't dropped from both lists and lost.
            return (combinedCardFeed?.linkedPolicyIDs?.filter(Boolean) ?? []).some((linkedPolicyID) => linkedPolicyID.toUpperCase() === upperPolicyID);
        };
        workspaceFeeds = getCombinedCardFeedsFromAllFeeds(allFeeds, shouldIncludeFeedPredicate, feedKeysWithCards);
    }

    const workspaceCardFeedsStatus = getWorkspaceCardFeedsStatus(allFeeds);

    return [workspaceFeeds, allFeedsResult, defaultFeed, workspaceCardFeedsStatus, workspaceAccountID];
};

export default useCardFeeds;
export type {CombinedCardFeeds, CompanyCardFeedWithDomainID, CombinedCardFeed};
