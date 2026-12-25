# Scorched Owl Arcade — contributor guide

Read this file before changing code. It is the shared source of truth for AI coding assistants and human contributors.

## Project at a glance
- A small, static, mobile-first board-game website hosted on GitHub Pages.
- Production URL: https://scorchingowl.github.io/GameArcade/
- Repository: https://github.com/scorchingowl/GameArcade
- There is no application framework or bundler for the game pages. Keep changes compatible with static GitHub Pages hosting.
- The site is an independent adaptation; do not imply affiliation with the original publishers of the games.

## File map
- `index.html`: home page and game navigation.
- `pong.html`: Pong game, local two-player controls and online play.
- `siam.html`: Stoneward (Siam-inspired) game, board state, move/push rules and interaction controls.
- `hive.html`: Hexwild (Hive-inspired) game, piece movement, placement and special powers.
- `room-ui.js`: shared online-room interface used by game pages.
- `browser-test.html`: browser test/support page; do not link it from normal navigation.
- `tests/browser-smoke.test.cjs`: automated real-browser regression tests.
- `.github/workflows/deploy.yml`: validation, browser tests and GitHub Pages deployment.
- `docs/PROJECT_MAP.md`: architecture and change guide.
- `docs/decisions/`: Architecture Decision Records (ADRs).

## Non-negotiable development rules
1. **Inspect before editing.** Read the relevant page, shared scripts, tests and applicable ADRs before changing behaviour.
2. **Keep changes focused.** Avoid wholesale rewrites, unrelated formatting, or replacing working systems just to make a small improvement.
3. **Preserve game rules.** Do not silently change legal moves, turn order, win conditions, setup, or house rules. If a rule is ambiguous, inspect existing implementation and documented decisions; ask before changing it.
4. **Preserve multiplayer.** Changes to local state, rendering, controls or turn handling must not break Supabase room synchronisation or the shared room UI.
5. **Mobile-first.** Touch targets must be comfortable; gestures must work on touch screens; do not rely on hover, right-click or keyboard-only input. Check narrow phone widths and page scrolling.
6. **Accessible feedback.** Use clear action labels, visible selected/legal states, status messages and appropriate accessible names. Avoid controls that look active when disabled.
7. **Keep the static deployment model.** Use relative asset paths that work under `/GameArcade/`; do not introduce a framework, server requirement, build step or external runtime dependency without recording the decision and updating deployment/tests.
8. **Never expose secrets.** The browser may contain only the intended Supabase publishable key. Never request, add, log or commit service-role keys, database passwords or other secrets.
9. **Tests are part of the change.** Update/add regression tests for changed behaviour. Do not weaken or delete a test simply to get a green build; update it only when the intended interaction has genuinely changed.
10. **Do not claim a change is live until deployment and published-site verification both pass.**

## Workflow for every change
1. Identify the requested outcome and affected game/page.
2. Read the relevant code and `docs/PROJECT_MAP.md`; check ADRs in `docs/decisions/`.
3. Identify existing tests and expected behaviour before editing.
4. Make the smallest safe change. Keep game logic separate from presentation changes where practical.
5. Validate JavaScript and run the real mobile-browser tests through GitHub Actions.
6. Inspect failing logs and fix the underlying issue; never assume a green syntax check means the interaction works.
7. Confirm the latest workflow run is successful, including published-site mobile verification, before reporting the change as deployed.
8. Update the project map or add an ADR when architecture, data flow, testing or an important product rule changes.

## Game-specific cautions
- **Pong:** two players must be able to control their paddles simultaneously on touch devices. Preserve pointer-ID tracking and online paddle synchronisation. Physics changes need regression coverage for paddle collisions, spin and scoring.
- **Stoneward:** preserve the 5×5 board, rocks, animal facing, push-strength rules and the project's multi-action-before-End-Turn house rule. Distinguish tapping to turn from press-and-hold/drag to move. Reserve deployment direction defaults and arrow overrides are intentional behaviour.
- **Hexwild:** preserve Hive movement constraints, placement restrictions, connectivity, stacking and expansion powers. The Queen placement deadline and special Pillbug/Mosquito interactions have previously needed careful correction. Do not simplify niche rules without tests.
- **Shared rooms:** `room-ui.js` is shared. Changes here can affect every game; test more than one game and online room flows.

## Documentation conventions
- Record significant technical choices as numbered ADRs in `docs/decisions/`, using the template in `docs/decisions/README.md`.
- ADRs are append-only in spirit: mark an old decision superseded rather than silently rewriting history.
- Keep this guide concise and update it when file layout or core workflow changes.
