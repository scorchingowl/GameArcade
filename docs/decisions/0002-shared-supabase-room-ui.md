# ADR 0002: Shared room interface with Supabase realtime

- Status: Accepted
- Date: 2026-12-25

## Context
Pong, Stoneward and Hexwild each need online room creation and joining. Maintaining separate room interfaces and connection flows would cause duplicated code and inconsistent behaviour.

## Decision
Use `room-ui.js` as the shared room creation/join interface and Supabase realtime as the browser-side transport for online sessions. Game-specific rules and rendering remain in their own page files; shared room concerns should not be reimplemented independently in each game.

Only the Supabase publishable key may be used in browser code. Service-role credentials and database passwords must never be placed in the repository or client bundle.

## Consequences
- Changes to the shared room UI can affect every game and must be checked across game pages.
- Game-specific state still needs explicit, predictable synchronisation contracts.
- Local play should remain usable when online services are unavailable.
- Any change to room schema, synchronisation or security assumptions requires a new ADR and regression tests.

## Alternatives considered
- Separate room UI and connection code per game: rejected because it duplicates behaviour and makes fixes inconsistent.
- A custom game server: not required for the current hosting model and would add operational complexity.
