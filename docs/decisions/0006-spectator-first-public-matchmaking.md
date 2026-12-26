# ADR 0006: Spectator-first public matchmaking

- Status: Accepted
- Date: 2026-12-26

## Context
Snake Coins and Letter Magnets benefit from visitors being able to see an active public game before committing to play. Spectators should not consume the ten available player places, and public matchmaking must not mix the two different game types.

## Decision
Each game has a dedicated public-lobby channel and room-channel namespace. Opening either game page attempts to discover and join a random live public room as a spectator. Spectators receive live state but do not receive a player slot; an explicit play request is admitted by the room host only if fewer than ten players are present. Quickplay joins an available public room as a player, or creates a new public room if none can be joined. Private invite-code rooms remain separate from public matchmaking.

## Consequences
Visitors can preview live play and join when ready. Spectators do not reduce player capacity, and per-game lobby namespaces prevent cross-game room discovery. The host remains responsible for admission, so capacity is coordinated through Supabase Realtime presence and host decisions rather than an atomic server-side reservation.

## Alternatives considered
- Count spectators toward the ten-person limit: rejected because watching would block actual players.
- Use one shared lobby and room namespace: rejected because game-specific room protocols could be confused.
- Automatically create a public game when a visitor opens a page: rejected because spectators should observe an existing game without spawning a new one; Quickplay is the explicit create-or-join action.
