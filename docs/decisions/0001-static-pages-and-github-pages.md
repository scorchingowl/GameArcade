# ADR 0001: Static game pages hosted on GitHub Pages

- Status: Accepted
- Date: 2026-12-25

## Context
Scorched Owl Arcade is a small collection of browser games. It needs simple hosting, low operational overhead and straightforward editing from GitHub-connected coding tools. The games should load as separate pages and work on mobile devices.

## Decision
Keep the front end as static HTML pages with page-local CSS and JavaScript, hosted on GitHub Pages. Do not introduce a framework, server-side runtime or mandatory build system for ordinary game changes. Shared browser functionality belongs in small shared JavaScript files where appropriate.

## Consequences
- Pages can be deployed directly from the repository and remain easy to inspect.
- Relative paths must work beneath the `/GameArcade/` project path.
- Browser code cannot depend on server-only secrets or server-side functionality.
- Cross-page shared features need explicit regression coverage.
- A future framework or server migration is possible, but must be proposed as a separate architectural decision and include a deployment/test plan.

## Alternatives considered
- A framework-based single-page application: more structure, but unnecessary complexity for the current small static site.
- A custom server: adds hosting and maintenance requirements that GitHub Pages avoids.
