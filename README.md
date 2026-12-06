# content-system-cli

Generate a complete content system for a business from the command line: positioning, four content pillars mapped to Position, Content, Trust and Client, ready-to-use hooks, a 30-day content calendar and post templates for LinkedIn, Threads, Instagram and X. It produces a system score with gaps in the terminal, Markdown or JSON. No API key, no dependencies.

The framework is the content system chain: Position turns into Content, Content builds Trust, and Trust turns into Client conversations. Every generated line is built from the business you describe: its niche, its audience and its offer. Nothing is invented: no fake client results, no borrowed numbers, no promises the business cannot keep. The Trust pillar tells you to show your own real work, and the Client pillar invites a conversation instead of claiming a result.

## Install

```bash
npm install -g content-system-cli
```

Or run it without installing:

```bash
npx content-system-cli --name "Acme" --niche "..." --audience "..." --offer "..."
```

Requires Node.js 18 or later.

## Usage

Generate a system for one business and print a terminal report:

```bash
content-system --name "Rise Academy" \
  --niche "spoken English coaching" \
  --audience "Bangladeshi university students" \
  --offer "8-week spoken English course"
```

Print a Markdown report:

```bash
content-system --name "Rise Academy" --niche "spoken English coaching" \
  --audience "Bangladeshi university students" --offer "8-week spoken English course" \
  --format md
```

Print a JSON report:

```bash
content-system --name "Rise Academy" --niche "spoken English coaching" \
  --audience "Bangladeshi university students" --offer "8-week spoken English course" \
  --format json
```

Write the report to a file instead of stdout:

```bash
content-system --name "Rise Academy" --niche "spoken English coaching" \
  --audience "Bangladeshi university students" --offer "8-week spoken English course" \
  --format md --out system.md
```

Shorter calendar, fewer platforms, a fixed start date:

```bash
content-system --name "Rise Academy" --niche "spoken English coaching" \
  --audience "Bangladeshi university students" --offer "8-week spoken English course" \
  --days 14 --platforms linkedin,threads --start-date 2026-12-07
```

Use a config file. It accepts `name`, `niche`, `audience`, `offer`, `days`, `platforms`, `startDate` and `format`. CLI flags override config values:

```bash
content-system --config business.json --format md
```

See [examples/business.json](examples/business.json) for the format.

Generate systems for a list of businesses from a JSON file, one business per entry:

```bash
content-system --file businesses.json --format json
```

Entries may set their own `days`, `platforms` and `startDate`. See [examples/businesses.json](examples/businesses.json) for the format.

## What a system contains

- **Positioning:** one statement built from the business name, niche, audience and offer.
- **Pillars:** four pillars, one per stage of the chain: Position, Content, Trust, Client. Each has a name, a purpose and an angle, all written from the business inputs.
- **Hooks:** three ready-to-use hooks per pillar (12 total), each naming the niche, the audience or the offer. The mix is picked deterministically, so the same business always gets the same hooks.
- **Calendar:** one post per day (30 by default, 1 to 90 with `--days`). Each day has a date, a platform, a pillar, a format and a hook, plus a short writing brief. Pillars rotate so every pillar stays in the calendar; platforms and formats rotate per platform so no platform repeats one format.
- **Post templates:** one template per platform per pillar (LinkedIn, Threads, Instagram, X). Slots are filled from the business; `[bracket]` slots are left for your own story, example or result.
- **Score:** 0 to 100 with grades A to F, from pillar balance, platform coverage, format variety and completeness. Gaps name the exact shortfall: a missing platform, a short calendar, a pillar that never appears, or a single-platform risk.

## Output formats

- `terminal` (default): a readable plain-text report.
- `md`: a shareable Markdown document with the calendar as a table and every template in full. See [examples/sample-system.md](examples/sample-system.md).
- `json`: the raw system object, for piping into other tools.

## Exit codes

- `0`: the system (or every system in batch mode) generated successfully.
- `1`: bad flags, a missing business field, an unknown platform, an invalid date, or an unreadable config or batch file. The error message names the problem.

## Determinism

The generator is a pure function of its input: no network, no randomness, no file access beyond the config and batch files you pass. Run the same command twice and you get the same system, except for the `generatedAt` timestamp in JSON output.

## Limits

- Generated copy is a starting point, not publish-ready truth. Read every hook and post before it goes out, and replace the `[bracket]` slots with your own real stories, examples and results. The tool never invents proof; it also cannot know your proof.
- The generator works from four inputs only (name, niche, audience, offer). It does not research the market, the competitors or the audience for you.
- The score measures coverage of the system itself, not results. A 100/100 system still needs real posting, real replies and real conversations to turn into clients.

## Development

```bash
npm test
```

Tests use Node's built-in test runner and local fixtures only. No network is used anywhere in the tests.

## License

MIT. See [LICENSE](LICENSE).
