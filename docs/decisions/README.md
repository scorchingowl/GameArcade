# Architecture Decision Records

ADRs preserve the reasoning behind important technical and product-architecture choices so future contributors do not need to rediscover them.

## When to write one
Create an ADR when a change affects:
- application structure, hosting or build/deployment approach;
- multiplayer transport, room state or shared services;
- cross-game interaction patterns or shared components;
- persistence, security boundaries or dependencies;
- a significant game-specific product rule that future code changes must preserve.

Small visual tweaks and isolated bug fixes do not need an ADR.

## Naming
Use sequential filenames: `0001-short-title.md`, `0002-short-title.md`, and so on. Check the highest existing number first.

## Status
Use **Proposed**, **Accepted**, **Superseded** or **Rejected**. Do not erase history when a decision changes; create a new ADR and mark the earlier one superseded.

## Template

```markdown
# ADR NNNN: Title

- Status: Proposed | Accepted | Superseded | Rejected
- Date: YYYY-MM-DD

## Context
What problem or constraint prompted this decision?

## Decision
What are we choosing?

## Consequences
What becomes easier, harder or constrained?

## Alternatives considered
What credible alternatives were considered, and why were they not chosen?
```


## Existing decisions

- 0007 records the security boundaries and abuse-resilience approach for the static GitHub Pages and Supabase Realtime architecture.
- 0008 records the gated Google AdSense Auto ads integration and consent dependency.
- 0009 records the staged privacy introduction, separate analytics choice and advertising CMP boundary.
