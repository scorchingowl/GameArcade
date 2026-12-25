# ADR 0003: Mobile-first controls and preservation of game rules

- Status: Accepted
- Date: 2026-12-25

## Context
The games are frequently used on phones and include different interaction models: continuous paddle movement, board-piece selection, facing changes, legal moves and special actions. Control redesigns can accidentally alter game rules or make touch interactions unreliable.

## Decision
Design and test controls for touch screens first, while retaining appropriate keyboard and pointer support. Use visible selection state, legal-destination feedback, clear action prompts, cancellation and accessible status messages. Keep interaction/presentation changes separate from rule-engine changes wherever practical.

Existing game rules and explicitly requested house rules are treated as product requirements. A rule change must be intentional, documented and covered by regression tests.

## Consequences
- Touch targets and gesture behaviour need real mobile-browser testing.
- Simultaneous touch input must be preserved where the game requires it.
- Tests should cover both legal and blocked actions, not merely page loading.
- A control redesign must not silently change turn order, legal moves, win conditions or multiplayer synchronisation.

## Alternatives considered
- Desktop-first controls with mobile adaptations added later: rejected because mobile is a primary usage environment.
- Combining all input, rendering and rule logic into one new shared engine: rejected for now because the games have distinct mechanics and the current architecture is intentionally lightweight.
