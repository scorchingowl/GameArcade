# ADR 0005: Snake Coins authoritative room simulation

- Status: Accepted
- Date: 2026-12-26

## Context
Snake Coins needs simultaneous movement, collisions, coin collection, respawn timers and a consistent leaderboard across up to ten browsers. GitHub Pages has no application server, and Letter Magnets already uses Supabase Realtime presence and broadcast for private invite-code rooms and a public lobby.

## Decision
Reuse Letter Magnets room naming, invite-code and public-lobby conventions. The room host is the authoritative simulation client: it advances every snake, resolves collisions and coin pickups, applies five-second respawns, and broadcasts snapshots. Guests send directional input and render host snapshots. Each player record keeps a current score and session high score; death resets only the current score. A snake begins at three segments and can gain at most three additional segments. The leaderboard sorts by current score, then session high score.

## Consequences
All players see one consistent simulation without a dedicated game server. The host must remain connected for the room to continue, and host-authoritative simulation is suitable for a casual game rather than a cheat-resistant competitive service. Session scores are temporary and disappear when the room ends.

## Alternatives considered
- Independent client simulations: rejected because timing and collision outcomes can diverge between browsers.
- A server-side game service: rejected for this static GitHub Pages project because it adds infrastructure and operational complexity.
