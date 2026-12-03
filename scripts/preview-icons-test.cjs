const {setTheme}=require('./preview-theme-state.cjs')
const {chromium}=require(process.env.RUNNER_TEMP+'/browser/node_modules/playwright')
const fs=require('node:fs')
const assert=require('node:assert/strict')
const out='preview-evidence'
fs.mkdirSync(out,{recursive:true})
;(async()=>{
 const browser=await chromium.launch({headless:true})
 const report=[]
 try{
  for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
   for (const mode of ['light','dark','dim']) {
        const colorScheme=mode==='light'?'light':'dark'
    const context=await browser.newContext({viewport,colorScheme,deviceScaleFactor:1,locale:'hy-AM',isMobile:viewport.width===390,hasTouch:viewport.width===390})
    await setTheme(context,mode,'hy-AM')
    await context.addInitScript(()=>localStorage.setItem('welcomeModalShown','true'))
    const page=await context.newPage()
    for(const route of ['/','/profile/bsky.app','/search']){
     const id=viewport.width+'-'+mode+'-'+(route==='/'?'home':route.split('/').filter(Boolean).join('-'))
     const errors=[]
     const handler=e=>errors.push(e.message)
     page.on('pageerror',handler)
     try{
      await page.goto(process.env.SITE_URL+route,{waitUntil:'domcontentloaded',timeout:60000})
      await page.waitForFunction(()=>document.querySelector('#root')?.innerText.trim().length>0,{},{timeout:60000})
      await page.evaluate(()=>document.fonts.ready)
      await page.waitForTimeout(800)
      const info=await page.evaluate(()=>{
       const rect=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return {width:r.width,height:r.height,fontSize:s.fontSize,fontWeight:s.fontWeight,padding:s.padding,gap:s.gap,color:s.color}}
       const icons=[...document.querySelectorAll('#root svg')].filter(e=>e.getBoundingClientRect().width>0).map(e=>({viewBox:e.getAttribute('viewBox'),fill:e.querySelector('path')?.getAttribute('fill'),...rect(e)}))
       const postControls=[...document.querySelectorAll('[data-testid="replyBtn"],[data-testid="likeBtn"],[data-testid="repostBtn"]')].map(e=>({id:e.getAttribute('data-testid'),text:e.textContent,...rect(e),icons:[...e.querySelectorAll('svg')].map(rect)}))
       return {icons,postControls,overflow:document.documentElement.scrollWidth-innerWidth}
      })
      await page.screenshot({path:out+'/icons-'+id+'.png',animations:'disabled'})
      report.push({id,route,errors,...info})
      assert(info.icons.length>0,'No visible SVG icons at '+route)
      for(const control of info.postControls) assert(!/հզր|մլն|մլրդ/.test(control.text),'Localized compact counter')
     }finally{page.off('pageerror',handler);fs.writeFileSync(out+'/icon-pages.json',JSON.stringify(report,null,2))}
    }
    await context.close()
   }
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
