import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

/** Social previews need absolute links. Vercel provides the domain; SITE_URL overrides it. */
function socialTags(): Plugin {
  const host = process.env.SITE_URL ?? process.env.VERCEL_PROJECT_PRODUCTION_URL
  const url = host && `https://${host.replace(/^https?:\/\//, '').replace(/\/$/, '')}`
  return {
    name: 'social-tags',
    transformIndexHtml: () =>
      url
        ? [
            { tag: 'link', attrs: { rel: 'canonical', href: `${url}/` } },
            { tag: 'meta', attrs: { property: 'og:url', content: `${url}/` } },
            { tag: 'meta', attrs: { property: 'og:image', content: `${url}/og.png` } },
            { tag: 'meta', attrs: { name: 'twitter:image', content: `${url}/og.png` } },
          ]
        : [],
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), socialTags()],
})
