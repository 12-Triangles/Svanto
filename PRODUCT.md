# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Prospective clients (primary):** business owners and product leads deciding whether 12 Triangles can ship real AI and product work. They arrive from the home page, a referral, or an LLM citation and judge craft and judgment before they reach out.
- **Builders and peers (secondary):** developers who want the build story, the stack, setup steps, and the source code.

## Product Purpose

12 Triangles is a digital product and AI services studio: AI strategy, workflow automation, internal AI tooling, customer-facing AI products, product design, and implementation support. The site exists to turn serious visitors into consulting inquiries through the contact page, and to show the studio's work through case studies and its own products.

## Positioning

The studio ships working products end to end with AI agents in the loop, and shows the receipts: real builds, open source code, live demos, and plain accounts of what went wrong and how it was fixed.

## Operating Context

- Svelte 5 + Vite single-page site with hash routing (`svelte-spa-router`), hosted on Firebase.
- Case studies live as routes: `/daylight` (Daylight Board) and `/dodici/:slug` posts from `src/data/posts.js` (Hello, Hermes Agent).
- Contact (`/#/contact`) is the primary conversion path; Dodici is editorial context.

## Capabilities and Constraints

- Case studies are long-form posts that can carry screenshots, an embedded sandboxed live demo, diagrams, code blocks, setup steps, and a table of contents.
- One shared case-study template should serve every case study; each product's own brand appears only through its own media and marks.
- A product's own brand rules bind where its assets appear (Daylight's logo takes no shadow).

## Brand Commitments

- Name: 12 Triangles (12 Triangles LLC). Logo at `public/assets/12T.svg`.
- Voice: plain, specific, factual; measurements are qualified ("development measurements, not taken on the panel"); no hype.

## Evidence on Hand

- Daylight: home and chores screenshots (`public/assets/daylight-home.png`, `daylight-chores.png`), live demo (`public/daylight-demo/`), architecture diagram (`daylight-architecture.svg`), logo and background, public repo `github.com/12-Triangles/Daylight`, build facts (300+ commits, 80 PRs, Nov 13–26 2026).
- Hermes: text-only case study in `src/content/hello-hermes-agent.svelte`.
- No client testimonials, client logos, revenue figures, or third-party results exist. Do not fabricate any.

## Product Principles

1. Show the real thing: working demos and real artifacts outrank description.
2. Honest numbers only, with their conditions stated.
3. Client-first, builder-deep: the proof must land fast for a buyer without cutting the technical depth.
4. Each product keeps its own identity; the studio frame stays consistent around it.
