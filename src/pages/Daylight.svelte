<svelte:head>
  <title>Daylight Board — 12 Triangles</title>
</svelte:head>

<script>
  import { onMount } from 'svelte'
  import { link } from 'svelte-spa-router'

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

  article {
    font-size: 18px;
    line-height: 1.95;
    color: #403547;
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

<div class="page">
  <a use:link href="/" class="back-link">← Back to 12 Triangles</a>

  <header class="header">
    <div class="eyebrow">Project / November 2026</div>
    <h1>Daylight Board</h1>
    <div class="standfirst">
      A family board for the kitchen wall, built on the calendar and lists a
      family already owns.
    </div>
    <div class="meta">
      <span>Svelte</span>
      <span>Firebase</span>
      <span>Personal Build</span>
    </div>
  </header>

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

    <section>
      <h2>What the wall is for</h2>
      <p>
        Daylight runs on a 27-inch touch panel hung in portrait. Walking past,
        you can read what is happening today, who needs to be where, and what
        is left on the grocery list. Kids tick off chores and collect stars
        without signing in to anything. Adults use the same app on their phones.
      </p>
      <p>
        The board is furniture first. The smallest text on the wall is 24
        pixels, touch targets are at least 64, and most actions are meant to
        take one or two taps.
      </p>
    </section>

    <section>
      <h2>Following the oat milk</h2>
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
    </section>

    <section>
      <h2>Building for a frozen browser</h2>
      <p>
        The panel runs Android 10 with a web view that stopped at Chrome 111.
        Builds target that version, and browser tests run on a pinned copy of
        it, so compatibility problems show up before they reach the wall.
      </p>
      <p>
        Speed came from removing repeated work. Chores was expanding the same
        recurring dates for several people and days. Reusing those dates took
        the first visit from about 500 to about 150 milliseconds, measured in a
        browser test with the CPU throttled six times. That is a development
        measurement; it was not taken on the panel itself.
      </p>
    </section>

    <section>
      <h2>Owned by the family</h2>
      <p>
        Events live in Google Calendar, lists in Google Tasks, and chores and
        stars in a Google Sheet, all in the family's own account. Firebase
        keeps a working copy for the board. Google credentials stay on the
        server, so the device on the wall never holds them.
      </p>
      <p>
        An AI assistant called KIDA helps keep things current, such as turning
        a school message into a calendar event. Its instructions are to propose
        changes to anything a person created and leave the decision to an adult.
      </p>
    </section>

    <div class="closing-note">
      Daylight is a personal build by 12 Triangles.
    </div>
  </article>
</div>
