<script>
  import { link } from 'svelte-spa-router'
  import { posts } from '../data/posts.js'
  import CaseStudy from '../lib/CaseStudy.svelte'
  import HelloHermesAgent from '../content/hello-hermes-agent.svelte'

  let { params = {} } = $props()

  const contentMap = {
    'hello-hermes-agent': HelloHermesAgent
  }

  const post = $derived(posts.find((p) => p.slug === params.slug) ?? null)
  const ContentComponent = $derived(contentMap[params.slug] ?? null)
  const facts = $derived(
    post
      ? [
          { label: 'Published', value: post.date },
          { label: 'Type', value: post.category },
          { label: 'Topics', value: post.tags.join(', ') }
        ]
      : []
  )
  const back = { href: '/dodici', label: 'Back to Dodici Blog' }
</script>

<svelte:head>
  <title>{post ? `${post.title} — 12 Triangles` : '12 Triangles'}</title>
</svelte:head>

<style>
  .missing {
    max-width: 760px;
    margin: 0 auto;
    padding: 72px 20px 88px;
    font-size: 18px;
    line-height: 1.8;
    color: #4b4250;
  }

  .missing a {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 28px;
    text-decoration: none;
    text-transform: uppercase;
    letter-spacing: 0.12em;
    font-size: 11px;
    font-weight: 700;
    color: #6f1f8f;
  }
</style>

{#if post && ContentComponent}
  {#key params.slug}
    <CaseStudy title={post.title} standfirst={post.standfirst} {back} {facts}>
      <ContentComponent />
    </CaseStudy>
  {/key}
{:else}
  <div class="missing">
    <a use:link href={back.href}><svg class="arrow" viewBox="0 0 14 10" width="14" height="10" aria-hidden="true"><path d="M13 5H1.5M5.5 1 1.5 5l4 4" fill="none" stroke="currentColor" stroke-width="2" /></svg>{back.label}</a>
    <p>Post not found.</p>
  </div>
{/if}
