# Content contract — draft 1

A content pack declares pages, activities and narrative. The runtime interprets a finite vocabulary of predicates and effects. Never execute arbitrary code embedded in JSON. The existing battle resolver remains a separate engine. The schema is an initial design sample, not a complete implementation contract.

## Boundaries
- Page: stable ID, title, opening narrative, kind, ordered activities.
- Activity: stable ID, narrative stages, alternative variants.
- Variant: independent eligibility, time policy, cost, ordered effects. Alternatives are OR; conditions use explicit all/any/not.
- Engine owns state, validation, selections, candidate availability, random results, atomic commits, timing, save migrations and feedback. Presentation derives requirements/rewards from the same rules; narrative must not be parsed as mechanics.
- Use stable identifiers for page/activity/variant/outcome; display strings may change. Keep localization independently editable when needed.
- Encounters and canonical card definitions will have separate versioned contracts. Reference them, do not duplicate battle rules.

## Required before freezing
Expand predicate-specific argument schemas, card filters distinct from party predicates, independent bonuses, optional payments, bounded repeated actions, dice choice and pending continuations, sacrifice, visit limits, status-dependent battle outcomes, encounter ownership, and outcome-to-narrative references. Define all ordering and rounding semantics. Reject unknown operators and invalid references. This sample does not yet cover those operations or guarantee runtime compatibility.

## Migration and verification
1. Preserve and identify the actual latest playable baseline; do not substitute older source.
2. Export existing declarations and narrative without changing behavior. Prefer a compatibility adapter over rewriting the resolver.
3. Validate schema, unique IDs, start page, destinations, encounter references, dice coverage, outcome keys and resource invariants.
4. Compare old/new eligibility, candidates, costs, rewards, time, navigation and seeded outcomes over equivalent states. Test invalid commits, locked and active popups, and saves. Verify all supported pages and activities in browser.
5. Only after parity, extend the contract for remaining content. Keep changes small and versioned.
6. Deploy tested builds via GitHub Pages only after publication scope is approved. The site and client-side files are publicly readable when published to public Pages.
