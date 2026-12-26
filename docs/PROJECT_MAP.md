# Project map

This document is the fast orientation guide for Scorched Owl Arcade. Read it before making a change that spans more than one file.

## Search discovery and public-room flow

Snaky Dragons and Letter Magnets are separate indexable game pages. Their canonical URLs, Open Graph/Twitter metadata and VideoGame JSON-LD describe each game; `sitemap.xml` lists both. Their public lobbies and realtime room channels are namespaced separately so random matchmaking cannot mix game types. Spectators do not consume the ten player places; hosts approve explicit play requests. Presence reconciliation releases places when participants leave, and returning Snaky Dragons players are reactivated with the room and session scores intact. Quickplay joins an available public room or creates a new public one.

## Runtime architecture

The site is deliberately simple: separate HTML pages with page-local CSS and JavaScript, plus a shared JavaScript file for online-room UI. GitHub Pages serves the files directly; there is no application server or front-end framework.

```text
index.html
  ├── pong.html       Pong rules, rendering, local controls, online game sync
  ├── goldshunt.html       GoldShunt board, turn state, facing, movement and pushes
  ├── hive.html       Hexwild board, placement, movement and expansion powers
  ├── letter-magnets.html + letter-magnets.js  Shared draggable letter board, private rooms and public matchmaking
  └── snake-coins.html + snake-coins.js  Snaky Dragons multiplayer Chinese-dragon treasure arena, chest collection, private/public rooms and session leaderboard

room-ui.js            Shared room creation/join interface
Supabase              Realtime room transport and shared game state
.github/workflows/
  └── deploy.yml      Validation → mobile browser tests → Pages deploy → live verification
tests/
  └── browser-smoke.test.cjs
```

## Where to make common changes

| Change requested | Start here | Also inspect |
|---|---|---|
| Home page, navigation, game cards | `index.html` | mobile browser tests |
| Pong movement, collision, score, spin | `pong.html` | Pong browser tests; online sync |
| GoldShunt selection, facing, move/push, turn | `goldshunt.html` | GoldShunt tests; rule help text |
| Hexwild placement, movement, special powers | `hive.html` | Hive tests; rules/help text |
| Letter magnets and public/private rooms | `letter-magnets.html`, `letter-magnets.js` | mobile browser tests; Supabase Realtime |
| Snaky Dragons dragon rendering, movement, scoring, collisions and rooms | `snake-coins.html`, `snake-coins.js` | mobile browser tests; two-browser room tests |
| Room creation/joining shared by games | `room-ui.js` | all game pages and online tests |
| Deployment or validation | `.github/workflows/deploy.yml` | `tests/browser-smoke.test.cjs` |

## Important product behaviour

### Pong
- Local two-player play is supported.
- Touch controls must allow both players to move simultaneously; preserve independent pointer tracking.
- Online play must continue to synchronise paddle movement and game state.
- Treat collision and spin physics as game logic, not cosmetic UI. Add regression tests for changes.

### GoldShunt (Siam-inspired)
- The board is 5×5 and contains three gold nuggets.
- Dwarves and cowboys have a facing direction; pushing depends on the direction and strength of the pushing line.
- Current interaction intent: the first tap selects an animal; the second tap rotates it clockwise, and further taps continue rotating that same piece. Press and hold, drag, then release to move; direction arrows can set facing.
- Newly deployed reserve animals face inward by default unless the player chooses a direction. The deployed piece can still be rotated before End Turn.
- One action is allowed per turn. Repeated facing changes apply only to the same piece and remain part of that action; after moving or deploying, that piece may still be rotated before End Turn. Do not allow a second move, a second piece, or rotation as part of a push.
- Undo Turn reverses the uncommitted turn, not merely the most recent action.

### Hexwild (Hive-inspired)
- Preserve legal movement, hive connectivity, stacking and expansion-piece powers.
- Queen Bee placement is allowed on the first turn but must occur by the fourth turn.
- Pillbug lift and Mosquito-copying-Pillbug restrictions are deliberate and require careful regression testing.
- Selection, legal destination, special-action mode and cancellation should remain visually distinct.

### Snaky Dragons
- Players have distinct dragon colours; dragons are rendered with horns, whiskers and scaled bodies. Normal and rare gold chests score one and three points respectively.
- Blue speed powerups grant a temporary five-second boost; red mine powerups arm one automatically dropped mine behind the dragon. Any dragon touching a mine dies, including its owner.
- Deaths show a short burst animation. Self-collision checks include the tail whenever it does not vacate on that move; collisions also check players between movement ticks.
- Host-authoritative simulation keeps movement, collisions, powerups, mine placement and respawns consistent across clients.
- A snake starts at three segments and can gain at most three additional segments.
- Death resets current score but preserves the player's session high score; respawn delay is five seconds.
- Leaderboard order is current score, then session high score. Rooms are temporary and support up to ten players.

### Letter Magnets
- Free-form shared board; participants can add, move and remove any letter magnet.
- Private invite-code rooms and hostable/discoverable public rooms support up to ten simultaneous people.
- Public rooms are listed through Supabase Realtime presence; room boards are ephemeral and not persisted.

## Shared online play
- `room-ui.js` is a shared dependency; do not duplicate room UI separately inside each game.
- Supabase is used for online room/realtime functionality. Browser code must use only the publishable key.
- A change to shared room handling should be tested on at least two game pages and with two browser clients where the test suite supports it.

## Test and release sequence

The GitHub Actions workflow is the release gate. It validates the game JavaScript, runs real-browser mobile tests, deploys GitHub Pages and verifies the published site in a mobile browser.

A successful local/static syntax check is not enough. Report a change as live only when the latest workflow for the latest commit has completed successfully, including the published-site verification step.

## Adding a new game

1. Add a separate page with mobile-first controls and clear rules/help.
2. Reuse the shared navigation and room UI conventions.
3. Add the page to `index.html`.
4. Add browser smoke tests for initial render and a meaningful legal action.
5. Verify local and online play if multiplayer is supported.
6. Add/update an ADR if the new game requires a new architectural pattern or shared system.


GoldShunt interaction: legal movement, push, and deployment destinations are highlighted on the board. Tapping a valid empty edge square deploys directly from reserve without requiring the reserve button. Undo Move restores the complete pre-action position until End Turn; after a turn is ended, Undo Last Turn restores the previous turn.


### GoldShunt icon orientation
- Character artwork faces opposite the board movement direction: up uses a 180° rotation (upside down), right uses 270°, down uses 0°, and left uses 90°. Board arrows and movement directions remain unchanged.

GoldShunt controls: team reserves and direction controls live in the collapsed-by-default “Manual controls” panel (id `manual-controls`). Undo, Return to reserve, and End turn appear below the board in that order. Tapping a friendly piece once selects it; tapping it again rotates it clockwise. A press-and-hold continues to support movement.


GoldShunt homepage art: the game wheel and card preview use larger, bolder character portraits, identifying the dwarf with a lit mining helmet and full beard and the cowboy with a sweeping hat and red neckerchief.


## Security and abuse-resilience

See [SECURITY.md](../SECURITY.md) for the current trust boundaries, Supabase dashboard checklist, DDoS/rate-limit responsibilities and incident response. The browser uses only the Supabase publishable key; public Realtime room messages must be treated as untrusted. Weekly GitHub Actions dependency updates are configured in .github/dependabot.yml.


## Privacy and advertising

`analytics-consent.js` provides a staged, first-visit privacy introduction on every page. The first screen explains the site's planned unobtrusive advertising; the second screen asks separately about optional GA4 analytics. The visitor's analytics choice and onboarding completion are saved in browser local storage so a rejection does not trigger the prompt on every page load. The persistent **Privacy & cookies** footer link reopens analytics settings.

Advertising consent is deliberately not collected by this custom UI. No ads are served until the owner installs Google's certified Funding Choices/CMP, configures the AdSense publisher ID and sets the explicit CMP readiness gate. The CMP must present its own advertising accept/reject controls and allow rejection without blocking gameplay.

Before enabling AdSense, block these sensitive categories at site level: **Politics**, **Reference to sex**, **Sexual and reproductive health**, and **Dating**. Also block **Apparel → Swimwear** and **Apparel → Underwear** in general categories. Review creatives in the Ad Review Centre and block individual advertisers/ads as needed. Google classifies ads automatically but states that it cannot guarantee every related ad will be blocked; category controls reduce risk but do not provide a perfect NSFW filter. See [Google's sensitive category controls](https://support.google.com/adsense/answer/164131?hl=en-GB) and [brand-safety guide](https://support.google.com/adsense/answer/180609?hl=en-GB).
