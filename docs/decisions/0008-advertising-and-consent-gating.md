# ADR 0008: Advertising integration and consent gating

- Status: Accepted
- Date: 2026-12-26

## Context

The site is a static GitHub Pages application with no server-side ad mediation. The owner wants a discreet bottom anchor advert using a third-party network, with the AdSense account to be created separately. UK/EEA advertising consent must not be inferred from the existing analytics choice.

## Decision

Prepare Google AdSense Auto ads, with bottom anchor formats enabled in the AdSense account. The browser bootstrap must not request Google advertising resources unless both a valid publisher ID and an explicitly configured Google-certified consent management platform are present. Install the exact Google-provided Funding Choices / certified CMP code before enabling the bootstrap. The CMP controls advertising consent; the existing analytics preference remains independent.

## Consequences

- No adverts are served until account onboarding is complete.
- No advertising network request is made by the default site build.
- Account creation, publisher approval, CMP setup and anchor-format activation remain account-owner tasks.
- Google controls anchor rendering and close behaviour through Auto ads; the site does not create an overlay that can cover game controls.

## Alternatives considered

- Build a custom consent banner and treat its accept button as advertising consent: rejected because a home-grown prompt is not automatically a Google-certified TCF CMP.
- Hard-code an unconfigured AdSense script: rejected because it would make third-party requests before the CMP is installed and could fail without a publisher ID.
- Build a fixed custom ad slot: rejected because Google Auto ads anchor format is the requested native anchored placement and can manage its own rendering.
