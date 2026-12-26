# ADR 0004: Letter Magnets rooms and public matchmaking

- Status: Accepted
- Date: 2026-12-26

## Context
Letter Magnets is a shared, free-form board rather than a turn-based two-player game. It needs private invitations and a public way for strangers to find an open board, with a maximum of ten simultaneous participants.

## Decision
Use Supabase Realtime channels and presence for temporary room membership and live magnet-state broadcasts. Private rooms use six-character invite codes. Public hosts advertise their room code in a shared public-lobby presence channel; random joiners select an advertised room and request admission from its host. The host admits participants up to ten, including itself. Magnet positions are shared as room broadcasts. The board is ephemeral and is not persisted after the room ends.

## Consequences
- A public room is discoverable while its host remains connected and advertises it.
- The host makes admission decisions and the client UI displays the ten-person cap.
- Realtime presence is used for active membership; this is not a durable reservation or database-backed queue.
- A room closes to new discovery when its host disconnects. Existing participants lose the shared session when the channel ends.
- The browser uses only the existing Supabase publishable key; no service-role secret is added.

## Alternatives considered
- A single global board: rejected because the user wants private rooms as well as public rooms.
- A custom server and durable room database: rejected for this initial static GitHub Pages implementation because Supabase Realtime already provides the required transport.
