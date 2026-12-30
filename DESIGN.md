---
name: 12 Triangles
description: Digital product and AI studio site; blush paper, ink type, one purple voice, and real products shown on their own grounds.
colors:
  blush-ground: "#f4eaec"
  ink: "#201824"
  text: "#403547"
  muted: "#6a5d70"
  studio-purple: "#6f1f8f"
  studio-purple-deep: "#5a1874"
  gradient-pink: "#eb6c85"
  gradient-violet: "#c265e8"
  nav-charcoal: "#222222"
  rule: "rgba(42, 24, 51, 0.12)"
  field-white: "rgba(255, 255, 255, 0.95)"
typography:
  display:
    fontFamily: "Inter, sans-serif"
    fontSize: "clamp(44px, 6vw, 80px)"
    fontWeight: 700
    lineHeight: 0.95
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Inter, sans-serif"
    fontSize: "30px"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Inter, sans-serif"
    fontSize: "20px"
    fontWeight: 700
    lineHeight: 1.3
  standfirst:
    fontFamily: "Inter, sans-serif"
    fontSize: "21px"
    fontWeight: 400
    lineHeight: 1.6
  body:
    fontFamily: "Inter, sans-serif"
    fontSize: "18px"
    fontWeight: 400
    lineHeight: 1.85
  caption:
    fontFamily: "Inter, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Inter, sans-serif"
    fontSize: "11px"
    fontWeight: 700
    letterSpacing: "0.14em"
rounded:
  none: "0"
  marker: "3px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "28px"
  xl: "56px"
  page-top: "72px"
components:
  nav-brand:
    backgroundColor: "{colors.gradient-pink}"
    textColor: "#ffffff"
    padding: "12px"
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "#ffffff"
    rounded: "{rounded.none}"
    padding: "14px 18px"
  button-accent:
    backgroundColor: "{colors.studio-purple}"
    textColor: "#ffffff"
    rounded: "{rounded.none}"
    padding: "0 22px"
    height: "44px"
  button-accent-hover:
    backgroundColor: "{colors.studio-purple-deep}"
  input-field:
    backgroundColor: "{colors.field-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "13px 14px"
  chip:
    backgroundColor: "{colors.field-white}"
    textColor: "{colors.text}"
    rounded: "{rounded.none}"
    padding: "10px 12px"
  fact-label:
    textColor: "{colors.muted}"
    typography: "{typography.label}"
  contents-marker:
    backgroundColor: "{colors.gradient-pink}"
    rounded: "{rounded.marker}"
    width: "3px"
---

# Design System: 12 Triangles

## Overview

**Creative North Star: "The Receipts on Blush Paper"**

The studio frame is quiet and square: a warm blush ground, near-black plum ink, Inter in exactly two weights, and a single purple that carries every link and active state. The frame stays the same on every page so that the work inside it can be loud in its own voice. A product appears on a flat plate filled with that product's own brand ground, and the studio's chrome never paints over it.

Density is editorial rather than dashboard. Long-form reading runs in a held measure (680px) at generous leading; structure comes from thin plum hairlines, uppercase tracked labels, and whitespace, not from cards or fills. The pink-to-violet gradient is the studio's signature and is spent sparingly: on the brand block in the nav and on the one moving marker in a case study's contents rail.

The world is flat. Corners are square everywhere except the 3px pill of the contents marker. Depth, where it exists, belongs to a product's own media, not to the studio.

**Key Characteristics:**
- Blush ground, plum ink, one purple voice.
- Inter Bold and Regular only; uppercase display titles; small tracked uppercase labels.
- Hairline rules instead of boxes; square corners.
- The gradient appears once per view as a mark, never as a fill behind content.
- Products show on flat plates in their own brand colours.

## Colors

A warm, low-chroma plum family on blush paper, with one saturated purple and a two-stop gradient held in reserve.

### Primary
- **Studio Purple** (`studio-purple`): every inline link, focus outline (2px, 3px offset), active chip text, and the accent button fill. Links underline at 1px with a 0.18em offset and thicken to 2px on hover.
- **Deep Studio Purple** (`studio-purple-deep`): hover fill for the accent button only.

### Secondary
- **Signal Pink to Orchid** (`gradient-pink` to `gradient-violet`): the brand gradient. In the nav brand block it runs at 219deg; in the contents marker it runs top to bottom. Text selection inside case studies tints with orchid at 24% alpha.

### Neutral
- **Blush Ground** (`blush-ground`): the page background on every route.
- **Plum Ink** (`ink`): titles, headings, fact values, current rail entry.
- **Plum Text** (`text`): article body copy.
- **Dusk Muted** (`muted`): fact labels, figure captions, idle rail entries.
- **Plum Hairline** (`rule`): every divider: cover rule, fact rows, rail spine, mobile contents rule. Home and Contact use the same plum at 0.10 to 0.14 alpha.
- **Nav Charcoal** (`nav-charcoal`): the fixed 42px nav bar.
- **Field White** (`field-white`): input and chip fills on Contact.

### Named Rules
**The One Voice Rule.** Purple is the only interactive colour. Anything clickable in the studio frame is purple or becomes purple on hover; nothing else is.

**The Spent Gradient Rule.** The pink-to-orchid gradient is a mark, not a surface. One instance per view beyond the nav brand, and never behind text.

**The Own Ground Rule.** A product plate takes the product's own brand ground (Daylight uses its warm cream, the default is white) and the product's own brand rules, including no shadow on a logo whose guide forbids it. The exceptions are `/tic-tac-topia/` and `/magnetic/`, which leave the studio frame entirely; see Product Worlds.

## Typography

**Display Font:** Inter Bold (with sans-serif)
**Body Font:** Inter Regular (with sans-serif)

**Character:** One family, two weights. The contrast comes from case and scale: a tight, uppercase, balanced display title against relaxed, roomy body text.

### Hierarchy
- **Display** (700, clamp 44 to 80px, 0.95, -0.02em, uppercase, balanced wrap): the case study title, once per page.
- **Headline** (700, 30px, 1.2, -0.01em; 26px under 960px): article section headings, which feed the contents rail.
- **Title** (700, 20px, 1.3): article subsections. Home project titles sit near this at 28px.
- **Standfirst** (400, 21px, 1.6, 30ch max): the one-sentence summary under the display title. Home's hero subtitle is the same role at 22px.
- **Body** (400, 18px, 1.85; 17px and 1.8 under 960px): article prose, held to a 680px measure.
- **Caption** (400, 14px, 1.6, muted): figure captions, demo notes, rail entries (13px for sub-entries).
- **Label** (700, 11px, 0.12 to 0.14em, uppercase): fact labels, back link, mobile "Contents" summary, Home project meta, footer copyright at 12px.

### Named Rules
**The Two Weights Rule.** Only the shipped Inter Regular and Inter Bold faces exist. Never request 500 or 600; the browser will synthesize them.

**The Label Is Data Rule.** Uppercase tracked labels name real data beside them (a fact, a link destination, a date). They do not float above headings as decoration.

## Layout

The case study is a 1200px container with 32px side padding (20px under 960px) and 72px top padding to clear the fixed 42px nav. Home holds a 1080px container.

The cover is a single column at the reading measure by default. When the page has media, it becomes a split: the product plate on the left (1.15fr) spanning two rows, the title and standfirst bottom-aligned on the right (0.85fr), and the fact list beneath them, with 56px column gap. Under 960px it stacks as title, plate, facts, and the plate bleeds to the viewport edge. The cover closes with a hairline and 56px of space (36px on mobile).

The body is a 210px contents rail and a fluid reading column with 56px between. Every direct child of the article is capped at 680px; anything marked wide may take the full column. Sections are separated by 64px (52px on mobile); paragraphs by 20px.

Spacing steps in observed use: 8, 12, 16, 20, 28, 36, 56, 72px. Breakpoint for the case study is 960px.

## Elevation & Depth

The studio frame is flat. No studio surface carries a shadow; hierarchy is built with hairlines, tonal text steps, and space. Depth inside a product plate belongs to that product's media (Daylight's demo frame carries a soft 18px drop and its start button a soft 10px drop); these are page-local and do not extend to studio components. Home's hero logo carries a faint 8% drop shadow that is likewise local to that hero.

### Named Rules
**The Flat Frame Rule.** Studio chrome, rules, facts, rails, and buttons sit flat on the blush ground. If something needs separation, use a hairline or space.

## Shapes

Square by conviction: inputs, chips, buttons, plates, code blocks, and images are all 0 radius. The only rounded form is the contents marker, a 3px-wide bar with 3px radius. Borders are single 1px plum hairlines. Code blocks use a 5% plum tint with no border. Arrows and disclosure chevrons are drawn as inline SVG strokes or CSS borders at 2px, matching link colour.

## Components

### Buttons
- **Shape:** square (0).
- **Primary (Ink):** ink fill, white Bold uppercase text at 0.1em tracking, 14px by 18px padding. Used for the Contact submit.
- **Accent (Purple):** studio purple fill, white Bold 13px uppercase at 0.08em, 44px minimum height, 22px side padding; hover deepens to deep studio purple over 200ms ease-out. Used for the Daylight demo controls.
- **Accent Ghost:** transparent with a 2px inset purple outline and purple text; hover adds an 8% purple wash. Used for unpressed toggle states.

### Chips
- **Style:** field-white fill, 1px plum hairline at 14%, 10px by 12px padding, square.
- **State:** selected shifts border to purple at 55%, text to studio purple, and fill to a 7% purple wash; 200ms transitions.

### Inputs / Fields
- **Style:** field-white fill, 1px plum hairline at 14%, 13px by 14px padding, square, inherited type.
- **Focus:** border goes to purple at 55% with a soft 3px purple ring at 8%.

### Navigation
- **Style:** fixed 42px charcoal bar across the top. The brand block on the left is the gradient at 219deg with white Bold uppercase "12 Triangles", 12px padding; hover brightens it by 6%.
- **Back link:** label type in purple with a 14 by 10 inline SVG arrow and 8px gap, no underline.

### Cover Split (signature)
The case study's first screen. Product plate left, title and standfirst right, facts beneath; see Layout for the grid. Without media it collapses to one column at the reading measure.

### Product Plate (signature)
A flat block filled with the product's own ground, padded clamp 20 to 40px, no border, no radius, no shadow of its own. It bleeds edge to edge on mobile. It holds the product's mark and real media (screenshot, poster, or live demo).

### Fact List (signature)
A definition list of real facts. A hairline above the list and between rows; each row is a 7.5em label column and a value column with 16px gap and 12px vertical padding. Labels are muted label type; values are 16px ink body at 1.5. Links in values take studio purple. The last row's rule is dropped when the cover's own rule closes the list.

### Contents Rail with Gradient Marker (signature)
Appears only when an article has three or more section headings. On desktop a sticky 210px rail (top 72px) with a 1px hairline spine and 16px inset; entries are 14px muted text, sub-entries 13px indented 12px; hover and current entry turn ink, current is Bold. A 3px gradient marker sits on the spine and glides to the current entry over 420ms on cubic-bezier(0.16, 1, 0.3, 1), and snaps without motion under reduced-motion. Under 960px it becomes a disclosure with a 44px uppercase "Contents" summary and a CSS chevron, closing after a jump.

### Article Figures and Code
Figures sit 32px from neighbours with muted 14px captions 10px below. Code blocks are 14px at 1.7 on a 5% plum tint with 18 by 20px padding and horizontal scroll.

## Product Worlds

### Tic-Tac-Topia (`public/tic-tac-topia/index.html`, `topia.css`)
The game's own page keeps only the 12 Triangles bar from the studio frame. Its policy pages stay in the studio world.

- **Ground:** deep sea `#02282b` from the scene to the footer; nav bar `#011a1c`.
- **Text:** stone `#e8e0cf` for body, gold `#f8dfa0` for headings, links and the status line.
- **Type:** Eczar 500 to 800 for headings, terms and the rules passage; Source Sans 3 at 20px for body (18px on phones). Both are the game's own faces.
- **Scene (signature):** the game's harbor painting in five layers (`sky`, `mountains`, `city`, `shore`, `olive`) with the title between mountains and city. `--lag` is the share of scroll a layer ignores: 0.64, 0.5, 0.45 for the title, 0.3, 0.14, 0. Each layer is solid below its own outline, so a nearer layer always covers what a farther one would reveal. Still under reduced motion.
- **Close:** the footer sits in the water above the game's carved stone quay.
- **Images:** phone screens at 28px radius with one soft drop shadow; the five house paintings at 16px in one row up to 1400px wide, which scrolls sideways when it does not fit. No cards, rules or boxes.

### Magnetic (`public/magnetic/index.html`, `magnetic.css`)
The app's own page keeps only the 12 Triangles bar. Its policy and help pages stay in the studio world.

- **Ground:** the app's bolt yellow `#ffff5f` first and last. Between them, one full-width band each of teal `#1fb5a8`, ink `#222` and coral `#ff5f69`. Text is ink on every band but the ink one. Violet `#8a5fff` appears only in drawings and on cards.
- **Type:** Inter Black Italic, the app's own title face, for headings, the full-width name, the 18+ and the covered username. Inter Regular and Bold for the rest.
- **Drawings:** the bolt's style, flat shapes with a thick ink outline, never photos of people. One drawing per interest, shared by the scatter and the cards.
- **Magnet (signature):** the mouse, or a dragging finger, is a horseshoe magnet inside the yellow first screen. Its poles swing to point the way it moves. It picks up every interest it comes near, with no limit, and packs them around itself. When it leaves, the finger lifts, or the yellow is clicked, they stay where they are; another click switches it back on and a reload puts them back. It is only for fun and changes nothing else on the page.
- **Scatter:** 100 of the app's 306 interests, without labels, 32 to 50px (22 to 35px on phones and tablets). Generic subjects only, never an artist, game, show or brand. They start clear of the text, and the text and store badges stay above them and clickable. Hidden from screen readers.
- **Store badges:** Apple's and Google's own files (`app-store.svg`, `google-play.png`), never redrawn or recoloured. Same visible height, with at least a quarter of that height clear around each.
- **Cards:** a pile of three made-up people that can be swiped or answered with buttons. Not a screenshot: the yes button shows the bolt instead of Snapchat's logo.
- **Covered username:** two halves that part only when both people have said yes. One yes never shows any of it. The name is the placeholder `your_username`, since any other could be someone's.
- **Motion:** each movement answers the visitor. Under reduced motion interests snap to the magnet and stop without a settle.

## Do's and Don'ts

### Do:
- **Do** set every page on blush ground with plum ink and text, and keep links studio purple with 1px underlines that thicken to 2px on hover.
- **Do** put a product on a flat plate in its own brand ground and respect its brand guide (Daylight's logo takes no shadow).
- **Do** use the gradient only for the nav brand block and a single moving or marking element per view.
- **Do** hold article prose to a 680px measure at 18px and 1.85 leading, and separate structure with 1px plum hairlines.
- **Do** keep every corner square except the 3px contents marker.
- **Do** honour reduced motion by dropping the marker glide and smooth scroll.

### Don't:
- **Don't** request Inter weights other than 400 and 700.
- **Don't** fill a surface, card, or text background with the gradient.
- **Don't** add shadows to studio chrome, facts, rails, plates, or buttons.
- **Don't** place uppercase eyebrows or kickers above headings; labels sit beside the data they name.
- **Don't** introduce a second interactive colour alongside studio purple.
