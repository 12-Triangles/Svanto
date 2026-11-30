---
version: 1
slug: "src-lib-casestudy-svelte"
primary_target: "src/lib/CaseStudy.svelte"
related_targets: ["src/pages/Daylight.svelte","src/pages/Post.svelte"]
---

## Scope

Shared case study template (`src/lib/CaseStudy.svelte`), used by `/daylight` and `/dodici/:slug`. Mode: Read. Audience: prospective clients first, builders second. No contact prompt.

## Direction contract

THESIS: The product proves itself before the prose starts. Refuses the plain article header (eyebrow, title, tag row, then text) and the marketing hero-metric page.

OWN-WORLD: The incumbent 12 Triangles world: blush #f4eaec ground, ink #201824, purple #6f1f8f links, the #eb6c85 to #c265e8 gradient kept to one moving marker, Inter in two weights, uppercase display title, small tracked uppercase labels. The product appears on a flat plate in its own brand ground (Daylight #fbf7ee, logo with no shadow).

STORY: In one screen a buyer sees the real product, what it is, when and with what it was built, and where the source is. Builders follow the contents rail into the full build story and setup.

FIRST VIEWPORT: Desktop: product plate left (about 55%), live demo poster and start button inside; title, standfirst and a fact list right. Phone: title, then plate, then facts. Without media, a single column header.

FORM: Proof-first split, #2 of the ordered list, seed 1f95fdc9. Signature: sticky contents rail with a gradient marker that glides to the section being read.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Open decisions

No Role fact (no source states it). Facts stay in each page's own file; posts.js keeps Hermes data.
