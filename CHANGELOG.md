# Changelog

## 1.0.0 - 2026-12-06

Initial release.

- Generate a complete content system with `content-system --name <name> --niche <niche> --audience <audience> --offer <offer>`.
- Positioning statement built from the business name, niche, audience and offer.
- Four pillars mapped to the chain Position, Content, Trust and Client, each with a purpose, an angle and three ready-to-use hooks (12 total).
- 30-day content calendar by default (1 to 90 with `--days`), one post per day with date, platform, pillar, format, hook and writing brief. Pillars rotate evenly; platforms and formats rotate per platform.
- Post templates for LinkedIn, Threads, Instagram and X, one per platform per pillar, with business slots filled and `[bracket]` slots left for the user's own stories and results.
- System score from 0 to 100 with grades A to F: pillar balance, platform coverage, format variety and completeness, with gaps naming the exact shortfall.
- Terminal, Markdown and JSON report formats, with `--out` to write a report to a file.
- Batch mode with `--file` to generate one system per business in a JSON list.
- Config file support (`--config`) for business and option keys; CLI flags override config values.
- Deterministic output: the same input always produces the same system (except the `generatedAt` timestamp).
- Generated copy contains no em dashes and never claims a result the business cannot prove.
- Zero dependencies; works on Node.js 18 and later.
