const {chromium} = require(process.env.RUNNER_TEMP + '/browser/node_modules/playwright')
const fs = require('node:fs')
const assert = require('node:assert/strict')
const out='preview-evidence'
fs.mkdirSync(out,{recursive:true})
;(async()=>{
  const browser=await chromium.launch({headless:true})
  const report=[]
  try{
    for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
      for(const colorScheme of ['light','dark']){
        const context=await browser.newContext({viewport,colorScheme,locale:'hy-AM',deviceScaleFactor:1,isMobile:viewport.width===390,hasTouch:viewport.width===390})
        const page=await context.newPage()
        for(const route of ['/', '/search', '/profile/bsky.app']){
          const id='icons-'+viewport.width+'-'+colorScheme+'-'+(route==='/'?'home':route.split('/')[1])
          const errors=[]
          const handler=e=>errors.push(e.message)
          page.on('pageerror',handler)
          try{
            await page.goto(process.env.SITE_URL+route,{waitUntil:'domcontentloaded',timeout:60000})
            await page.waitForFunction(()=>document.querySelector('#root')?.innerText.trim().length>0&&!document.querySelector('#splash'),{},{timeout:60000})
            const dialog=page.getByRole('dialog').filter({hasText:'sevagir'}).first()
            if(await dialog.isVisible()){
              const close=dialog.getByRole('button',{name:/Բացահայտել Սևագիրը|Explore Sevagir/})
              if(await close.isVisible())await close.click()
            }
            await page.evaluate(()=>document.fonts.ready)
            if(route.startsWith('/profile'))await page.getByTestId('replyBtn').first().waitFor({timeout:30000}).catch(()=>{})
            const info=await page.evaluate(()=>{
              const measure=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return {width:r.width,height:r.height,color:s.color,fontSize:s.fontSize,fontWeight:s.fontWeight,fill:e.getAttribute('fill')}}
              const controls=[...document.querySelectorAll('[data-testid="replyBtn"],[data-testid="repostBtn"],[data-testid="likeBtn"],[data-testid="postBookmarkBtn"]')].slice(0,20).map(e=>({id:e.getAttribute('data-testid'),...measure(e),icons:[...e.querySelectorAll('svg')].map(i=>({...measure(i),paths:[...i.querySelectorAll('path')].map(p=>({d:p.getAttribute('d'),fill:p.getAttribute('fill')}))})),text:[...e.querySelectorAll('span')].filter(s=>/^[0-9.,]+[KMB]?$/.test(s.textContent.trim())).map(s=>({value:s.textContent,...measure(s)}))}))
              return {title:document.title,theme:document.documentElement.className,icons:document.querySelectorAll('svg').length,width:document.documentElement.scrollWidth,viewport:innerWidth,controls}
            })
            await page.screenshot({path:out+'/'+id+'.png',animations:'disabled'})
            report.push({id,...info,errors})
            assert(info.icons>0,'No icons rendered')
            assert(info.width<=info.viewport+2,'Horizontal overflow')
            for(const ctrl of info.controls)for(const counter of ctrl.text)assert.equal(counter.color,colorScheme==='light'?'rgb(117, 108, 137)':'rgb(169, 161, 187)')
          }catch(e){report.push({id,error:String(e),errors});throw e}
          finally{page.off('pageerror',handler);fs.writeFileSync(out+'/icon-audit.json',JSON.stringify(report,null,2))}
        }
        await context.close()
      }
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
