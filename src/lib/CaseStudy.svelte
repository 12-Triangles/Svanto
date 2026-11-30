<script module>
  // Routes live in the hash (svelte-spa-router), so in-page links scroll by script instead of changing it.
  export function jumpTo(event, id) {
    event.preventDefault()
    const target = document.getElementById(id)
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' })
    target.focus({ preventScroll: true })
  }
</script>

<script>
  import { onMount } from 'svelte'
  import { link } from 'svelte-spa-router'

  /**
   * Shared case study layout: product plate and facts up top, contents rail beside the article.
   * facts: [{ label, value, href? }]. plate: the product's own brand ground behind `media`.
   * logo: image path for a square mark, shown with the title.
   */
  let { title, logo, standfirst, back, facts = [], plate = '#ffffff', media, children } = $props()

  let article = $state()
  let headings = $state([])
  let active = $state(null)
  let tocOpen = $state(false)
  let pageWidth = $state(0)
  let rail = $state()
  let marker = $state({ top: 0, height: 0 })

  const wide = $derived(pageWidth > 960)
  // Short posts read fine without a rail.
  const showToc = $derived(headings.length >= 3)

  // Headings are read from the rendered article, so each post only has to give its headings ids.
  onMount(() => {
    headings = [...article.querySelectorAll('h2[id], h3[id]')].map((el) => ({
      id: el.id,
      label: el.textContent.trim().replace(/^\d+\.\s*/, ''),
      sub: el.tagName === 'H3',
    }))
    track()
  })

  function track() {
    let current = headings[0]?.id ?? null
    for (const { id } of headings) {
      const el = document.getElementById(id)
      if (el && el.getBoundingClientRect().top < 140) current = id
    }
    active = current
  }

  $effect(() => {
    if (wide) tocOpen = true
  })

  // The gradient marker glides to whichever rail entry is active.
  function measure() {
    const el = active && rail?.querySelector(`[data-id="${active}"]`)
    if (el) marker = { top: el.offsetTop, height: el.offsetHeight }
  }

  $effect(() => {
    active
    tocOpen
    measure()
  })

  // Rail type and padding change across the breakpoint and when fonts load, so re-measure on resize.
  $effect(() => {
    if (!rail) return
    const observer = new ResizeObserver(measure)
    observer.observe(rail)
    return () => observer.disconnect()
  })

  function tocJump(event, id) {
    jumpTo(event, id)
    if (!wide) tocOpen = false
  }
</script>

<svelte:window bind:innerWidth={pageWidth} onscroll={track} />

<div class="case" style:--plate={plate}>
  <a use:link href={back.href} class="back-link"><svg class="arrow" viewBox="0 0 14 10" width="14" height="10" aria-hidden="true"><path d="M13 5H1.5M5.5 1 1.5 5l4 4" fill="none" stroke="currentColor" stroke-width="2" /></svg>{back.label}</a>

  <header class={['cover', { split: media, 'has-logo': logo }]}>
    <div class="intro">
      <div class="title">
        {#if logo}<img src={logo} alt="" />{/if}
        <h1>{title}</h1>
      </div>
      <p class="standfirst">{standfirst}</p>
    </div>

    {#if media}
      <div class="plate">{@render media()}</div>
    {/if}

    {#if facts.length}
      <dl class="facts">
        {#each facts as fact (fact.label)}
          <div>
            <dt>{fact.label}</dt>
            <dd>
              {#if fact.href}<a href={fact.href}>{fact.value}</a>{:else}{fact.value}{/if}
            </dd>
          </div>
        {/each}
      </dl>
    {/if}
  </header>

  <div class={['body', { 'has-toc': showToc }]}>
    {#if showToc}
      <nav class="toc" aria-label="Contents">
        <details bind:open={tocOpen}>
          <summary>Contents</summary>
          <div class="rail" bind:this={rail}>
          <span class="marker" aria-hidden="true" style:transform="translateY({marker.top}px)" style:height="{marker.height}px"></span>
          <ol>
            {#each headings as h (h.id)}
              <li class={{ sub: h.sub }} data-id={h.id}>
                <a
                  href="#{h.id}"
                  aria-current={active === h.id ? 'location' : undefined}
                  onclick={(event) => tocJump(event, h.id)}>{h.label}</a>
              </li>
            {/each}
          </ol>
          </div>
        </details>
      </nav>
    {/if}

    <article bind:this={article}>
      {@render children()}
    </article>
  </div>
</div>

<style>
  .case {
    --ink: #201824;
    --text: #403547;
    --muted: #6a5d70;
    --link: #6f1f8f;
    --rule: rgba(42, 24, 51, 0.12);
    --measure: 680px;
    max-width: 1200px;
    margin: 0 auto;
    padding: 72px 32px 104px;
    color: var(--text);
  }

  .case ::selection {
    background: rgba(194, 101, 232, 0.24);
    color: var(--ink);
  }

  .case :global(a) {
    color: var(--link);
    text-underline-offset: 0.18em;
    text-decoration-thickness: 1px;
  }

  .case :global(a:hover) {
    text-decoration-thickness: 2px;
  }

  .case :global(:focus-visible) {
    outline: 2px solid var(--link);
    outline-offset: 3px;
  }

  .back-link {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 32px;
    text-decoration: none;
    text-transform: uppercase;
    letter-spacing: 0.12em;
    font-size: 11px;
    font-weight: 700;
  }

  /* Cover: single column by default; with media, the product plate leads on the left. */
  .cover {
    display: grid;
    gap: 28px;
    max-width: var(--measure);
    padding-bottom: 56px;
    margin-bottom: 56px;
    border-bottom: 1px solid var(--rule);
  }

  .cover.split {
    max-width: none;
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
    grid-template-areas:
      'plate intro'
      'plate facts';
    grid-template-rows: auto 1fr;
    column-gap: 56px;
    row-gap: 36px;
  }

  .split .intro {
    grid-area: intro;
    align-self: end;
  }

  .split .plate {
    grid-area: plate;
  }

  .split .facts {
    grid-area: facts;
  }

  /* Room for the mark beside the title. */
  .cover.has-logo:not(.split) {
    max-width: 820px;
  }

  .title {
    display: flex;
    align-items: center;
    gap: 0.15em;
    margin-bottom: 20px;
    font-size: clamp(44px, 6vw, 80px);
  }

  .title img {
    flex: none;
    width: 0.95em;
    height: 0.95em;
    /* Daylight's mark has 14% clear space on its left; this lines its stem up with the text. */
    margin-left: -0.13em;
  }

  h1 {
    margin: 0;
    font-size: 1em;
    line-height: 0.95;
    letter-spacing: -0.02em;
    color: var(--ink);
    text-transform: uppercase;
    text-wrap: balance;
  }

  .standfirst {
    margin: 0;
    max-width: 30ch;
    font-size: 21px;
    line-height: 1.6;
    color: #493f4f;
    text-wrap: pretty;
  }

  .plate {
    background: var(--plate);
    padding: clamp(20px, 3vw, 40px);
    min-width: 0;
  }

  .facts {
    align-self: start;
    margin: 0;
    border-top: 1px solid var(--rule);
  }

  .facts div {
    display: grid;
    grid-template-columns: 7.5em minmax(0, 1fr);
    gap: 16px;
    padding: 12px 0;
    border-bottom: 1px solid var(--rule);
  }

  /* Without the split, the cover's own rule closes the list. */
  .cover:not(.split) .facts div:last-child {
    border-bottom: 0;
  }

  .facts dt {
    padding-top: 3px;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--muted);
  }

  .facts dd {
    margin: 0;
    font-size: 16px;
    line-height: 1.5;
    color: var(--ink);
  }

  /* Body: sticky contents rail, then the reading column with room for wide figures. */
  .body.has-toc {
    display: grid;
    grid-template-columns: 210px minmax(0, 1fr);
    column-gap: 56px;
    align-items: start;
  }

  .toc {
    position: sticky;
    top: 72px;
    max-height: calc(100vh - 96px);
    overflow-y: auto;
    scrollbar-width: thin;
    scrollbar-color: rgba(111, 31, 143, 0.3) transparent;
    font-size: 14px;
    line-height: 1.4;
  }

  .toc summary {
    display: none;
  }

  .rail {
    position: relative;
    padding-left: 16px;
    border-left: 1px solid var(--rule);
  }

  .toc ol {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .toc li + li {
    margin-top: 2px;
  }

  .toc li.sub {
    padding-left: 12px;
    font-size: 13px;
  }

  .toc a {
    display: block;
    padding: 5px 0;
    text-decoration: none;
    color: var(--muted);
    transition: color 200ms ease-out;
  }

  .toc a:hover,
  .toc a[aria-current] {
    color: var(--ink);
  }

  .toc a[aria-current] {
    font-weight: 700;
  }

  .marker {
    position: absolute;
    left: -2px;
    top: 0;
    width: 3px;
    border-radius: 3px;
    background: linear-gradient(180deg, #eb6c85 0%, #c265e8 100%);
    transition:
      transform 420ms cubic-bezier(0.16, 1, 0.3, 1),
      height 420ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  article {
    min-width: 0;
    font-size: 18px;
    line-height: 1.85;
    color: var(--text);
  }

  /* The reading column holds a real measure; figures marked .wide may use the full width. */
  article > :global(*:not(.wide)),
  article :global(section > :not(.wide)) {
    max-width: var(--measure);
  }

  article :global([id]) {
    scroll-margin-top: 72px;
  }

  article :global([id]:focus) {
    outline: none;
  }

  article :global(section + section) {
    margin-top: 64px;
  }

  article :global(h2) {
    margin: 0 0 16px;
    font-size: 30px;
    line-height: 1.2;
    letter-spacing: -0.01em;
    color: var(--ink);
    text-wrap: balance;
  }

  article :global(h3) {
    margin: 36px 0 10px;
    font-size: 20px;
    line-height: 1.3;
    color: var(--ink);
  }

  article :global(p) {
    margin: 0;
  }

  article :global(p + p) {
    margin-top: 20px;
  }

  article :global(pre) {
    margin: 22px 0;
    padding: 18px 20px;
    overflow-x: auto;
    font-size: 14px;
    line-height: 1.7;
    color: var(--ink);
    background: rgba(42, 24, 51, 0.05);
  }

  article :global(figure) {
    margin: 32px 0;
  }

  article :global(figcaption) {
    margin-top: 10px;
    font-size: 14px;
    line-height: 1.6;
    color: var(--muted);
  }

  @media (max-width: 960px) {
    .case {
      /* Clears the 42px fixed nav bar. */
      padding: 72px 20px 88px;
    }

    .cover.split {
      grid-template-columns: minmax(0, 1fr);
      grid-template-areas: 'intro' 'plate' 'facts';
      grid-template-rows: auto;
      row-gap: 28px;
    }

    .title {
      flex-direction: column;
      align-items: flex-start;
    }

    .title img {
      width: 52px;
      height: 52px;
      margin-left: -7px;
    }

    .cover {
      padding-bottom: 36px;
      margin-bottom: 36px;
    }

    .facts div:last-child {
      border-bottom: 0;
    }

    .body.has-toc {
      display: block;
    }

    .plate {
      margin-inline: -20px;
    }

    .toc {
      position: static;
      max-height: none;
      margin-bottom: 48px;
      padding: 0 0 16px;
      border-bottom: 1px solid var(--rule);
      font-size: 16px;
    }

    .toc summary {
      display: flex;
      align-items: center;
      justify-content: space-between;
      min-height: 44px;
      cursor: pointer;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--ink);
      list-style: none;
    }

    .toc summary::-webkit-details-marker {
      display: none;
    }

    .toc summary::after {
      content: '';
      width: 8px;
      height: 8px;
      border-right: 2px solid currentColor;
      border-bottom: 2px solid currentColor;
      transform: translateY(-2px) rotate(45deg);
      transition: transform 200ms ease-out;
    }

    .toc details[open] summary::after {
      transform: translateY(2px) rotate(-135deg);
    }

    .rail {
      margin-top: 8px;
    }

    .toc li.sub {
      font-size: 15px;
    }

    .toc a {
      padding: 8px 0;
    }

    article {
      font-size: 17px;
      line-height: 1.8;
    }

    article :global(section + section) {
      margin-top: 52px;
    }

    article :global(h2) {
      font-size: 26px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .marker,
    .toc a {
      transition: none;
    }
  }
</style>
