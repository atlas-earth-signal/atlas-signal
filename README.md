# ATLAS Signal

[English](README.md) | [日本語](README.ja.md)

The official site explaining how ATLAS is provided and how it works. It
summarizes on which surfaces ATLAS — which aggregates disaster
information such as earthquakes, tsunamis, and weather — can be used,
and how to get started.

| Item | Detail |
| --- | --- |
| Version | 0.1.0 |
| Implementation | React + TypeScript + Vite (static site) |
| Repository | atlas-earth-signal/atlas-signal |

## Pages

| Path | Content |
| --- | --- |
| `/` | Top page. Overview diagram, cards for the 5 surfaces, list of the 34 supported kinds, link to bosai |
| `/architecture` | Overall structure (5 layers: sources, ATLAS, delivery, surfaces, users) |
| `/services` | List of the 5 surfaces |
| `/services/<surface-id>` | Per-surface details (all 5: audience, form, status, getting started, notes; the Bot includes a command table) |
| `/kinds` | List and search of the 34 supported information kinds, per-surface support table, intensity color samples, tsunami stages, sources and attribution notation |
| `/<kind-id>` | Per-kind details (all 34 kinds: content, main sources, per-surface support, navigation to adjacent kinds) |
| `/about` | How it works and operations (processing flow, deduplication, delivery and recovery, limited availability, master data, disclaimer) |

The source of truth for published data is `src/data/site-data.ts`;
pages render this data. Surface IDs are the five `atlas-bot` /
`atlas-global` / `bosai` / `clients` / `atlas-api`.

## Development

```sh
npm ci
npm run dev     # development server
npm run check   # lint (gts), types, tests, build
npm run preview # check the build output
```

Node.js 22 or later is required. No environment variables are required
(see `.env.example`).

## Design policy

- Published content is centralized in `src/data/site-data.ts`, rendered
  as 44 pages (excluding the 404 page) in a data-driven React +
  TypeScript + Vite structure.
- Key information is gathered in the first view, with hierarchy built
  from cards, grids, and horizontal diagrams (stacking vertically on
  narrow screens).
- Personal infrastructure details such as production server specifics
  are not published. Master data is presented as a count table of all
  67 datasets on the how-it-works and operations page.
- No Discord Bot invite link is published, under a policy of not
  creating URLs whose existence cannot be verified; the site instead
  asks visitors to check the operator's guidance.
- The site states clearly that the ATLAS API is not a public API and is
  available on a limited basis per named client. Earthquake early
  warnings are delivered only to permitted clients due to DMDSS
  secondary-use restrictions.

## License

MIT License (see `LICENSE`).
