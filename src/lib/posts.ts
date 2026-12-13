import { readFileSync, readdirSync, lstatSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { parse } from 'yaml'
import MarkdownIt from 'markdown-it'
import { z } from 'zod'
import { person, record } from './data.ts'
import { path } from './urls.ts'

export const blogDir=resolve(process.env.BLOG_DIR || 'content/blog')
const text=z.string().trim().min(1)
const author=z.object({
  name:text, affiliation:z.string().optional(), url:z.union([z.literal(''),z.url({protocol:/^https?$/})]).optional()
})
const post=z.object({
  title:text, summary:text, topic:text, date:z.iso.date(), authors:z.array(author).optional(),
  paper:z.string().optional(), cover:z.string().optional(), alt:z.string().optional(),
  engineering:z.string().optional(), research:z.string().optional()
})
// Collect only images used by published entries. Never copy the entire uploads folder.
function upload(url:string,images:Set<string>){
  if(!/^\/uploads\/[a-zA-Z0-9_-][a-zA-Z0-9_.-]*\.(png|jpe?g|webp|avif|gif)$/i.test(url))
    throw Error('Use an image from /uploads/ with a URL-safe filename: '+url)
  images.add(url.slice(1))
  return path(url.slice(1))
}
const markdown=new MarkdownIt({html:false})
const image=markdown.renderer.rules.image!
markdown.renderer.rules.image=(tokens,i,options,env,renderer)=>{
  const token=tokens[i]
  if(!(env?.images instanceof Set))throw Error('Missing article image collection')
  token.attrSet('src',upload(String(token.attrGet('src')||''),env.images))
  token.attrSet('loading','lazy')
  return image(tokens,i,options,env,renderer)
}
const link=markdown.renderer.rules.link_open
markdown.renderer.rules.link_open=(tokens,i,options,env,renderer)=>{
  const token=tokens[i], href=String(token.attrGet('href')||'')
  if(href.startsWith('/'))token.attrSet('href',path(href.slice(1)))
  return link?link(tokens,i,options,env,renderer):renderer.renderToken(tokens,i,options)
}
export function readPost(file:string,dir=blogDir,includeDrafts=process.env.REVIEW_DRAFTS==='1'){
  const images=new Set<string>()
  const id=file.slice(0,-3)
  const source=join(dir,'posts',file)
  if(!lstatSync(join(dir,'posts')).isDirectory())throw Error('Invalid posts folder')
  if(!lstatSync(source).isFile())throw Error('Only regular Markdown files are allowed')
  const raw=readFileSync(source,'utf8')
  const match=/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/.exec(raw)
  if(!match)throw Error('Missing front matter in '+file)
  const meta=parse(match[1])
  // Explicit approval is required. Missing or malformed draft flags stay private.
  const draft=meta?.draft!==false
  if(draft && !includeDrafts)return []
  if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id))throw Error('Invalid post slug: '+file)
  const fields=post.parse(meta)
  const {cover,alt,engineering,research}=fields
  if(cover&&!alt?.trim())throw Error('Missing cover description in '+file)
  const multi=!!(engineering?.trim()||research?.trim())
  const levels=[
    {label:'Everyday',body:text.parse(match[2]),index:1},
    {label:'Engineering',body:engineering,index:2},
    {label:'Research',body:research,index:3}
  ].filter(level=>level.body?.trim()).map(({label,body,index})=>({
    label,html:markdown.render(body!,{images}),id:id+'-'+index
  }))
  const authors:z.infer<typeof author>[]=fields.authors?.length?fields.authors:[{name:person.name,url:path()}]
  return [{...fields,id,draft,levels,multi,authors,images,cover:cover?upload(cover,images):undefined,
    paper:fields.paper?record(fields.paper):undefined}]
}
export const stories=readdirSync(join(blogDir,'posts')).filter(f=>f.endsWith('.md')).flatMap(file=>{
  try{return readPost(file)}catch(error){throw Error('Error in '+file+': '+error)}
}).sort((a,b)=>b.date.localeCompare(a.date)||a.id.localeCompare(b.id))
export const images=new Set(stories.flatMap(story=>[...story.images]))
export type Story=typeof stories[number]
