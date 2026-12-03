const {setTheme}=require('./preview-theme-state.cjs')
const {chromium} = require(process.env.RUNNER_TEMP + '/browser/node_modules/playwright')
const fs = require('node:fs')
const assert = require('node:assert/strict')
const url = process.env.SITE_URL
fs.mkdirSync('preview-evidence', {recursive: true})
;(async () => {
  const browser = await chromium.launch({headless:true})
  const report = []
  try {
    for (const viewport of [{width:1440,height:900},{width:390,height:844}]) {
      for (const mode of ['light','dark','dim']) {
        const colorScheme=mode==='light'?'light':'dark'
        for (const locale of ['hy-AM','en-US']) {
          const id = [viewport.width,mode,locale].join('-')
          const context = await browser.newContext({viewport,colorScheme,locale,isMobile:viewport.width===390,hasTouch:viewport.width===390})
          await setTheme(context,mode,locale)
          const page = await context.newPage()
          const errors = []
          page.on('pageerror', e=>errors.push(e.message))
          const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:60000})
          assert(response.ok())
          await page.waitForFunction(()=>document.querySelector('#root')?.innerText.trim().length>0 && !document.querySelector('#splash'),{},{timeout:60000})
          await page.evaluate(()=>document.fonts.ready)
          const info=await page.evaluate(async()=>{
            const styles=getComputedStyle(document.documentElement)
            const font=await document.fonts.load('400 16px "Noto Sans Armenian"','Սևագիր')
            return {title:document.title,theme:document.documentElement.className,background:styles.getPropertyValue('--background').trim(),link:styles.getPropertyValue('--brand-link').trim(),armenianFontLoaded:font.length>0,width:document.documentElement.scrollWidth,viewport:innerWidth,bodyText:document.querySelector('#root').innerText.slice(0,1000),svgCount:document.querySelectorAll('svg').length}
          })
          await page.screenshot({path:'preview-evidence/'+id+'.png'})
          report.push({id,errors,...info})
          fs.writeFileSync('preview-evidence/report.json',JSON.stringify(report,null,2))
          assert(info.armenianFontLoaded,'Armenian font did not load')
          assert(info.width<=info.viewport+2,'Horizontal overflow')
          assert(info.svgCount>0,'No SVGs rendered')
          assert(info.title.toLowerCase().includes('sevagir'),'Unexpected page title')
          assert(info.background,'Theme background missing')
          assert(info.theme.includes('theme--'+mode),'Unexpected runtime theme: '+info.theme)
          await context.close()
        }
      }
    }
  } finally {
    fs.writeFileSync('preview-evidence/report.json',JSON.stringify(report,null,2))
    await browser.close()
  }
})().catch(e=>{console.error(e);process.exitCode=1})
