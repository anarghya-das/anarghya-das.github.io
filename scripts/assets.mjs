import { copyFile, mkdir, rm, writeFile, lstat } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import sharp from 'sharp'
import { writeCards } from './cards.mjs'
import { writeLibrary } from '../library.js'
import { papers, featured } from '../src/lib/data.ts'
import { images, stories, blogDir } from '../src/lib/posts.ts'
import { canonical, path } from '../src/lib/urls.ts'

const out=process.env.REVIEW_DRAFTS==='1'?'.review-assets':'.assets'
await rm(out,{force:true,recursive:true})
await mkdir(join(out,'figures'),{recursive:true})
await writeLibrary(papers,'.',out)
for(const file of ['portrait.jpeg','scroll.js','portfolio.js','analytics.js'])
  await copyFile(file,join(out,file))
await copyFile('downloads/anarghya_cv.pdf',join(out,'anarghya_cv.pdf'))
for(const {id,figure} of featured){
  if(!figure)continue
  const source='figures/'+id+'.png'
  await copyFile(source,join(out,source))
  await sharp(source).resize({width:1280,withoutEnlargement:true}).webp({quality:90}).toFile(join(out,'figures',id+'.webp'))
}
await mkdir(join(out,'uploads'))
for(const file of images){
  const source=join(blogDir,file)
  if(!(await lstat(source)).isFile() || (await lstat(join(blogDir,'uploads'))).isSymbolicLink())
    throw Error('Invalid blog upload '+file)
  await sharp(source,{animated:true}).toFile(join(out,file))
}
await writeFile(join(out,'.nojekyll'),'')
await writeFile(join(out,'robots.txt'),'User-agent: *\nAllow: /\nSitemap: '+canonical('sitemap-index.xml')+'\n')

await writeCards(out,stories)

// Static redirects preserve existing bookmarks and hashes, even on hosts without rewrite rules.
const aliases={
  'chapters.html':'', 'about/index.html':'', 'writing.html':'blog/',
  ...Object.fromEntries(['research','publications','recognition','blog'].map(p=>[p+'.html',p+'/'])),
  ...Object.fromEntries(stories.map(s=>['blog-'+s.id+'.html','blog/'+s.id+'/']))
}
for(const [name,destination] of Object.entries(aliases)){
  const fallback=path(destination)
  const writing=name==='writing.html'?Object.fromEntries(stories.flatMap(s=>
    [s.id,...s.levels.map(l=>l.id)].map(key=>[key,path('blog/'+s.id+'/')]))):{}
  const script=`const routes=${JSON.stringify(writing)}, key=location.hash.slice(1)
    const target=Object.hasOwn(routes,key)?routes[key]:${JSON.stringify(fallback)}
    location.replace(target+location.search+location.hash)`
  const target=join(out,name)
  await mkdir(dirname(target),{recursive:true})
  await writeFile(target,`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Page moved</title>
    <link rel="canonical" href="${canonical(destination)}"><script>${script}</script>
    <noscript><meta http-equiv="refresh" content="0;url=${fallback}"></noscript></head>
    <body><a href="${fallback}">Continue</a></body></html>`)
}
if(process.env.UB_BUILD){
  await mkdir(join(out,'cv'))
  await copyFile(join(out,'anarghya_cv.pdf'),join(out,'cv','Anarghya_CV.pdf'))
}
