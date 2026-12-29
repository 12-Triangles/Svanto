<svelte:head>
  <title>12 Triangles</title>
</svelte:head>

<script>
  import { onMount } from 'svelte'
  import { cubicOut } from 'svelte/easing'
  import { link } from 'svelte-spa-router'
  import { homeHeroResetSignal } from '../lib/homeHeroReset.js'

  function heroImageTransition(node, { duration = 720 } = {}) {
    return {
      duration,
      easing: cubicOut,
      css: (t) => {
        const opacity = 0.44 * t
        const blur = 14 * t
        const saturate = 0.95 + 0.07 * t
        return `opacity: ${opacity};  filter: blur(${blur}px) saturate(${saturate});`
      }
    }
  }

  const logoDropShadow = 'drop-shadow(0 10px 30px rgba(42, 24, 51, 0.08))'

  function logoTransition(node, { duration = 480, shadow = logoDropShadow } = {}) {
    return {
      duration,
      easing: cubicOut,
      css: (t) => {
        const opacity = t
        const blur = 14 * (1 - t)
        const saturate = 0.95 + 0.07 * t
        return `opacity: ${opacity}; filter: ${shadow} blur(${blur}px) saturate(${saturate});`
      }
    }
  }

  const defaultHero = {
    id: '12triangles',
    title: '12 Triangles',
    heroMode: 'image',
    logo: '/assets/12T.svg',
    heroSubtitle: 'Thoughtfully crafted AI services and digital product development',
    heroTint:
      'linear-gradient(219deg, rgba(235, 108, 133, 0.16) 0%, rgba(194, 101, 232, 0.12) 100%)',
    heroImage: '/assets/square.jpg'
  }

  const projects = [
    {
      id: 'dodici',
      hidden: true,
      title: 'AI Systems',
      href: '/dodici',
      internal: true,
      label: 'Research',
      description:
        'Notes, case studies, and experiments co-created with AI Agents',
      heroMode: 'image',
      logo: '/assets/dodici.png',
      heroTitle: 'Dodici',
      heroSubtitle: 'The powerful play goes on, and you may contribute a verse',
      heroDescription:
        'Case studies, workflow notes, and product thinking from an AI business partner taking shape inside 12 Triangles',
      heroAccent: 'rgba(111, 31, 143, 0.16)',
      heroTint:
        'linear-gradient(135deg, rgba(255, 255, 255, 0.2), rgba(244, 234, 236, 0.38), rgba(111, 31, 143, 0.05), rgba(235, 108, 133, 0.04))',
      heroImage: '/assets/aiBackground.png',
      heroBlur:
        'radial-gradient(circle at 20% 25%, rgba(255,255,255,0.28), transparent 30%), radial-gradient(circle at 80% 30%, rgba(235,108,133,0.32), transparent 26%), radial-gradient(circle at 50% 80%, rgba(111,31,143,0.32), transparent 32%)'
    },
    {
      id: 'icg',
      title: 'Instant Card Grading',
      href: 'https://instantcardgrading.com',
      internal: false,
      label: 'Product',
      description:
        'Quickly calculate card centering sub-grade before sending for official grading',
      heroMode: 'image',
      logo: '/assets/bigBoltWeb.png',
      heroTitle: 'Instant Card Grading',
      heroSubtitle: 'AI powered 2.0 coming soon! Stay tuned!',
      heroDescription:
        'ICG 1.0 calculates card centering to help determine if your card is worth official grading',
      heroAccent: '#4e2f84',
      heroTint:
        'linear-gradient(135deg, rgba(27, 21, 53, 0.78), rgba(78, 47, 132, 0.68), rgba(185, 145, 255, 0.32))',
      heroImage: '/assets/icgBackground.jpg',
      heroBlur:
        'radial-gradient(circle at 18% 22%, rgba(255,255,255,0.22), transparent 26%), radial-gradient(circle at 82% 26%, rgba(170,132,255,0.3), transparent 28%), radial-gradient(circle at 60% 82%, rgba(76,41,126,0.3), transparent 32%)'
    },
    {
      id: 'flair',
      title: 'Say it with Flair',
      href: 'https://sayitwithflair.com',
      internal: false,
      label: 'Product',
      description:
        'Flair makes it fast and easy to create and share your own custom stickers',
      heroMode: 'image',
      logo: '/assets/flairF.png',
      heroTitle: 'Say it with Flair',
      heroSubtitle: 'Snapchat Developer Challenge Winner',
      heroDescription:
        'A more expressive product world built around delight, motion, and consumer-facing design sensibility.',
      heroAccent: '#4e2f84',
      heroTint:
        'linear-gradient(135deg, rgba(27, 21, 53, 0.78), rgba(78, 47, 132, 0.68), rgba(185, 145, 255, 0.32))',
      heroImage: '/assets/flairBackground.jpg',
      heroBlur:
        'radial-gradient(circle at 18% 22%, rgba(255,255,255,0.22), transparent 26%), radial-gradient(circle at 82% 26%, rgba(170,132,255,0.3), transparent 28%), radial-gradient(circle at 60% 82%, rgba(76,41,126,0.3), transparent 32%)'
    },
    {
      id: 'magnetic',
      title: 'Magnetic',
      // A plain page in public/, like Tic-Tac-Topia.
      href: '/magnetic/',
      internal: false,
      label: 'Product',
      description:
        'Find new Snapchat friends who like what you like. For people 18 and over',
      heroMode: 'image',
      logo: '/magnetic/assets/bolt.svg',
      heroTitle: 'Magnetic',
      heroSubtitle: 'New Snapchat friends who like what you like',
      heroTint:
        'linear-gradient(135deg, rgba(255, 255, 95, 0.75), rgba(255, 255, 95, 0.4))',
      heroImage: '/magnetic/assets/ground.svg'
    },
    {
      id: 'tic-tac-topia',
      title: 'Tic-Tac-Topia',
      // A plain page in public/, so stores and link previews can read it without the app.
      href: '/tic-tac-topia/',
      internal: false,
      label: 'Product',
      description:
        'Tic-tac-toe with hidden coins and five elements. Coming soon to iPhone and Android',
      heroMode: 'image',
      logo: '/tic-tac-topia/assets/crest.png',
      heroTitle: 'Tic-Tac-Topia',
      heroSubtitle: 'Five elements. Three in a row.',
      heroTint:
        'linear-gradient(135deg, rgba(2, 40, 43, 0.2), rgba(248, 223, 160, 0.2))',
      heroImage: '/tic-tac-topia/assets/harbor.jpg'
    },
    {
      id: 'daylight',
      title: 'Daylight Board',
      href: '/daylight',
      internal: true,
      label: 'Case study',
      description:
        'A family board for the kitchen wall, built on the calendar and lists a family already owns',
      heroMode: 'image',
      logo: '/assets/daylight.svg',
      // The Daylight brand guide forbids shadows on the logo.
      flatLogo: true,
      heroTitle: 'Daylight Board',
      heroSubtitle: 'The whole week, readable from the doorway',
      heroTint: 'linear-gradient(135deg, #fbf7ee, #fbf7ee)',
      heroImage: '/assets/daylightBackground.png'
    }
  ].filter((project) => !project.hidden)

  let hoveredProject = $state(null)
  let lastHoveredProject = $state(null)

  const activeHero = $derived(hoveredProject ?? lastHoveredProject ?? defaultHero)
  const heroStyle = $derived(
    `--hero-accent: ${activeHero.heroAccent || '#6f1f8f'}; --hero-tint: ${activeHero.heroTint || 'linear-gradient(180deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02))'}; --hero-blur: ${activeHero.heroBlur || 'none'};`
  )

  function scheduleBackgroundWork(fn) {
    if (typeof window === 'undefined') return
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(() => fn(), { timeout: 1500 })
      return
    }
    window.setTimeout(() => fn(), 0)
  }

  function preloadImage(url) {
    if (!url || typeof window === 'undefined') return
    const img = new Image()
    img.decoding = 'async'
    img.loading = 'eager'
    img.src = url
    if (typeof img.decode === 'function') {
      img.decode().catch(() => {})
    }
  }

  function warmHeroAssetCache() {
    const urls = []
    const seen = Object.create(null)

    function addUrl(url) {
      if (!url) return
      if (seen[url]) return
      seen[url] = true
      urls.push(url)
    }

    if (defaultHero?.logo) addUrl(defaultHero.logo)
    if (defaultHero?.heroImage) addUrl(defaultHero.heroImage)

    for (const project of projects) {
      if (project?.logo) addUrl(project.logo)
      if (project?.heroImage) addUrl(project.heroImage)
    }

    for (const url of urls) preloadImage(url)
  }

  onMount(() => {
    window.scrollTo(0, 0)
    scheduleBackgroundWork(warmHeroAssetCache)
    let firstTick = true
    const unsubscribe = homeHeroResetSignal.subscribe(() => {
      if (firstTick) {
        firstTick = false
        return
      }
      resetStickyHero()
    })
    return unsubscribe
  })

  function activateProject(project) {
    hoveredProject = project
    lastHoveredProject = project
  }

  function clearHover() {
    hoveredProject = null
  }

  function resetStickyHero() {
    lastHoveredProject = null
    hoveredProject = null
  }
</script>

<style>
  .page {
    max-width: 1080px;
    margin: 0 auto;
    padding: 56px 24px 72px;
  }

  .hero {
    padding: 28px 0 8px;
  }

  .hero-frame {
    position: relative;
    min-height: 420px;
    overflow: hidden;
  }

  .hero-plate,
  .hero-image {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }

  .hero-plate {
    background: var(--hero-tint);
  }

  .hero-image {
    background-image: var(--hero-image);
    background-size: cover;
    background-position: center;
    opacity: 0;
    filter: blur(0px) saturate(0.95);
  }

  .hero-image.is-visible {
    opacity: 0.44;
    filter: blur(14px) saturate(1.02);
  }

  .hero-inner {
    position: relative;
    z-index: 1;
    min-height: 420px;
    display: grid;
    place-items: center;
    text-align: center;
    padding: 54px 42px;
  }

  .hero-copy {
    max-width: 700px;
    transition: transform 340ms ease, opacity 280ms ease;
  }

  .hero-logo-wrap {
    position: relative;
    min-height: 288px;
    margin: 0 auto 22px;
    width: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
  }

  .hero-logo {
    display: block;
    width: auto;
    max-height: 288px;
    height: auto;
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    filter: drop-shadow(0 10px 30px rgba(42, 24, 51, 0.08));
  }

  .hero-logo.is-flat {
    filter: none;
    max-width: 100%;
  }

  .hero-subtitle {
    max-width: 56ch;
    margin: 32px auto 0;
    font-size: 22px;
    line-height: 1.55;
    color: #413747;
  }

  .section {
    padding-top: 36px;
  }

  .project-list {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(max(260px, 50%), 1fr));
    gap: 0;
    border-top: 1px solid rgba(42, 24, 51, 0.1);
    list-style: none;
    margin: 0;
    padding: 0;
  }

  .project-item {
    margin: 0;
    padding: 0;
  }

  .project {
    display: block;
    text-decoration: none;
    color: inherit;
    padding: 12px;
    border-bottom: 1px solid rgba(42, 24, 51, 0.1);
  }

  .project:hover,
  .project:focus-visible {
    color: #6f1f8f;
    outline: none;
  }

  .meta {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 14px;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.14em;
    color: #222222;
  }

  .project-title {
    margin: 0 0 10px;
    font-size: 28px;
    line-height: 1.15;
    color: #201824;
  }

  .project-copy {
    margin: 0;
    max-width: 42ch;
    line-height: 1.75;
    color: #4d4254;
  }

  .footer-links {
    display: flex;
    align-items: center;
    width: 100%;
    justify-content: center;
    padding-top: 36px;
  }

  .footer-links a {
    text-decoration: none;
    color: #6f1f8f;
    font-weight: 700;
    font-size: 12px;
    text-transform: uppercase;
  }

  .footer-links a:hover {
    text-decoration: underline;
  }

  @media (max-width: 860px) {
    .page {
      padding-top: 28px;
    }

    .hero-frame,
    .hero-inner {
      min-height: 360px;
    }

    .hero-inner {
      padding: 38px 26px;
    }

    .hero-subtitle {
      font-size: 19px;
    }
  }
</style>

<main class="page">
  <section class="hero">
    <div
      class:is-project={!!(hoveredProject ?? lastHoveredProject)}
      class="hero-frame"
      style={heroStyle}>
      <div class="hero-plate"></div>
      {#if activeHero.heroMode === 'image' && activeHero.heroImage}
        {#key activeHero.heroImage}
          <div
            class="hero-image is-visible"
            in:heroImageTransition
            style={`--hero-image: url(${activeHero.heroImage});`}></div>
        {/key}
      {/if}

      <div class="hero-inner">
        <div class="hero-copy">
          <div class="hero-logo-wrap">
            {#key activeHero.id}
              <img
                class="hero-logo"
                class:is-flat={activeHero.flatLogo}
                in:logoTransition={{ shadow: activeHero.flatLogo ? '' : logoDropShadow }}
                src={activeHero.logo}
                alt={activeHero.title}
                decoding="async" />
            {/key}
          </div>
          {#if activeHero.heroSubtitle}
            <div class="hero-subtitle">{activeHero.heroSubtitle}</div>
          {:else}
            <div class="hero-subtitle">&nbsp;</div>
          {/if}
        </div>
      </div>
    </div>
  </section>

  <section class="section">
    <ul class="project-list" onmouseleave={clearHover}>
      {#each projects as project (project.id)}
        {#if project.internal}
          <li class="project-item">
            <a
              use:link
              href={project.href}
              class="project"
              onmouseenter={() => activateProject(project)}
              onfocus={() => activateProject(project)}>
              <div class="meta">
                <span>{project.label}</span>
                <span>&nbsp;</span>
              </div>
              <h2 class="project-title">{project.title}</h2>
              <p class="project-copy">{project.description}</p>
            </a>
          </li>
        {:else}
          <li class="project-item">
            <a
              href={project.href}
              class="project"
              onmouseenter={() => activateProject(project)}
              onfocus={() => activateProject(project)}>
              <div class="meta">
                <span>{project.label}</span>
                <span>&nbsp;</span>
              </div>
              <h2 class="project-title">{project.title}</h2>
              <p class="project-copy">{project.description}</p>
            </a>
          </li>
        {/if}
      {/each}
    </ul>
  </section>

  <div class="footer-links">
    <a
      use:link
      href="/about"
      onmouseenter={resetStickyHero}
      >About 12 Triangles</a>
  </div>
</main>
