<svelte:head>
  <title>Daylight Board — 12 Triangles</title>
</svelte:head>

<script>
  import { tick } from 'svelte'
  import CaseStudy, { jumpTo } from '../lib/CaseStudy.svelte'

  // The demo is static files with no backend, rebuilt from the Moonlight repo (docs/runbook.md).
  const BOARD_WIDTH = 810
  const BOARD_HEIGHT = 1440

  const PHONE_WIDTH = 360
  const PANE_GAP = 24

  let demoOpen = $state(false)
  let demoRun = $state(0)
  let demoWidth = $state(0)
  let startButton = $state()
  // Below this width the board is too small to read beside the phone, so the phone app is the only view.
  const split = $derived(demoWidth >= 760)
  const boardWidth = $derived(demoWidth - PHONE_WIDTH - PANE_GAP)
  const phoneWidth = $derived(split ? PHONE_WIDTH : Math.min(demoWidth, 390))
  const paneHeight = $derived(split ? Math.round((boardWidth * BOARD_HEIGHT) / BOARD_WIDTH) : 640)

  function focusDemo(event) {
    event.currentTarget.focus({ preventScroll: true })
  }

  async function closeDemo() {
    demoOpen = false
    await tick()
    startButton?.focus()
  }

  const REPO = 'https://github.com/12-Triangles/Daylight'
  const facts = [
    { label: 'Published', value: 'November 2026' },
    { label: 'Stack', value: 'Svelte, Firebase, Android, FreeKiosk' },
    { label: 'Scope', value: 'Personal build, open source' },
    { label: 'Source', value: '12-Triangles/Daylight', href: REPO },
  ]
</script>

<style>
  .demo {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 18px;
  }

  .demo-frame {
    position: relative;
    overflow: hidden;
    border: 1px solid rgba(38, 40, 43, 0.12);
    box-shadow: 0 18px 40px -24px rgba(38, 40, 43, 0.35);
  }

  .demo-panes {
    position: relative;
    display: flex;
    justify-content: center;
    gap: 24px;
  }

  .demo-frame {
    flex: none;
    background: #fbf7ee;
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
  }

  .demo-cover button {
    box-shadow: 0 10px 24px -10px rgba(38, 40, 43, 0.55);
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
    transition: background-color 200ms ease-out;
  }

  .demo button:hover {
    background: #5a1874;
  }

  .demo-actions {
    display: flex;
    justify-content: center;
    gap: 12px;
  }

  @media (max-width: 760px) {
    .demo {
      gap: 12px;
    }
  }

  .demo-note {
    max-width: 46ch;
    margin: 0;
    font-size: 14px;
    line-height: 1.6;
    text-align: center;
    color: #55575c;
  }

  .shots {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
    gap: 24px;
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
    margin-top: 0;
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

  dl {
    margin: 0 0 20px;
  }

  dt {
    margin-top: 16px;
    font-weight: 700;
    color: #201824;
  }

  dd {
    margin: 0;
  }

  /* Matches the facts list in CaseStudy's cover. */
  .facts {
    margin: 56px 0 0;
    border-top: 1px solid rgba(42, 24, 51, 0.12);
  }

  .facts div {
    display: grid;
    grid-template-columns: 7.5em minmax(0, 1fr);
    gap: 16px;
    padding: 12px 0;
    border-bottom: 1px solid rgba(42, 24, 51, 0.12);
  }

  .facts dt {
    margin: 0;
    padding-top: 3px;
    font-size: 11px;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: #6a5d70;
  }

  .facts dd {
    font-size: 16px;
    line-height: 1.5;
    color: #201824;
  }
</style>

<CaseStudy
  title="Daylight Board"
  logo="/assets/daylight.svg"
  standfirst="A family board for the kitchen wall, built on the calendar and lists a family already owns."
  back={{ href: '/', label: 'Back to 12 Triangles' }}>
    <section>
      <h2 id="how-we-built-it" tabindex="-1">Inspiration and how it was built</h2>
      <p>
        Daylight was inspired by
        <a href="https://www.skylightframe.com/">Skylight</a>, the family
        calendar frame, and by the shared Gmail account our family already
        runs. We listed every Skylight feature and mapped each one to a Google
        service the family already had: events to Google Calendar, lists to
        Google Tasks, chores and stars to Google Sheets. That list became 40+
        tasks for agents and 10 for people.
      </p>
      <p>
        Those tasks were built with Claude Code, each piece of work in its own
        branch. A person approved the mocks and checked builds on the panel. The first version of the app was
        Angular; a later port to Svelte 5 and Vite kept the screens and the
        Chrome 111 requirement.
      </p>
    </section>

    <section>
      <h2 id="features" tabindex="-1">Features</h2>
      <figure class="shots wide">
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
        FreeKiosk is an open source kiosk app that works without Google Play
        Services, which the frame doesn't have. It keeps the board on screen
        and everything else out of reach. We backed up the device policy files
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
      <h2 id="skills" tabindex="-1">Skills used</h2>
      <dl>
        <dt>Impeccable</dt>
        <dd>
          Shaped the design brief, documented the design system from the
          finished mocks, and ran the finish review on each screen.
          From <a href="https://github.com/pbakaus/impeccable">pbakaus/impeccable</a>.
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
          From <a href="https://github.com/mattpocock/skills">mattpocock/skills</a>.
        </dd>
        <dt>Improve Codebase Architecture and Codebase Design</dt>
        <dd>
          Found seven places to simplify. One result is a single module for the
          chore rules that four screens had each been handling.
          Both are from
          <a href="https://github.com/mattpocock/skills">mattpocock/skills</a>.
        </dd>
        <dt>Ponytail Audit</dt>
        <dd>
          Reviewed the whole repository and led to fixes for blank spreadsheet
          cells and taps on list items that were still being saved.
          From <a href="https://github.com/DietrichGebert/ponytail">DietrichGebert/ponytail</a>.
        </dd>
        <dt>Diagram Design</dt>
        <dd>
          Drew the architecture diagram of devices, Firebase, and the family's
          Google account.
          From <a href="https://github.com/cathrynlavery/diagram-design">cathrynlavery/diagram-design</a>.
        </dd>
      </dl>
      <p>
        Claude Code's <code>/goal</code> command carried two of the larger
        jobs, the frame conversion and the Svelte port, by checking the work
        against a written definition of done.
      </p>
    </section>

    <section>
      <h2 id="speed" tabindex="-1">Speed optimizations</h2>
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
        Just before that work, an Atomic Design refactor rebuilt the interface
        from small shared parts: atoms, molecules, organisms, templates, and
        pages. It cut component overhead for the people and agents editing it.
        Repeated rows, chips, cards, and sheets became shared components, and
        global CSS fell from 3,949 lines to 498 as styles moved into the
        components that use them. Components below the page level take data
        through props, and lint rules keep Firestore listeners out of them. The
        refactor was meant to change nothing on screen, so the timings above
        belong to the work that followed.
      </p>
      <p>
        Motion follows the spring timings of Fluid Functionalism, ported to
        what Chrome 111 can run, and respects reduced motion. Reminders are
        built for phones, because the panel cannot receive web push, but push
        is not switched on yet. If the network drops, the board shows its saved copy and queues supported changes
        until it reconnects.
      </p>
    </section>

    <section class="wide">
      <h2 id="architecture" tabindex="-1">Architecture</h2>
      <h3 id="shared-by-the-family" tabindex="-1">Shared by the family</h3>
      <p>
        Events live in Google Calendar, lists in Google Tasks, and chores and
        stars in a Google Sheet, all in the family's own account. Firebase
        keeps a working copy for the board. Google credentials stay on the
        server, so the device on the wall never holds them.
      </p>
      <figure class="diagram wide">
        <div class="diagram-scroll">
          <img
            src="/assets/daylight-architecture.svg"
            width="720"
            height="908"
            loading="lazy"
            alt="Architecture: KIDA reads public school and team calendars, works on the family Google account directly, and never uses Firestore. In Firebase, sync jobs read Google every two to five minutes into Firestore, write-back functions send device changes to Google, and an hourly job adds weather from Open-Meteo. Notify sends alert email; its push to phones is built but off. The wall board and phone app stay in live sync with Firestore and call functions for unlocking and pairing. Phone photos go to Cloud Storage, through TinyPNG, and on to the board." />
        </div>
        <figcaption>
          Google holds the family's data; Firebase keeps the working copy the
          wall and phones read. Phone push is built but not switched on.
        </figcaption>
      </figure>
      <p>
        For family data, the board and phones use only Firestore. Its rules deny
        everything that is not explicitly allowed. Because the synced data is
        rebuilt from Google, the family can still read it in the stock Google
        apps if Firebase goes away. An hourly job adds the forecast from
        Open-Meteo for home and for event locations.
      </p>
      <p>
        An adult pairs the wall from a phone, which gives it a limited identity
        of its own. Settings and other adult actions on the wall sit behind a
        PIN, checked by a function so its hash never reaches the board. Adults
        sign in on their phones with Google, against an approved list.
      </p>
      <p>
        An AI assistant called KIDA helps keep things current, such as turning
        a school message into a calendar event. It runs in the cloud with its own
        access to the family's Google account and never touches Firestore, so
        its changes reach the board through the same sync as any other Google
        edit. Its instructions are to propose
        changes to anything a person created and leave the decision to an adult.
      </p>

      <h3 id="oat-milk" tabindex="-1">Following the oat milk</h3>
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

      <h3 id="photo-path" tabindex="-1">The photo path</h3>
      <p>
        Screensaver photos are optional, and they are the only thing that uses
        TinyPNG. An adult's phone uploads the original to Cloud Storage, then
        calls a function that checks the adult, the upload, and the 200-photo
        limit before spending any TinyPNG quota.
      </p>
      <figure class="diagram wide">
        <div class="diagram-scroll">
          <img
            src="/assets/daylight-photo-path.svg"
            width="720"
            height="540"
            loading="lazy"
            alt="Photo path: the phone picks a photo, uploads it to Storage, and calls the add photo function. When deployed, TinyPNG fits it to 1440 by 2560 as a JPEG; if that fails, nothing is stored and the phone shows why. A local emulator without an API key skips TinyPNG. The photo is saved to Cloud Storage, added to the photo list in Firestore, and loaded by the board's screensaver. The function then tries to delete the original upload." />
        </div>
        <figcaption>
          A deployed board always optimizes photos; only the local emulator can
          skip it.
        </figcaption>
      </figure>
      <p>
        TinyPNG fits each photo to the panel and returns a JPEG, never scaled
        up. The function saves it, adds its address to a list in Firestore, and
        the board picks it up from there. If TinyPNG fails, nothing is stored
        and the phone shows why. Either way, the function then tries to delete the
        original.
      </p>
    </section>

    <section class="wide">
      <h2 id="demo" tabindex="-1">Live demo</h2>
      <div class="demo wide" bind:clientWidth={demoWidth}>
        <div class="demo-panes">
          {#if split}
            <div class="demo-frame" style:width="{boardWidth}px" style:height="{paneHeight}px">
              {#if demoOpen}
                {#key demoRun}
                  <!-- No allow-same-origin: the demo gets an opaque origin, apart from this site. Its forms
                       are handled in script; the CSP in firebase.json stops any real submission. -->
                  <iframe
                    src="/daylight-demo/index.html"
                    title="Daylight wall board demo"
                    sandbox="allow-scripts allow-forms"
                    referrerpolicy="no-referrer"
                    width={BOARD_WIDTH}
                    height={BOARD_HEIGHT}
                    style:transform="scale({boardWidth / BOARD_WIDTH})"
                    onload={focusDemo}></iframe>
                {/key}
              {/if}
            </div>
          {/if}
          <div class="demo-frame" style:width="{phoneWidth}px" style:height="{paneHeight}px">
            {#if demoOpen}
              {#key demoRun}
                <iframe
                  src="/daylight-demo/index.html"
                  title="Daylight phone demo"
                  sandbox="allow-scripts allow-forms"
                  referrerpolicy="no-referrer"
                  width={phoneWidth}
                  height={paneHeight}
                  onload={split ? null : focusDemo}></iframe>
              {/key}
            {/if}
          </div>
          {#if !demoOpen}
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
        <p class="demo-note">
          This is the real app with a sample family. It runs only in your browser,
          connects to nothing, and forgets everything when you reset or leave.
          {#if split}
            The wall board is on the left and the phone app adults use is on the
            right. Adult areas on the board ask for a PIN; any four digits open
            them here. The two views run separately, so a change in one does not
            appear in the other.
          {/if}
        </p>
      </div>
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
</CaseStudy>
