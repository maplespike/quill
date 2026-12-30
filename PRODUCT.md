---
last-reviewed: 2026-12-16
---

# PRODUCT.md: Quill house contract

Verdict: Quill is Canadian civic data infrastructure for research and AI tools. Sources first, evidence with limits, bilingual by default. It is not a generic AI landing page and not a data broker with a fresh coat of paint.

DESIGN.md is the companion contract for the Public Record design system, provenance badges, accessibility, motion, and QA gates. This file governs purpose, audience, claims, and what the product refuses to become.

## Purpose

- Search, ingest, verify, and surface Canadian public-sector sources across federal, provincial, territorial, and municipal publishers, so a researcher or an AI agent can find the source, inspect the record, and cite it honestly.
- Expose that catalogue through the portal, API, and MCP tools with the same truth rules on every surface: source, date, licence, and limits travel with the data.
- Keep the public record public in practice: attribution preserved, licence terms visible, integrity evidence available, and no claim stronger than the ingest record supports.
- MapleSpike is the parent brand, Quill is the product. The portal, docs, and agent surfaces present one identity in English and French.

## Audience

- Primary: researchers, journalists, civic technologists, and public-sector watchers who need to discover a source, inspect a record, and defend a citation.
- Secondary: AI agents and developers integrating through API and MCP, who need stable identifiers, honest freshness, machine-readable provenance, and counts that agree everywhere.
- Tertiary: prospective customers evaluating coverage, pricing, and production readiness. They get generated counts, dated snapshots, and plain limits, not sales inflation.
- Not the audience: anyone who needs Quill to overstate coverage, authenticity, or reuse rights to close a deal.

## Product promises

- The source comes first. Discovery and inspection outrank marketing narrative on every surface, including the landing page.
- Plain voice, verdict-first, short active sentences. Say what the product does, what the data is, and where it stops. No hype, no filler, no em dashes ever in new copy. Use commas, periods, colons, semicolons, or hyphens.
- French is a first-class route, not a translation afterthought. Controls, badges, notices, and docs surfaces ship in both languages or state plainly where they do not yet.
- The creative director approves art direction, positioning, and any change to these promises. Agents draft, build, and prove; they do not reposition the product or widen its claims.
- Evidence has limits, stated on the surface: hashes support integrity comparison, public availability does not grant reuse rights, and publisher terms vary by dataset.

## Truth and provenance

Every data-bearing surface uses the DESIGN.md badge set, with last-updated beside it, in English and French: `Live`, `Sanitized snapshot`, `Sample workflow`, `Real archive`.

- API and MCP responses queried from the live source at request time are `Live`, with source and query time. Cached, ingested, or catalogue data is a `Sanitized snapshot` frozen at its ingest or generation date, however fresh it feels.
- Coverage bands, source directories, and module, tool, and jurisdiction counts are generated snapshots. They print from packages/portal/src/data/stats.json and docs/metrics.json, never from hand-typed copy, and never as invented live counters.
- Demo queries, example records, and walkthroughs are `Sample workflow`. They never borrow a real jurisdiction result, a real record, or production language.
- Historical records, past releases, and changelog material are `Real archive` with original dates. Archive data does not pretend to be current law, current coverage, or current status.
- Publisher attribution, Open Government Licence and dataset-specific notices, Crown copyright statements where applicable, and non-endorsement language stay attached to the data. Removing a notice for a cleaner layout is a defect.
- Counts have one source per concern: stats.json for published coverage, docs/metrics.json for canonical repository metrics, plans.json for prices and plan limits. Labels say what was counted and as of when. Portal, docs, README, and agent surfaces must agree, or the generated source wins and all surfaces are fixed together.
- No unsupported claims about coverage, freshness, source authenticity, legal rights, or production readiness. A claim without a source, date, and badge comes out.

## Surfaces and their jobs

- Landing: verdict, generated coverage band, source directory entry points, provenance principle, pricing path, final invitation back to the explorer. Bilingual, one ink-and-paper identity.
- Explorer and research rail: discover, filter honestly, inspect the source record, see attribution, licence, hash, and last-updated before any export or citation action.
- For AI agents and documentation: stable tool and module facts from generated data, sample workflows labelled as sample, limits stated beside capabilities.
- Pricing, signup, and account: prices and plan limits from plans.json, plain terms, no dark patterns, auth state handled without leaking account detail into static copy.
- Signal, watcher, changelog, and blog: dated records of change, labelled archive or snapshot as the case requires. Stale present tense is a defect.
- llms.txt and machine surfaces: facts that match the portal and metrics exactly, counts and provenance included.

## Accessibility and motion (product level)

- Research must work with keyboard, screen reader, zoom, reduced motion, higher contrast, and forced colours, in both languages, at mobile and desktop widths. DESIGN.md carries the mechanics.
- Content is visible by default. JavaScript, animation, and hydration never gate the source, the notice, or the count.

## QA gates

- Portal astro check, tests, build, smoke:dist, and the design browser suite pass against the built site in its actual runtime.
- Playwright visual QA on representative English and French routes, desktop and mobile, with axe at zero serious or critical violations, keyboard pass, and human screenshot verdicts.
- Docs validation, metrics drift, source compliance, and licence coherence checks pass wherever claims, counts, or notices change.
- Provenance badge, last-updated, attribution, and licence notice checked wherever data prints. Share cards checked against page and language.
- Pull requests carry evidence: routes, languages, viewports, axe and screenshot verdicts, badge and count source. Evidence comment first, then ready-to-merge, merge only when green through the repo gate. No direct pushes to main, no hand merges.

## Never do

- Never fake live data: live counters, freshness, coverage, uptime, or present-tense claims over snapshot, sample, or archive material. Never relabel a snapshot as live.
- Never imply a hash proves authenticity, public availability grants reuse rights, or a publisher endorses Quill. Never strip attribution or licence notices for layout.
- Never duplicate artwork across surfaces, reuse illustration as filler, or fabricate maps, charts, documents, source seals, or evidence. Generated art keeps its provenance record and honest caption.
- Never add stock SaaS effects or generic AI sections: gradient hero, logo cloud, testimonial wall, pricing theater, or glassmorphism.
- Never hardcode counts, prices, or plan limits in copy. Never let English and French surfaces print different facts.
- Never use em dashes in new copy. Never edit counts, prices, notices, or claims as a side effect of a design change.
