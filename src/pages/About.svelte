<svelte:head>
  <title>About — 12 Triangles</title>
</svelte:head>

<script>
  import { onMount } from 'svelte'
  let game
  let ready = $state(false)
  let failed = $state(false)
  const pressed = new Set()
  function send(message) {
    game?.contentWindow?.postMessage(message, location.origin)
  }
  function release() {
    pressed.clear()
    send({type: 'acty:stop'})
  }

  let isBigLogoVisible = $state(false)

  onMount(() => {
    window.scrollTo(0, 0)
    let visible = true
    function receive(e) {
      if(e.source !== game?.contentWindow || e.origin !== location.origin) return
      if(e.data?.type === 'is:ready') {
        ready = true
        failed = false
        send({type:'acty:visible', visible})
      }
      if(e.data?.type === 'acty:error') failed = true
    }
    function keyboard(e) {
      const down = e.type === 'keydown'
      if(!down && pressed.delete(e.code)){
        send({type:'acty:key', code:e.code, down:false})
        return
      }
      if(!down || !ready || !visible || e.altKey || e.ctrlKey || e.metaKey) return
      if(e.target !== document.body && e.target !== document.documentElement) return
      if(!/^Arrow(Up|Down|Left|Right)$|^Key[WASDCFLMQER]$|^Space$/.test(e.code)) return
      e.preventDefault()
      if(!e.repeat) {
        pressed.add(e.code)
        send({type:'acty:key', code:e.code, down:true})
      }
    }
    function updateVisibility(){
      const rect = game.getBoundingClientRect()
      const next = rect.top >= -8 && rect.top < innerHeight - 90
      if (visible === next) return
      visible = next
      if (!visible) release()
      send({type:'acty:visible',visible})
    }
    updateVisibility()
    window.addEventListener('scroll',updateVisibility,{passive:true})
    window.addEventListener('resize',updateVisibility)
    window.addEventListener('message',receive)
    window.addEventListener('keydown',keyboard)
    window.addEventListener('keyup',keyboard)
    window.addEventListener('blur',release)
    const timer = setTimeout(()=>{if(!ready)failed=true},15000)
    requestAnimationFrame(() => {
      isBigLogoVisible = true
    })
    return ()=>{
      window.removeEventListener('scroll',updateVisibility)
      window.removeEventListener('resize',updateVisibility)
      clearTimeout(timer)
      window.removeEventListener('message',receive)
      window.removeEventListener('keydown',keyboard)
      window.removeEventListener('keyup',keyboard)
      window.removeEventListener('blur',release)
    }
  })
</script>

<style>
  .header {
    display: flex;
    flex-direction: column;
    position: relative;
  }
  
  .big-logo {
    margin: 84px auto 0;
    position: relative;
    width: min(100%, 747px);
    aspect-ratio: 1834 / 1296;
    opacity: 0;
    transition: opacity 400ms ease;
    overflow: hidden;
  }
  .big-logo.is-visible {opacity:1}
  .big-logo img, .big-logo iframe {
    position:absolute;
    inset:0;
    width:100%;
    height:100%;
    border:none;
  }
  iframe {opacity:0;pointer-events:none}
  iframe.ready {opacity:1;pointer-events:auto}
  .drive-hint {
    margin: 12px auto 0;
    font-size: 14px;
    line-height: 1.5;
    color: #5a1874;
    text-align:center;
    font-weight:700;
  }
  @media (prefers-reduced-motion: reduce) { .big-logo {transition:none} }

  .company-text {
    text-align: center;
    font-size: 16px;
    margin: 32px auto;
    max-width: 680px;
    color: #222;
  }

  .about-text {
    text-align: center;
    font-size: 16px;
    margin: 16px auto 32px;
    max-width: 680px;
    color: #222;
  }

  .name {
    text-align: center;
    font-size: 24px;
    margin-top: 32px;
    font-weight: bold;
    color: #222;
  }

  .separator {
    background: #6f1f8f;
    margin: auto;
    width: 96px;
    height: 2px;
  }

  .thanks {
    text-align: center;
    font-size: 16px;
    font-weight: 700;
    margin: 32px auto;
    color: #222;
  }
</style>

<div class="header">
  <div class="big-logo" class:is-visible={isBigLogoVisible}>
    <img src="/assets/busstop.jpg" alt="12 Triangles bus stop" />
    <iframe bind:this={game} class:ready={ready && !failed}
      title="Acty City — use the arrow keys to drive"
      src="/acty-city/index.html?site=1" loading="eager"
      allow="gamepad; fullscreen" aria-describedby="drive-hint"></iframe>
  </div>
  <p class="drive-hint" id="drive-hint" aria-live="polite">
    {#if failed}Acty City requires a WebGL-capable browser.
    {:else if ready}Use the arrow keys to drive.
    {:else}Loading Acty City…{/if}
  </p>
  <div class="company-text">
    12 Triangles is a small but scrappy software startup located in Omaha, NE.
    <br />
    We love challenging what's possible and solving complex problems with simple
    solutions.
  </div>
  <div>
    <div class="separator"></div>
  </div>
  <div class="name">Tyler Kuster</div>
  <div class="about-text">
    is a creative mobile product developer who has designed and built successful
    apps across entertainment, finance, transportation, and other industries
    over the last 15 years.
  </div>
  <div>
    <div class="separator"></div>
  </div>
  <div class="name">Alum</div>
  <div class="about-text">
    <b>Ian Castillo</b>
    - Contributed to the development of Flair and other Angular apps. (2021)
  </div>
  <div class="thanks">Thanks for checking us out! ♥</div>
</div>
