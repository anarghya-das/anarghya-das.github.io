import { defineConfig } from 'astro/config'
import sitemap from '@astrojs/sitemap'
import { deployment, canonical } from './src/lib/urls.ts'

export default defineConfig({
  output: 'static',
  site: deployment.origin,
  base: deployment.pathname,
  outDir: process.env.REVIEW_DRAFTS==='1' ? './dist-review' : process.env.UB_BUILD ? './dist-ub' : './dist',
  publicDir: process.env.REVIEW_DRAFTS==='1' ? './.review-assets' : './.assets',
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [sitemap({
    serialize(item) {
      item.url = canonical(new URL(item.url).pathname.slice(deployment.pathname.length))
      return item
    }
  })],
})
