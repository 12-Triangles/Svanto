import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'

// The Daylight demo's sandboxed frame loads its scripts from a `null` origin. Firebase Hosting
// sends the production header (firebase.json).
const cors = { origin: 'null' }

export default defineConfig({
  plugins: [svelte()],
  server: { cors },
  preview: { cors },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
  },
})
