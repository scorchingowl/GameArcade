# ADR 0007: Security boundaries and abuse-resilience

- Status: Accepted
- Date: 2026-12-26

## Context

The site is a static GitHub Pages application. Multiplayer rooms use browser-side Supabase Realtime with a publishable key and public channels. The repository cannot configure GitHub's hosting edge, Supabase project quotas, database policies, or a custom CDN/WAF. Client-side checks alone cannot enforce limits against modified clients.

## Decision

Keep the static hosting model and document the division of responsibility. Use Supabase-managed edge DDoS mitigation and project-level Realtime quotas, keep browser credentials limited to the publishable key, add weekly Dependabot updates for GitHub Actions, and maintain a dashboard hardening checklist. Treat all Realtime messages as untrusted.

Do not enable private Realtime channels or require authentication until the room model has been migrated and tested with Realtime Authorization policies. Do not claim browser-side throttling is security-grade rate limiting.

## Consequences

- No server-side per-user/per-IP rate limiter is added to the static client.
- Current public room discovery and spectator flows remain compatible.
- Supabase dashboard settings require project-owner access and cannot be changed by a repository commit.
- A future authenticated server/Edge Function layer can add enforceable rate limits and stronger host authority, but adds operational complexity.

## Alternatives considered

- Add client-only rate limiting and call it DDoS protection: rejected because it is bypassable.
- Immediately make all channels private: rejected because current users have no authenticated identity or authorization policies, which would break rooms.
- Add a custom backend/WAF immediately: deferred until a custom domain and/or measured abuse justifies the additional infrastructure.
