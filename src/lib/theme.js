// Inlined in the head so an explicit preference takes effect before first paint.
;(()=>{
  const root=document.documentElement
  const system=window.matchMedia('(prefers-color-scheme: dark)')
  const key='das-portfolio-theme'
  let preference
  function apply(){
    const dark=preference==='dark'||(preference!=='light'&&system.matches)
    const theme=dark?'dark':'light'
    const button=document.querySelector('.theme-toggle')
    if(button){
      button.setAttribute('aria-pressed',String(dark))
      button.title=dark?'Switch to light mode':'Switch to dark mode'
    }
    if(root.dataset.theme===theme)return
    root.dataset.theme=theme
    document.dispatchEvent(new Event('themechange'))
  }
  function restore(){
    try{preference=localStorage.getItem(key)}catch{}
    apply()
  }
  restore()
  system.addEventListener('change',apply)
  window.addEventListener('storage',event=>{
    if(event.key===key||event.key===null)restore()
  })
  window.addEventListener('pageshow',event=>{if(event.persisted)restore()})
  document.addEventListener('DOMContentLoaded',()=>{
    const button=document.querySelector('.theme-toggle')
    if(!button)return
    apply()
    button.onclick=()=>{
      preference=root.dataset.theme==='dark'?'light':'dark'
      try{localStorage.setItem(key,preference)}catch{}
      apply()
    }
  })
})()
