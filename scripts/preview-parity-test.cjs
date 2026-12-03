const {setTheme}=require('./preview-theme-state.cjs')
const path = require('node:path')
const fs = require('node:fs')
const http = require('node:http')
const {chromium} = require(process.env.RUNNER_TEMP + '/browser/node_modules/playwright')
const pixelmatch = require(process.env.RUNNER_TEMP + '/browser/node_modules/pixelmatch')
const {PNG} = require(process.env.RUNNER_TEMP + '/browser/node_modules/pngjs')
const root = path.join(process.env.RUNNER_TEMP, 'upstream/dist')
const out = 'parity-evidence'
fs.mkdirSync(out, {recursive: true})
const mime = {'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.woff2':'font/woff2','.ttf':'font/ttf','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.webp':'image/webp'}
const server = http.createServer((req,res)=>{
  const rel = decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/+/, '')
  let file = path.resolve(root,rel.replace(/^static\//, ''))
  if(!file.startsWith(root+path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) file=path.join(root,'index.html')
  res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream')
  fs.createReadStream(file).pipe(res)
})
;(async()=>{
  await new Promise(resolve=>server.listen(4173,'127.0.0.1',resolve))
  const browser=await chromium.launch({headless:true})
  const report=[]
  try {
    for (const viewport of [{width:1440,height:900},{width:390,height:844}]) {
      for (const mode of ['light','dark','dim']) {
        const colorScheme=mode==='light'?'light':'dark'
        const id=viewport.width+'-'+mode
        const result={id,viewport,mode,colorScheme,deviceScaleFactor:1,locale:'en-US',pages:{}}
        for(const [name,origin] of [['upstream','http://127.0.0.1:4173'],['sevagir',process.env.SITE_URL]]) {
          const context=await browser.newContext({viewport,deviceScaleFactor:1,colorScheme,locale:'en-US',isMobile:viewport.width===390,hasTouch:viewport.width===390})
          await setTheme(context,mode,'en-US')
          const page=await context.newPage()
          const errors=[]
          page.on('pageerror',e=>errors.push(e.message))
          page.on('requestfailed',r=>errors.push(r.url()+': '+r.failure()?.errorText))
          await page.goto(origin,{waitUntil:'domcontentloaded',timeout:60000})
          try {
            await page.getByRole('dialog').filter({has:page.getByRole('button',{name:/Close welcome modal|Փակել/i})}).first().waitFor({timeout:60000})
          } catch(e) {
            await page.screenshot({path:out+'/'+id+'-'+name+'-failure.png'}).catch(()=>{})
            fs.writeFileSync(out+'/'+id+'-'+name+'-errors.json',JSON.stringify({errors,body:await page.locator('body').innerText().catch(()=> '')},null,2))
            throw e
          }
          await page.evaluate(()=>document.fonts.ready)
          await page.screenshot({path:out+'/'+id+'-'+name+'.png',animations:'disabled'})
          result.pages[name]=await page.evaluate(()=>{
            const rect=(el)=>{const r=el.getBoundingClientRect(),s=getComputedStyle(el);return {x:r.x,y:r.y,width:r.width,height:r.height,fontSize:s.fontSize,fontWeight:s.fontWeight,lineHeight:s.lineHeight,letterSpacing:s.letterSpacing,padding:s.padding,margin:s.margin,gap:s.gap,borderRadius:s.borderRadius}}
            return {dpr:devicePixelRatio,zoom:visualViewport?.scale,theme:document.documentElement.className,language:document.documentElement.lang,bodyText:document.querySelector('#root')?.innerText.slice(0,500),controls:[...document.querySelectorAll('[data-testid],button,[role="button"],[role="dialog"]')].filter(el=>el.getBoundingClientRect().width>0).slice(0,100).map(el=>({id:el.getAttribute('data-testid'),label:el.getAttribute('aria-label')||el.textContent?.slice(0,80),...rect(el)}))}
          })
          result.pages[name].errors=errors
          await context.close()
        }
        const a=PNG.sync.read(fs.readFileSync(out+'/'+id+'-upstream.png')),b=PNG.sync.read(fs.readFileSync(out+'/'+id+'-sevagir.png'))
        if(a.width===b.width&&a.height===b.height){
          const diff=new PNG({width:a.width,height:a.height})
          result.differentPixels=pixelmatch(a.data,b.data,diff.data,a.width,a.height,{threshold:0})
          result.totalPixels=a.width*a.height
          fs.writeFileSync(out+'/'+id+'-pixel-diff.png',PNG.sync.write(diff))
        }
        const old=new Map(result.pages.upstream.controls.filter(x=>x.id).map(x=>[x.id,x]))
        result.matchedControls=result.pages.sevagir.controls.filter(x=>x.id&&old.has(x.id)).map(x=>({id:x.id,upstream:old.get(x.id),sevagir:x}))
        report.push(result)
        fs.writeFileSync(out+'/comparison.json',JSON.stringify(report,null,2))
      }
    }
  }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1})
