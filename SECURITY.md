# Security and abuse-resilience

## Current deployment boundaries

Scorched Owl Games is a static site hosted on GitHub Pages. It has no application server or origin that this repository can configure. The browser uses a Supabase publishable key for Realtime; this key is expected to be public and is not an authentication secret. Never put a Supabase secret/service-role key in browser code or this repository.

The multiplayer implementation currently uses public Realtime channels and client-side room coordination. Room codes, player IDs, host checks and client-side throttles are not security boundaries: a modified client can bypass them. Do not store private or sensitive information in room presence or broadcasts.

## Controls and responsibilities

| Layer | Available protection | Required follow-up |
|---|---|---|
| GitHub Pages | GitHub-managed hosting and platform-level abuse controls | For a custom domain requiring configurable edge rules, put a supported CDN/WAF such as Cloudflare in front of the domain. The default scorchingowl.github.io hostname cannot be proxied through an account-owned Cloudflare zone. |
| Supabase platform | Supabase-managed edge DDoS mitigation and project-level Realtime quotas | Review project Realtime limits, usage alerts and spend caps in the Supabase dashboard. Do not run flood tests against the hosted service. |
| Supabase Realtime | Project-level connection, channel-join, message-rate and payload-size limits | Set conservative project limits appropriate to expected small-group play. These are project-wide safeguards, not per-player authentication or per-IP guarantees. |
| Channel access | Current game channels are public | To enforce private channels, first introduce real user authentication and Realtime Authorization policies on realtime.messages; then disable public channel access. Do not simply flip the setting, because current unauthenticated rooms would stop working. |
| Game messages | Client-side validation and game-specific host logic | Treat every broadcast as untrusted. Validate message type, sender/room membership, payload size, array lengths, coordinate ranges and allowed state transitions. Strong enforcement requires a trusted server/Edge Function or authenticated policies. |
| Repository | GitHub Actions validates and tests the site | Dependabot checks GitHub Actions dependencies weekly. Enable GitHub secret scanning/push protection and Dependabot alerts in repository settings if available. |

## Supabase dashboard checklist

Before increasing traffic, review the Supabase project's settings:

1. Confirm only the publishable key is used in browser files. Rotate any secret/service-role key immediately if it was ever committed.
2. Review Realtime limits for concurrent connections, messages per second, channel joins per second, presence messages and broadcast payload size. Keep the platform defaults unless actual usage justifies a change.
3. Configure usage alerts and a spend cap where the current plan supports them.
4. Review Security Advisor and confirm no exposed database tables or functions have unintended grants. Enable RLS on every exposed table and use least-privilege grants/policies.
5. Keep public room topics free of private data. Public channels are intentional for current spectator discovery and invite-code rooms.
6. Enable MFA on GitHub and Supabase accounts with project administration access.

Supabase's built-in edge DDoS mitigation is platform-managed; it is not a setting in this repository. Project-specific limits and database policies must be reviewed in the Supabase dashboard.

## Incident response

If traffic or usage spikes unexpectedly:

1. Check Supabase Realtime and database usage metrics and GitHub Pages availability.
2. Temporarily disable public matchmaking or affected game entry points if abuse is concentrated there.
3. Reduce project Realtime quotas only with care: very low limits can block legitimate players sharing a room.
4. Rotate exposed credentials and remove leaked secrets from repository history where necessary.
5. Do not attempt denial-of-service testing against GitHub Pages or Supabase.

## Important limitation

A browser-side rate limiter only reduces accidental repeat actions. It cannot stop a malicious client from calling Supabase directly. Enforceable per-user or per-IP rate limiting requires a trusted server-side component (for example, an authenticated Supabase Edge Function with a shared rate-limit store) and a migration of sensitive room operations through that component.
