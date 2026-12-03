const {chromium} = require(process.env.RUNNER_TEMP + '/browser/node_modules/playwright')
const {setTheme} = require('./preview-theme-state.cjs')
const fs = require('node:fs')
const assert = require('node:assert/strict')
const out = 'preview-evidence/mobile-registration'
// Logged-out web uses leftNavMinimal (max-width: 1300px), not gtMobile.
// See createNativeStackNavigatorWithAuth.tsx and alf/breakpoints.ts.
const registrationMaxWidth = 1300
const widths = [320, 360, 375, 390, 414, 430, 499, 500, 501, 767, 799, 800, 801, 1099, 1100, 1299, 1300, 1301]
fs.mkdirSync(out, {recursive: true})
;(async () => {
  const browser = await chromium.launch({headless: true})
  const report = []
  try {
    for (const mode of ['light', 'dark', 'dim']) {
      const context = await browser.newContext({
        viewport: {width: 390, height: 844},
        deviceScaleFactor: 1, isMobile: true, hasTouch: true,
        colorScheme: mode === 'light' ? 'light' : 'dark', locale: 'hy-AM',
      })
      await setTheme(context, mode, 'hy-AM')
      await context.addInitScript(() => localStorage.setItem('welcomeModalShown', 'true'))
      const page = await context.newPage()
      const errors = []
      page.on('pageerror', error => errors.push(error.message))
      await page.goto(process.env.SITE_URL, {waitUntil: 'domcontentloaded', timeout: 60000})
      await page.waitForFunction(mode => document.documentElement.classList.contains('theme--' + mode) && document.querySelector('#root')?.innerText.trim(), mode, {timeout: 60000})
      await page.evaluate(() => document.fonts.ready)
      const bar = page.getByTestId('mobile-registration-bar')
      let reference
      for (const width of widths) {
        const id = mode + '-' + width
        try {
          await page.setViewportSize({width, height: 844})
          await bar.waitFor({state: width <= registrationMaxWidth ? 'visible' : 'hidden', timeout: 15000})
          if (width > registrationMaxWidth) {
            report.push({id, width, mode, barVisible: false})
            console.log('PASS', id, 'registration bar hidden above original breakpoint')
            continue
          }
          const register = bar.getByRole('button', {name: 'Գրանցվել', exact: true})
          const signIn = bar.getByRole('button', {name: 'Մուտք', exact: true})
          await register.waitFor({state: 'visible'})
          await signIn.waitFor({state: 'visible'})
          const info = await bar.evaluate(el => {
            const rect = e => {
              const r = e.getBoundingClientRect(), s = getComputedStyle(e)
              return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom,
                scrollWidth:e.scrollWidth,clientWidth:e.clientWidth,padding:s.padding,gap:s.gap,
                radius:s.borderRadius,color:s.color,background:s.backgroundColor,
                fontSize:s.fontSize,fontWeight:s.fontWeight,lineHeight:s.lineHeight}
            }
            const brand = el.querySelector('[data-testid="mobile-registration-brand"]')
            const actions = el.querySelector('[data-testid="mobile-registration-actions"]')
            const buttons = [...actions.querySelectorAll('button,[role="button"]')].map(e => {
              const label = [...e.querySelectorAll('*')].find(n => n.children.length === 0 && n.textContent.trim() === e.textContent.trim()) || e
              return {label:e.textContent.trim(), ...rect(e), text:rect(label)}
            })
            return {bar:rect(el),brand:rect(brand),actions:rect(actions),buttons,
              logoSizes:[...brand.querySelectorAll('svg')].map(rect),brandText:brand.textContent,
              viewport:innerWidth,viewportHeight:innerHeight,documentWidth:document.documentElement.scrollWidth,
              theme:document.documentElement.className}
          })
          report.push({id,mode,width, ...info})
          assert.equal(info.viewport, width, 'Viewport mismatch')
          assert(info.theme.includes('theme--' + mode), 'Wrong theme')
          assert.equal(info.buttons.length, 2)
          assert.deepEqual(info.buttons.map(b => b.label), ['Գրանցվել','Մուտք'])
          assert(info.brandText.includes('Sevagir'), 'Wordmark missing')
          assert(info.logoSizes.some(s => Math.abs(s.width - 32) < 1), 'Original logo width changed')
          assert(info.logoSizes.some(s => Math.abs(s.width - 80) < 1), 'Original wordmark width changed')
          assert(info.documentWidth <= width + 1, 'Horizontal document overflow')
          assert(info.bar.x >= -1 && info.bar.right <= width + 1, 'Registration bar clipped')
          assert(info.bar.scrollWidth <= info.bar.clientWidth + 1, 'Registration row overflow')
          assert(info.actions.scrollWidth <= info.actions.clientWidth + 1, 'Action group overflow')
          for (const b of info.buttons) {
            assert(b.x >= info.brand.right - 1 && b.right <= info.bar.right + 1, 'Button overlaps brand or viewport')
            assert(b.y >= info.bar.y - 1 && b.bottom <= Math.min(info.bar.bottom,info.viewportHeight) + 1, 'Button vertically clipped')
            assert(b.scrollWidth <= b.clientWidth + 1, 'Button text overflows')
            assert.equal(b.padding, '8px 14px', 'Original small button padding changed')
          }
          const dimensions = info.buttons.map(b => ({width:b.width,height:b.height,padding:b.padding,radius:b.radius,fontSize:b.text.fontSize,fontWeight:b.text.fontWeight,lineHeight:b.text.lineHeight}))
          if (!reference) reference = dimensions
          else assert.deepEqual(dimensions, reference, 'Buttons resized between mobile breakpoints')
          await bar.screenshot({path:out+'/'+id+'.png',animations:'disabled'})
          console.log('PASS', id, JSON.stringify({bar:info.bar, buttons:dimensions}))
        } catch(e) {
          await page.screenshot({path:out+'/'+id+'-failure.png'}).catch(()=>{})
          console.error('FAIL', id, String(e))
          report.push({id,error:String(e),pageErrors:errors})
          throw e
        } finally {
          fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2))
        }
      }
      await context.close()
    }
    const context = await browser.newContext({viewport:{width:390,height:844},locale:'en-US'})
    await setTheme(context,'light','en-US')
    await context.addInitScript(() => localStorage.setItem('welcomeModalShown','true'))
    const page = await context.newPage()
    await page.goto(process.env.SITE_URL, {waitUntil:'domcontentloaded',timeout:60000})
    const bar = page.getByTestId('mobile-registration-bar')
    await bar.getByRole('button',{name:'Create account',exact:true}).waitFor()
    await bar.getByRole('button',{name:'Sign in',exact:true}).waitFor()
    await context.close()
    report.push({locale:'en-US',originalLabelsPreserved:true})
  } finally {
    fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2))
    await browser.close()
  }
})().catch(e=>{console.error(e);process.exitCode=1})
