<svelte:head>
  <title>Daylight Board — 12 Triangles</title>
</svelte:head>

<script>
  import { onMount, tick } from 'svelte'
  import { link } from 'svelte-spa-router'

  // The demo is static files with no backend, rebuilt from the Moonlight repo (docs/runbook.md).
  const BOARD_WIDTH = 810
  const BOARD_HEIGHT = 1440

  let demoOpen = $state(false)
  let demoRun = $state(0)
  let demoWidth = $state(0)
  let pageWidth = $state(0)
  let startButton = $state()
  let view = $state('board')
  // Below the page's own breakpoint the board is too small to read, so the phone app is the only view.
  const wide = $derived(pageWidth > 760)
  const phone = $derived(!wide || view === 'phone')
  const phoneHeight = $derived(wide ? 780 : 640)
  const scale = $derived(demoWidth / BOARD_WIDTH)

  function focusDemo(event) {
    // Switching views keeps focus on the picker.
    if (document.activeElement?.closest('.demo-views')) return
    event.currentTarget.focus({ preventScroll: true })
  }

  async function closeDemo() {
    demoOpen = false
    await tick()
    startButton?.focus()
  }

  const REPO = 'https://github.com/12-Triangles/Daylight'
  const toc = [
    { id: 'try-it', label: 'Try it' },
    {
      id: 'photo-frame',
      label: 'Turning a photo frame into the board',
      children: [
        { id: 'developer-mode', label: 'Android Developer mode' },
        { id: 'freekiosk', label: 'FreeKiosk' },
        { id: 'start-up-scripts', label: 'Start-up scripts' },
      ],
    },
    { id: 'the-wall', label: 'What the wall is for' },
    { id: 'oat-milk', label: 'Following the oat milk' },
    { id: 'frozen-browser', label: 'Building for a frozen browser' },
    { id: 'owned-by-the-family', label: 'Owned by the family' },
    {
      id: 'how-we-built-it',
      label: 'How we built it',
      children: [{ id: 'skills', label: 'Skills we used' }],
    },
    {
      id: 'setup',
      label: 'Set it up yourself',
      children: [
        { id: 'setup-demo', label: 'Try the local demo' },
        { id: 'setup-household', label: 'Run your own household' },
        { id: 'setup-pair', label: 'Pair a display' },
        { id: 'setup-wall', label: 'Put it on the wall' },
        { id: 'setup-develop', label: 'Develop and contribute' },
      ],
    },
  ]

  // Routes live in the hash (svelte-spa-router), so in-page links scroll by script instead of changing it.
  function jumpTo(event, id) {
    event.preventDefault()
    const target = document.getElementById(id)
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' })
    target.focus({ preventScroll: true })
  }

  onMount(() => {
    window.scrollTo(0, 0)
  })
</script>

<style>
  .page {
    max-width: 760px;
    margin: 0 auto;
    padding: 56px 24px 88px;
    color: #241d28;
  }

  .back-link {
    display: inline-block;
    margin-bottom: 28px;
    text-decoration: none;
    text-transform: uppercase;
    letter-spacing: 0.12em;
    font-size: 11px;
    font-weight: 700;
    color: #6f1f8f;
  }

  .header {
    padding-bottom: 28px;
    border-bottom: 1px solid rgba(42, 24, 51, 0.1);
    margin-bottom: 34px;
  }

  .eyebrow {
    text-transform: uppercase;
    letter-spacing: 0.18em;
    font-size: 11px;
    font-weight: 700;
    color: #7c6b82;
    margin-bottom: 14px;
  }

  h1 {
    margin: 0 0 16px;
    font-size: clamp(42px, 7vw, 72px);
    line-height: 0.95;
    color: #201824;
    text-transform: uppercase;
  }

  .standfirst {
    font-size: 20px;
    line-height: 1.8;
    color: #493f4f;
    max-width: 34ch;
  }

  .meta {
    margin-top: 20px;
    display: flex;
    gap: 14px;
    flex-wrap: wrap;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: #8b7a91;
  }

  .source-link {
    margin: 16px 0 0;
    font-size: 15px;
    color: #5a4f60;
  }

  .source-link a,
  .toc a {
    color: #6f1f8f;
  }

  .toc {
    margin-bottom: 40px;
    padding-bottom: 28px;
    border-bottom: 1px solid rgba(42, 24, 51, 0.1);
    font-size: 16px;
    line-height: 1.7;
  }

  .toc ol {
    margin: 0;
    padding-left: 22px;
  }

  .toc ol ol {
    padding-left: 20px;
    font-size: 15px;
  }

  .toc a {
    text-decoration: none;
  }

  .toc a:hover {
    text-decoration: underline;
  }

  /* Keeps jumped-to headings clear of the fixed nav bar. */
  article [id] {
    scroll-margin-top: 64px;
  }

  article [id]:focus {
    outline: none;
  }

  article {
    font-size: 18px;
    line-height: 1.95;
    color: #403547;
  }

  article a {
    color: #6f1f8f;
  }

  article section + section {
    margin-top: 34px;
  }

  h2 {
    margin: 0 0 12px;
    font-size: 28px;
    line-height: 1.2;
    color: #201824;
  }

  p {
    margin: 0;
  }

  p + p {
    margin-top: 18px;
  }

  h3 {
    margin: 26px 0 8px;
    font-size: 19px;
    line-height: 1.3;
    color: #201824;
  }

  pre {
    margin: 18px 0;
    padding: 16px 18px;
    overflow-x: auto;
    font-size: 14px;
    line-height: 1.7;
    background: rgba(42, 24, 51, 0.05);
  }

  dl {
    margin: 0 0 18px;
  }

  dt {
    margin-top: 14px;
    font-weight: 700;
    color: #201824;
  }

  dd {
    margin: 0;
  }

  .closing-note {
    margin-top: 42px;
    padding-top: 24px;
    border-top: 1px solid rgba(42, 24, 51, 0.1);
    font-size: 16px;
    color: #5a4f60;
  }

  .shots {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
    gap: 24px;
    margin: 0 0 34px;
  }

  .shots img {
    display: block;
    width: 100%;
    height: auto;
    border: 1px solid rgba(42, 24, 51, 0.1);
    box-sizing: border-box;
  }

  .shots figcaption {
    grid-column: 1 / -1;
    font-size: 14px;
    line-height: 1.6;
    color: #5a4f60;
  }

  .diagram {
    margin: 24px 0;
  }

  .diagram-scroll {
    overflow-x: auto;
  }

  .diagram img {
    display: block;
    width: 100%;
    /* Below this width the 8px labels stop being readable, so the figure scrolls instead. */
    min-width: 560px;
    height: auto;
  }

  .diagram figcaption {
    margin-top: 8px;
    font-size: 14px;
    line-height: 1.6;
    color: #5a4f60;
  }

  .demo-frame {
    position: relative;
    max-width: 540px;
    margin: 24px auto 0;
    overflow: hidden;
    border: 1px solid rgba(42, 24, 51, 0.1);
  }

  .demo-frame.phone {
    max-width: 390px;
  }

  .demo-frame img {
    display: block;
    width: 100%;
    height: auto;
  }

  .demo-frame iframe {
    display: block;
    border: 0;
    transform-origin: 0 0;
  }

  .demo-cover {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    background: rgba(32, 24, 36, 0.35);
  }

  .demo button {
    min-height: 44px;
    padding: 0 22px;
    border: 0;
    font: inherit;
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #ffffff;
    background: #6f1f8f;
    cursor: pointer;
  }

  .demo button:focus-visible {
    outline: 3px solid #201824;
    outline-offset: 2px;
  }

  .demo .demo-views button[aria-pressed='false'] {
    color: #6f1f8f;
    background: transparent;
    box-shadow: inset 0 0 0 2px #6f1f8f;
  }

  .demo-views,
  .demo-actions {
    display: flex;
    justify-content: center;
    gap: 12px;
    margin-top: 16px;
  }

  @media (max-width: 760px) {
    .page {
      /* Clears the 42px fixed nav bar. */
      padding-top: 70px;
    }

    article {
      font-size: 17px;
      line-height: 1.85;
    }
  }
</style>

<svelte:window bind:innerWidth={pageWidth} />

<div class="page">
  <a use:link href="/" class="back-link">← Back to 12 Triangles</a>

  <header class="header">
    <div class="eyebrow">Case study / November 2026</div>
    <h1>Daylight Board</h1>
    <div class="standfirst">
      A family board for the kitchen wall, built on the calendar and lists a
      family already owns.
    </div>
    <div class="meta">
      <span>Svelte</span>
      <span>Firebase</span>
      <span>Android</span>
      <span>FreeKiosk</span>
      <span>Personal Build</span>
      <span>Open Source</span>
    </div>
    <p class="source-link">
      The source is on GitHub:
      <a href={REPO}>12-Triangles/Daylight</a>
    </p>
  </header>

  <nav class="toc" aria-label="Contents">
    <div class="eyebrow">Contents</div>
    <ol>
      {#each toc as item (item.id)}
        <li>
          <a href="#{item.id}" onclick={(event) => jumpTo(event, item.id)}>{item.label}</a>
          {#if item.children}
            <ol>
              {#each item.children as child (child.id)}
                <li><a href="#{child.id}" onclick={(event) => jumpTo(event, child.id)}>{child.label}</a></li>
              {/each}
            </ol>
          {/if}
        </li>
      {/each}
    </ol>
  </nav>

  <article>
    <figure class="shots">
      <img
        src="/assets/daylight-home.png"
        width="720"
        height="1280"
        alt="Daylight home screen: a seven-day calendar above a chore list and a grocery list" />
      <img
        src="/assets/daylight-chores.png"
        width="720"
        height="1280"
        alt="Daylight chores screen: two children's chores and star totals above a weekly progress grid" />
      <figcaption>
        Home and Chores during development. The family and everything on their
        schedule are sample data.
      </figcaption>
    </figure>

    <section class="demo">
      <h2 id="try-it" tabindex="-1">Try it</h2>
      <p>
        This is the real app with a sample family. It runs only in your browser,
        connects to nothing, and forgets everything when you reset or leave.
        {#if wide}
          Adult areas on the wall board ask for a PIN; any four digits open them
          here. Switch to Phone to see what adults use; each view starts fresh.
        {/if}
      </p>
      {#if wide}
        <div class="demo-views" role="group" aria-label="Demo view">
          {#each [['board', 'Wall board'], ['phone', 'Phone']] as [id, label] (id)}
            <button type="button" aria-pressed={view === id} onclick={() => (view = id)}>{label}</button>
          {/each}
        </div>
      {/if}
      <div
        class={['demo-frame', { phone: phone && wide }]}
        bind:clientWidth={demoWidth}
        style:height={phone && (demoOpen || wide)
          ? `${phoneHeight}px`
          : demoOpen
            ? `${BOARD_HEIGHT * scale}px`
            : null}>
        {#if demoOpen}
          {#key `${demoRun}-${phone}`}
            <!-- No allow-same-origin: the demo gets an opaque origin, apart from this site. Its forms
                 are handled in script; the CSP in firebase.json stops any real submission. -->
            <iframe
              src="/daylight-demo/index.html"
              title={phone ? 'Daylight phone demo' : 'Daylight wall board demo'}
              sandbox="allow-scripts allow-forms"
              referrerpolicy="no-referrer"
              width={phone ? demoWidth : BOARD_WIDTH}
              height={phone ? phoneHeight : BOARD_HEIGHT}
              style:transform={phone ? null : `scale(${scale})`}
              onload={focusDemo}></iframe>
          {/key}
        {:else}
          {#if !(phone && wide)}
            <img src="/assets/daylight-home.png" width="720" height="1280" alt="" />
          {/if}
          <div class="demo-cover">
            <button type="button" bind:this={startButton} onclick={() => (demoOpen = true)}>
              Try the live demo
            </button>
          </div>
        {/if}
      </div>
      {#if demoOpen}
        <div class="demo-actions">
          <button type="button" onclick={() => demoRun++}>Reset demo</button>
          <button type="button" onclick={closeDemo}>Close demo</button>
        </div>
      {/if}
    </section>

    <section>
      <h2 id="photo-frame" tabindex="-1">Turning a photo frame into the board</h2>
      <p>
        Daylight started as a
        <a href="https://www.walmart.com/ip/NexFoto-27-Inch-Touchscreen-Digital-Picture-Frame-FHD-WiFi-Photo-Frame-Electronic-64GB-Add-Photos-Google-Photos-Upload-Videos-via-APP-USB-Gifts-Chris/20760616376">NexFoto digital photo frame</a>: a 27-inch,
        1440 × 2560 touch panel with Android 10 underneath. Out of the box it
        boots into its own photo app and wakes up in landscape. The goal was a
        portrait display that starts by itself, shows only the board, and can
        be undone. No system partition was modified.
      </p>

      <h3 id="developer-mode" tabindex="-1">1. Android Developer mode</h3>
      <p>
        Tapping <strong>Build number</strong> seven times in Settings unlocks
        Developer options. Turning on USB debugging there lets a computer reach
        the frame over ADB, the Android command-line bridge. From there, the
        photo app was disabled rather than uninstalled, so it can come back,
        and a standard launcher became the home screen.
      </p>
      <pre><code>adb devices -l
adb shell pm disable-user --user 0 com.waophoto.smartframe
adb shell settings put system accelerometer_rotation 0</code></pre>

      <h3 id="freekiosk" tabindex="-1">2. FreeKiosk</h3>
      <p>
        The plan called for Fully Kiosk, but the features we needed require a
        paid license. FreeKiosk is open source and works without Google Play
        Services, which the frame doesn't have. Fully Kiosk had already claimed
        Device Owner, a role only one app can hold, so it had to be cleared
        before FreeKiosk could take over. We backed up the device policy files
        first and checked the FreeKiosk download against its published
        checksum.
      </p>
      <pre><code>adb install freekiosk-v2.0.0.apk
adb shell dpm set-device-owner com.freekiosk/.DeviceAdminReceiver</code></pre>
      <p>
        As Device Owner, FreeKiosk can use Android's own lock mode: it opens
        Daylight's address full screen, hides the system bars, and asks for a
        PIN to leave.
      </p>

      <h3 id="start-up-scripts" tabindex="-1">3. Start-up scripts</h3>
      <p>
        Portrait would not survive a reboot. The firmware pins the screen to
        landscape until the photo app announces that it is running, and that
        app was now disabled. Even after the announcement, Android rechecks the
        rotation only when the setting changes value.
      </p>
      <p>
        The start-up logic lives in a tiny Android helper app. At boot it sends
        the announcement the firmware is waiting for, then flips the rotation
        setting from 1 to 0. The first version waited for Android's usual
        boot-completed signal, which sat behind a 60-second system hang and
        left the frame sideways for about 90 seconds. Listening for the earlier
        locked-boot signal fixed that. On both boots we timed, portrait was set
        about three seconds before the launcher appeared.
      </p>
      <p>
        The boot animation still plays in landscape for about 22 seconds.
        Removing it meant editing the system partition on a device with no
        recovery buttons, so we left it alone.
      </p>
    </section>

    <section>
      <h2 id="the-wall" tabindex="-1">What the wall is for</h2>
      <p>
        Walking past, you can read what is happening today, who needs to be where, and what
        is left on the grocery list. Kids tick off chores and collect stars
        without signing in to anything. Adults use the same app on their phones.
      </p>
      <p>
        The board is furniture first. The smallest text on the wall is 24
        pixels, touch targets are at least 64, and most actions are meant to
        take one or two taps.
      </p>
      <p>
        Beyond the week, chores, and lists, there are meals, rewards,
        countdowns, weather, and clock timers. A cooking view keeps the recipe
        on screen while a timer runs over it. When nobody is using the board it
        becomes a photo album, pairing landscape photos two to a page, and it
        dims itself overnight.
      </p>
    </section>

    <section>
      <h2 id="oat-milk" tabindex="-1">Following the oat milk</h2>
      <p>
        An adult adds oat milk from a phone. The item goes into Firestore, and
        the wall, which is listening, can show it right away. A Cloud Function
        then creates the matching item in Google Tasks and records its ID. The
        next scheduled sync recognizes it as the same item.
      </p>
      <p>
        The path back needed care. If someone tapped an item while a sync was
        in flight, the older Google value could overwrite the newer tap. The
        sync now checks that the record is still the version it read before
        writing.
      </p>
      <p>
        Scheduled jobs copy Google Calendar into Firestore every five minutes
        and Tasks and Sheets every two. Chores need the same care: a retried
        write must not pay a child twice. Completions carry stable identifiers,
        so one tap earns its stars once.
      </p>
      <p>
        Four end-to-end scenarios follow whole household actions through the
        real sync code, against a fake Google account and a synthetic family.
        They start from an empty database, and that caught a bug the earlier
        tests had missed: sync was dropping an ID the screens depended on, and
        the old sample data had always included it.
      </p>
    </section>

    <section>
      <h2 id="frozen-browser" tabindex="-1">Building for a frozen browser</h2>
      <p>
        The panel runs Android 10 with a web view that stopped at Chrome 111.
        Builds target that version, and browser tests run on a pinned copy of
        it, so compatibility problems show up before they reach the wall.
      </p>
      <p>
        Speed came from removing repeated work. Chores was expanding the same
        recurring dates for several people and days. Reusing those dates took
        the first visit from about 500 to about 150 milliseconds, measured in a
        browser test with the CPU throttled six times. Keeping visited screens
        mounted cut the return to Chores from roughly 750 to 30 milliseconds
        under the same throttle. These are development measurements; they were
        not taken on the panel itself.
      </p>
      <p>
        Motion follows the spring timings of Fluid Functionalism, ported to
        what Chrome 111 can run, and respects reduced motion. Reminders go to
        phones, because the panel cannot receive web push. If the network
        drops, the board shows its saved copy and queues supported changes
        until it reconnects.
      </p>
    </section>

    <section>
      <h2 id="owned-by-the-family" tabindex="-1">Owned by the family</h2>
      <p>
        Events live in Google Calendar, lists in Google Tasks, and chores and
        stars in a Google Sheet, all in the family's own account. Firebase
        keeps a working copy for the board. Google credentials stay on the
        server, so the device on the wall never holds them.
      </p>
      <figure class="diagram">
        <div class="diagram-scroll">
          <img
            src="/assets/daylight-architecture.svg"
            width="720"
            height="728"
            loading="lazy"
            alt="Architecture: the family Google account holds Calendar, Sheets, Tasks, Gmail and Drive, which the KIDA assistant edits directly. In Firebase, sync jobs read Google every two to five minutes and mirror it into Firestore; device writes trigger write-back to Google; a notify function pushes reminders to phones. The wall board and the phone app stay in live sync with Firestore." />
        </div>
        <figcaption>
          Google holds the family's data; Firebase keeps the working copy the
          wall and phones read.
        </figcaption>
      </figure>
      <p>
        An adult pairs the wall from a phone, which gives it a limited identity
        of its own. Settings and other adult actions on the wall sit behind a
        PIN. Adults sign in on their phones, where they can also upload photos
        for the screensaver.
      </p>
      <p>
        An AI assistant called KIDA helps keep things current, such as turning
        a school message into a calendar event. Its instructions are to propose
        changes to anything a person created and leave the decision to an adult.
      </p>
    </section>

    <section>
      <h2 id="how-we-built-it" tabindex="-1">How we built it</h2>
      <p>
        Daylight was inspired by
        <a href="https://www.skylightframe.com/">Skylight</a>, the family
        calendar frame, and by the shared Gmail account our family already
        runs. We listed every Skylight feature and mapped each one to a Google
        service the family already had: events to Google Calendar, lists to
        Google Tasks, chores and stars to Google Sheets. That list became 40
        tasks for agents and 10 for people.
      </p>
      <p>
        Those tasks were built with Claude Code, each
        piece of work in its own branch. More than 300 commits and 80 pull
        requests landed between November 13 and 26, 2026. A person approved the
        mocks and checked builds on the panel. The first version of the app was
        Angular; a later port to Svelte 5 and Vite kept the screens and the
        Chrome 111 requirement.
      </p>

      <h3 id="skills" tabindex="-1">Skills we used</h3>
      <dl>
        <dt>Impeccable</dt>
        <dd>
          Shaped the design brief, documented the design system from the
          finished mocks, and ran the finish review on each screen.
        </dd>
        <dt>Logo Design</dt>
        <dd>
          Designed the Daylight logo, using
          <a href="https://github.com/kaankiziltug/logo-design-skill">kaankiziltug/logo-design-skill</a>.
        </dd>
        <dt>Grill Me and Grilling</dt>
        <dd>
          Questioned a batch of feature requests until they became
          implementation plans an agent could pick up.
        </dd>
        <dt>Improve Codebase Architecture and Codebase Design</dt>
        <dd>
          Found seven places to simplify. One result is a single module for the
          chore rules that four screens had each been handling.
        </dd>
        <dt>Ponytail Audit</dt>
        <dd>
          Reviewed the whole repository and led to fixes for blank spreadsheet
          cells and taps on list items that were still being saved.
        </dd>
        <dt>Diagram Design</dt>
        <dd>
          Drew the architecture diagram of devices, Firebase, and the family's
          Google account.
        </dd>
        <dt>Dataviz</dt>
        <dd>
          Guided the project timeline, built from the commits and our
          conversations.
        </dd>
      </dl>
      <p>
        Claude Code's <code>/goal</code> command carried two of the larger
        jobs, the frame conversion and the Svelte port, by checking the work
        against a written definition of done.
      </p>
    </section>

    <section>
      <h2 id="setup" tabindex="-1">Set it up yourself</h2>
      <p>
        Daylight is open source under the Apache 2.0 license, at
        <a href={REPO}>12-Triangles/Daylight</a>. It is an early, experimental
        release, not a supported appliance, so start with the demo and read the
        code before trusting it with a real household.
      </p>

      <h3 id="setup-demo" tabindex="-1">1. Try the local demo</h3>
      <p>
        You need Node 22.18 or newer and Java 21 or newer, for the Firebase
        emulators. From the Daylight folder:
      </p>
      <pre><code>npm ci
npm run setup</code></pre>
      <p>
        Choose <strong>Local demo</strong>. The script builds the app, starts
        the emulators, loads a fictional family, and prints the address and
        pairing steps. The demo PIN is 2468. To try the phone side on the same
        computer, open the demo in a second browser profile at phone width,
        choose <strong>Sign in with Google</strong>, add an emulator account as
        <code>alex@example.com</code>, and enter the pairing code the board
        shows.
      </p>

      <h3 id="setup-household" tabindex="-1">2. Run your own household</h3>
      <p>
        Run the same command and choose <strong>Household Firebase
        project</strong>. Each household runs its own Firebase project, so you
        need the Google Cloud CLI, a billing account, and a Google account set
        aside for the household. Screensaver photos also need a TinyPNG API
        key. The script creates what is missing, prepares the household
        spreadsheet and grocery list, walks you through the console steps for
        sign-in and Google OAuth, and shows where it will deploy before it
        does.
      </p>
      <p>
        The code is free, but cloud usage, kiosk software, hardware, and
        optional AI services can cost money; set billing alerts. Choose your
        own board PIN, never the demo one. The
        <a href="{REPO}/blob/main/docs/setup.md">setup guide</a> covers the
        manual steps and recovery, alongside the
        <a href="{REPO}/blob/main/docs/privacy.md">privacy</a> and
        <a href="{REPO}/blob/main/docs/architecture.md">architecture</a> notes.
      </p>

      <h3 id="setup-pair" tabindex="-1">3. Pair a display</h3>
      <p>
        Open Daylight on the display and on your phone. Sign in on the phone as
        an approved adult, go to <strong>Settings → Pair a board</strong>, and
        enter the six-character code the display shows. After the first
        pairing the phone opens <strong>Set up your household</strong>: people
        and time zone, calendar, chores, rewards, kitchen inventory, and dinner
        preferences. <strong>Continue</strong> skips a step and
        <strong>Finish later</strong> picks it up again from Settings. More
        displays can pair at any time and share the same setup.
      </p>

      <h3 id="setup-wall" tabindex="-1">4. Put it on the wall</h3>
      <p>
        Any screen with a browser can show the board. For a dedicated panel,
        the <a href="#photo-frame" onclick={(event) => jumpTo(event, 'photo-frame')}>photo
        frame steps</a> above cover Developer mode, FreeKiosk, and starting up
        in portrait. The Chrome 111 support exists for that older Android
        panel; a new install should use a maintained browser and operating
        system.
      </p>

      <h3 id="setup-develop" tabindex="-1">5. Develop and contribute</h3>
      <p>The same checks run before every change:</p>
      <pre><code>npm run lint
npm run typecheck
npm test
npm run build
npm run compat
npm run test:emulators</code></pre>
      <p>
        Browser tests need Playwright's Chromium
        (<code>npx playwright install chromium</code>) and the pinned Chrome 111
        (<code>bash scripts/get-chromium-111.sh</code>), then
        <code>npm run test:e2e</code>. Read the
        <a href="{REPO}/blob/main/CONTRIBUTING.md">contributing guide</a> and
        <a href="{REPO}/blob/main/SECURITY.md">security policy</a> before
        opening an issue. It is a community project with no support promise.
      </p>
    </section>

    <div class="closing-note">
      Daylight is a personal build by 12 Triangles.
    </div>
  </article>
</div>
