const search=document.querySelector('.search')
if(search){
  const field=search.querySelector('input')
  const records=Array.from(document.querySelectorAll('.record'))
  const buttons=document.querySelectorAll('[data-filter]')
  let group='all'
  function filter(){
    const terms=field.value.trim().toLowerCase().split(/\s+/)
    let count=0
    for(const record of records){
      const text=(record.textContent+' '+record.dataset.tags).toLowerCase()
      const match=group==='all'||group===record.dataset.group||(group==='lead'&&record.dataset.lead==='true')
      record.hidden=!match||!terms.every(term=>text.includes(term))
      if(!record.hidden)count++
    }
    search.querySelector('output').textContent=count?count+' of '+records.length:'No matches'
    for(const button of buttons)button.setAttribute('aria-pressed',String(button.dataset.filter===group))
  }
  for(const button of buttons)button.onclick=()=>{group=button.dataset.filter;filter()}
  field.oninput=filter
  window.addEventListener('pageshow',filter)
  function revealPaper(){
    const selected=document.getElementById(location.hash.slice(1))
    if(!selected?.matches('.record'))return
    if(selected.hidden){group='all';field.value='';filter()}
    selected.scrollIntoView({block:'start'})
  }
  window.addEventListener('hashchange',revealPaper)
  filter()
  revealPaper()
}

const localPreview=location.protocol==='file:'||location.hostname.endsWith('.localhost')||location.hostname==='localhost'||location.hostname==='127.0.0.1'
const shareLabel=localPreview?'Copy explanation':document.querySelector('.levels')?'Copy link to this level':'Copy article link'
function showLevel(level){
  const article=level.closest('article')
  for(const button of article.querySelectorAll('.levels button[aria-controls]')){
    const panel=document.getElementById(button.getAttribute('aria-controls'))
    panel.hidden=level!==panel
    panel.classList.toggle('chosen',level===panel)
    button.setAttribute('aria-pressed',String(!panel.hidden))
  }
  article.querySelector('.share').textContent=shareLabel
}
for(const button of document.querySelectorAll('.levels button')){
  button.onclick=()=>{
    const panel=document.getElementById(button.getAttribute('aria-controls'))
    showLevel(panel)
    try{history.replaceState(null,'','#'+panel.id)}catch{}
  }
}
for(const button of document.querySelectorAll('.share')){
  button.textContent=shareLabel
  button.onclick=async()=>{
    const article=button.closest('article')
    const level=article.querySelector('.explanation:not([hidden])')
    const url=new URL(location.href)
    if(article.querySelector('.levels'))url.hash=level.id
    const payload=localPreview?[article.querySelector('h1').textContent,level.innerText,article.querySelector('.basis>a')?.href].filter(Boolean).join('\n\n'):url.href
    try{
      await navigator.clipboard.writeText(payload)
      button.textContent=localPreview?'Explanation copied':'Link copied'
    }catch{
      const input=document.createElement('textarea')
      input.value=payload
      input.readOnly=true
      input.setAttribute('aria-label','Select and copy')
      input.onblur=()=>input.remove()
      button.after(input)
      input.focus()
      input.select()
    }
  }
}
// Keep every explanation readable when scripting is disabled.
for(const tabs of document.querySelectorAll('.levels')){
  tabs.hidden=false
  showLevel(tabs.closest('article').querySelector('.explanation'))
}
function loadLevel(){
  const target=document.getElementById(location.hash.slice(1))
  if(target?.matches('.explanation')){
    showLevel(target)
    window.scrollTo(0,0)
  }
}
window.addEventListener('hashchange',loadLevel)
loadLevel()
