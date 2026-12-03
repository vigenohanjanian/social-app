const {setTheme} = require('./preview-theme-state.cjs')
const brand = require('../src/config/brand.json')
const accent = brand.colors.accents[brand.colors.defaultAccent]
const rgb = hex => 'rgb(' + hex.slice(1).match(/../g).map(v=>parseInt(v,16)).join(', ') + ')'
const {chromium} = require(process.env.RUNNER_TEMP + '/browser/node_modules/playwright')
const fs = require('node:fs')
const assert = require('node:assert/strict')
const crypto = require('node:crypto')
const url = process.env.SITE_URL
const out = 'preview-evidence'
fs.mkdirSync(out,{recursive:true})
;(async()=>{
  const browser=await chromium.launch({headless:true})
  const report=[]
  try{
    for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
      for(const mode of ['light','dark','dim']){
        const colorScheme=mode==='light'?'light':'dark'
        const id='signature-'+viewport.width+'-'+mode
        const context=await browser.newContext({viewport,colorScheme,locale:'hy-AM',deviceScaleFactor:1,isMobile:viewport.width===390,hasTouch:viewport.width===390})
        await setTheme(context,mode,'hy-AM')
        const page=await context.newPage()
        try{
          const asset=await context.request.get(url+'/sevagir-signature.png')
          assert(asset.ok(),'Signature PNG missing')
          const hash=crypto.createHash('sha256').update(await asset.body()).digest('hex')
          assert.equal(hash,'8d5b914e08970b632bbb476aa3faffd5620c959566763ba0f1ff032d98ec805a')
          await page.goto(url,{waitUntil:'domcontentloaded',timeout:60000})
          const dialog=page.getByRole('dialog').filter({hasText:'sevagir'}).first()
          await dialog.waitFor({timeout:60000})
          await page.evaluate(()=>document.fonts.ready)
          await page.waitForTimeout(600)
          const info=await dialog.evaluate(el=>{
            const rect=(e)=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return {x:r.x,y:r.y,width:r.width,height:r.height,fontSize:s.fontSize,fontWeight:s.fontWeight,lineHeight:s.lineHeight,letterSpacing:s.letterSpacing,color:s.color,background:s.backgroundColor,backgroundImage:s.backgroundImage,borderRadius:s.borderRadius,fontFamily:s.fontFamily}}
            const headline=[...el.querySelectorAll('*')].find(e=>e.textContent.includes('Քո մտքերը։')&&e.textContent.includes('Քո տարածքը։')&&getComputedStyle(e).backgroundImage.includes('linear-gradient'))
            const logo=el.querySelector('svg[width="26"]')
            const panel=[...el.querySelectorAll('div')].find(e=>getComputedStyle(e).maxWidth==='800px'&&getComputedStyle(e).maxHeight==='600px')
            const img=[...el.querySelectorAll('img')].find(i=>i.src.includes('sevagir-signature'))
            return {text:el.innerText,headline:headline?rect(headline):null,logo:logo?rect(logo):null,panel:panel?rect(panel):null,backdrop:getComputedStyle(el).backdropFilter,image:img?{loaded:img.complete&&img.naturalWidth>0,fit:getComputedStyle(img).objectFit}:null,dpr:devicePixelRatio,zoom:visualViewport.scale,buttons:[...el.querySelectorAll('[role="button"],button')].map(e=>({label:e.getAttribute('aria-label'),...rect(e)}))}
          })
          await page.screenshot({path:out+'/'+id+'.png',animations:'disabled'})
          report.push({id,hash,...info})
          assert(info.headline,'Approved Armenian headline/gradient missing')
          assert(info.text.includes('Քո ձայնը։')&&info.text.includes('Գրանցվել')&&info.text.includes('Բացահայտել Սևագիրը')&&info.text.includes('Արդեն ունե՞ս հաշիվ։')&&info.text.includes('Մուտք գործել'),'Approved Armenian copy missing')
          assert(info.logo&&Math.abs(info.logo.width-26)<0.5,'Logo width mismatch')
          assert.equal(await dialog.locator(`svg[width="26"] g[fill="${accent.primary_500}"]`).count(),1,'Final logo color missing')
          assert(info.panel&&Math.abs(info.panel.width-Math.min(viewport.width*.9,800))<1&&Math.abs(info.panel.height-Math.min(viewport.height*.9,600))<1,'Upstream modal bounds mismatch')
          assert(info.backdrop.includes('15px'),'Backdrop blur mismatch')
          const register=dialog.getByRole('button',{name:'Գրանցվել',exact:true})
          assert(Math.abs((await register.boundingBox()).width-200)<1,'Register button width mismatch')
          await page.mouse.move(0,0)
          assert.equal(await register.evaluate(e=>getComputedStyle(e).backgroundColor),rgb(accent.primary_500))
          if(viewport.width===1440){
            await register.hover()
            await page.waitForTimeout(250)
            assert.equal(await register.evaluate(e=>getComputedStyle(e).backgroundColor),rgb(accent.primary_600))
          }
          await page.keyboard.press('Tab')
          assert(await dialog.evaluate(e=>e.contains(document.activeElement)),'Focus escaped modal')
          await dialog.getByRole('button',{name:'Բացահայտել Սևագիրը',exact:true}).click()
          await dialog.waitFor({state:'hidden'})
        }catch(e){
          await page.screenshot({path:out+'/'+id+'-failure.png'}).catch(()=>{})
          report.push({id,error:String(e)})
          throw e
        }finally{
          fs.writeFileSync(out+'/signature-report.json',JSON.stringify(report,null,2))
          await context.close()
        }
      }
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
