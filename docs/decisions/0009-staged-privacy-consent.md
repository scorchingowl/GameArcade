# ADR 0009: Staged privacy introduction and separate consent choices

- Status: Accepted
- Date: 2026-12-26

## Context

The previous compact analytics banner appeared over the page and did not explain the planned advertising model. The site needs a short first-visit introduction without overwhelming visitors, and a saved rejection must not cause the prompt to reappear on every page load. Analytics and advertising consent are distinct.

## Decision

Use a two-stage modal introduction across every game and home page. The first stage briefly explains the site's planned unobtrusive advertising and makes clear that rejecting advertising will not block access. The second stage explains optional analytics and offers separate allow/reject controls. Save analytics choice and onboarding completion in browser local storage. Provide a persistent Privacy & cookies footer control to reopen analytics settings.

The custom UI does not claim to be an advertising CMP and does not set advertising consent. When AdSense is configured, install Google's certified Funding Choices/CMP so it independently presents advertising purposes, vendors and accept/reject choices. Keep the AdSense loader disabled until the publisher ID and CMP are genuinely configured.

Brand-safety setup is an account-level responsibility: block Politics, Reference to sex, Sexual and reproductive health and Dating sensitive categories, plus Swimwear and Underwear general subcategories; review the Ad Review Centre. Category filters are best-effort and cannot guarantee every related creative is excluded.

## Consequences

- First-time visitors see one short screen at a time rather than a large notice.
- Analytics rejection is stored and the site does not load GA4.
- Returning visitors are not interrupted again unless browser storage is cleared or unavailable.
- Visitors can reopen analytics settings from every page.
- Advertising consent remains separate and ads remain disabled until a certified CMP and AdSense account configuration are ready.
- Google category blocking reduces unsuitable advertising but cannot provide a perfect guarantee.

## Alternatives considered

- Keep the old bottom-corner banner: rejected because it obscures content and gives little context.
- Combine advertising and analytics into one acceptance: rejected because the purposes and legal bases are separate.
- Treat the custom modal as Google's certified CMP: rejected because a custom UI is not automatically certified or TCF-integrated.
