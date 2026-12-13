import { copyFile, mkdir, rm, writeFile, lstat } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import sharp from 'sharp'
import { writeLibrary } from '../library.js'
import { papers, person, featured } from '../src/lib/data.ts'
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

// Render cards at build time. Only escaped text and local, decoded images enter the SVG.
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
await mkdir(join(out,'social'))
for(const {id,title,topic,cover} of [{id:'home',title:person.name,topic:'Wearable sensing and AI'},...stories]){
  const lines=['']
  for(const word of title.split(/\s+/)){
    if(lines.at(-1).length+word.length>22 && lines.at(-1))lines.push('')
    lines[lines.length-1]=(lines.at(-1)+' '+word).trim()
  }
  if(lines.length>5)lines[4]+='…'
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <rect width="1200" height="630" fill="#f9f6ee"/>
    <text x="66" y="88" font-family="serif" font-size="44" font-style="italic" fill="#ae371a">@das</text>
    ${lines.slice(0,5).map((line,i)=>`<text x="66" y="${325-(Math.min(lines.length,5)-1)*34+i*68}" font-family="serif" font-size="${Math.min(62,1200/Math.max(...lines.map(s=>s.length)))}" fill="#26231d">${escape(line)}</text>`).join('')}
    <text x="66" y="566" font-size="27" font-family="sans-serif" fill="#ae371a">${escape(topic.slice(0,48))}</text></svg>`
  const photo=await sharp(cover?join(out,'uploads',cover.split('/').pop()):'portrait.jpeg')
    .resize(352,352).composite([{input:Buffer.from('<svg width="352" height="352"><circle cx="176" cy="176" r="176"/></svg>'),blend:'dest-in'}]).png().toBuffer()
  await sharp(Buffer.from(svg)).composite([{input:photo,left:787,top:139}]).png().toFile(join(out,'social',id+'.png'))
}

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
