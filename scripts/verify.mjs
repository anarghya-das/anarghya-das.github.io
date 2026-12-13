import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { parse } from 'parse5'
import sharp from 'sharp'
import assert from 'node:assert/strict'
import { canonical, deployment } from '../src/lib/urls.ts'
import { stories } from '../src/lib/posts.ts'

const out=process.env.REVIEW_DRAFTS==='1'?'dist-review':process.env.UB_BUILD?'dist-ub':'dist'
const read=file=>readFileSync(join(out,file),'utf8')
const docs=new Map()
const links=[]
const sitemap=read('sitemap-0.xml')
const feed=read('rss.xml')
for(const file of readdirSync(out,{recursive:true})){
  assert(!/\.(mdx?|ya?ml|env|tex|ts|py)$/.test(file),'Unexpected source in output: '+file)
  if(!file.endsWith('.html'))continue
  const html=read(file)
  const ids=new Set()
  let themeButtons=0
  let preview
  const route=file.replace(/index\.html$/,'')
  docs.set(file,ids)
  const source=new URL(route,deployment)
  function visit(node){
    const a=Object.fromEntries((node.attrs||[]).map(({name,value})=>[name,value]))
    if(a.property==='og:image')preview=a.content
    if(node.tagName==='button'&&a.class==='theme-toggle'){
      assert(a['aria-label']&&a['aria-pressed']!=null,file+' theme accessibility')
      themeButtons++
    }
    if(node.tagName==='pre'&&a.class?.split(' ').includes('astro-code')){
      assert(a.style?.includes('--shiki-light:')&&a.style.includes('--shiki-dark:'),file+' syntax themes')
    }
    if(a.id){
      assert(!ids.has(a.id),'Duplicate ID in '+file+': '+a.id)
      ids.add(a.id)
    }
    if(node.tagName==='script'&&a.type==='application/ld+json')JSON.parse(node.childNodes[0].value)
    if(a.rel!=='canonical'&&(a.href||a.src))links.push([source,new URL(a.href||a.src,source)])
    for(const child of node.childNodes||[])visit(child)
  }
  visit(parse(html))
  if(html.includes('content="noindex"'))continue
  assert.equal(themeButtons,1,file+' theme toggle')
  assert(html.includes('rel="canonical" href="'+canonical(route)+'"'),file+' canonical')
  assert(sitemap.includes('<loc>'+canonical(route)+'</loc>'),file+' sitemap')
  assert(html.includes('application/ld+json'),file+' metadata')
  const story=stories.find(s=>route==='blog/'+s.id+'/')
  const card=story?'social/post-'+story.id+'.png':'social/profile.png'
  assert.equal(preview,canonical(card),file+' link preview')
  const {width,height}=await sharp(join(out,card)).metadata()
  assert.deepEqual([width,height],[1200,630],file+' preview size')
}
for(const [from,to] of links){
  if(to.origin!==deployment.origin)continue
  assert(to.pathname.startsWith(deployment.pathname),'Outside base: '+to.href)
  const file=decodeURIComponent(to.pathname.slice(deployment.pathname.length))+(to.pathname.endsWith('/')?'index.html':'')
  assert(existsSync(join(out,file)),from.href+' links to missing '+file)
  if(to.hash&&docs.has(file))assert(docs.get(file).has(decodeURIComponent(to.hash.slice(1))),from.href+' broken fragment '+to.href)
}
for(const story of stories)assert(feed.includes(canonical('blog/'+story.id+'/')),'Missing from RSS: '+story.id)
assert.equal([...docs.keys()].filter(f=>/^blog\/[^/]+\/index.html$/.test(f)).length,stories.length)
console.log('Verified',docs.size,'HTML files,',links.length,'references and',stories.length,'posts for',deployment.href)
