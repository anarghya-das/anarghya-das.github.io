import { mkdir, writeFile, readdir, copyFile, lstat } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { stringify } from 'yaml'
const [action,...args]=process.argv.slice(2)
const root=resolve('content/blog')
if(action==='new'){
  const title=args.join(' ').trim()
  const slug=title.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
  if(!slug)throw Error('Provide a title, for example npm run post -- How do we hear?')
  const target=join(root,'posts',slug+'.md')
  const fields={title,date:new Date().toISOString().slice(0,10),draft:true,topic:'General',summary:'Draft summary'}
  await writeFile(target,'---\n'+stringify(fields)+'---\n\nWrite your article here.\n',{flag:'wx'})
  console.log('Created draft',target)
}else if(action==='export'){
  // Create a new, isolated editorial workspace. No personal data files or source code.
  const target=resolve(args[0]||'editor')
  await mkdir(target)
  await copyFile(join(root,'.pages.yml'),join(target,'.pages.yml'))
  for(const dir of ['posts','uploads']){
    await mkdir(join(target,dir))
    for(const file of await readdir(join(root,dir)).catch(err=>{
      if(err.code==='ENOENT')return []
      throw err
    })){
      if(!(dir==='posts'?/^[a-z0-9-]+\.md$/:/^[\w.-]+\.(png|webp|avif|jpe?g|gif)$/i).test(file))continue
      const source=join(root,dir,file)
      if(!(await lstat(source)).isFile())throw Error('Only regular files are allowed')
      await copyFile(source,join(target,dir,file))
    }
  }
  console.log('Prepared private editorial folder',target)
}else if(action==='accept'){
  const {accept}=await import('./accept.mjs')
  await accept(args[0],resolve(process.env.BLOG_DIR||'editor'),root)
  console.log('Accepted locally. Review the diff before committing.')
}else throw Error('Choose new, export or accept')
