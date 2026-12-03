const assert = require('node:assert/strict')
const fs = require('node:fs')
const {execFileSync} = require('node:child_process')
const baseline = '4d84fea7c1f45b8008ecd65bd68e73adc6003750'
const before = p => execFileSync('git',['show',baseline+':'+p],{encoding:'utf8'})
const now = p => fs.readFileSync(p,'utf8')
const old = JSON.parse(before('src/config/brand.json'))
const next = JSON.parse(now('src/config/brand.json'))
assert.equal(next.colors.accents.purple.primary_500,'#6A49F0')
assert.equal(next.colors.accentSubduedOverrides.purple.primary_500,'#6A49F0')
old.colors.accents.purple = next.colors.accents.purple
old.colors.accentSubduedOverrides.purple = next.colors.accentSubduedOverrides.purple
assert.deepEqual(next,old,'Non-primary brand values changed')
for (const p of ['assets/brand/mark.svg','assets/brand/hero.svg','assets/brand/icon.svg']) {
  assert.equal(now(p),before(p).replaceAll('#7245ED','#6A49F0'),'Logo geometry or non-primary colors changed: '+p)
}
for(const p of ['src/view/shell/bottom-bar/BottomBarWeb.tsx','src/locale/locales/hy/messages.po','src/alf/themes.ts','src/alf/tokens.ts','src/view/shell/bottom-bar/BottomBarStyles.tsx']) {
  assert.equal(now(p),before(p),'Protected UI or localization changed: '+p)
}
console.log('PASS: V2.0 neutrals, all other accents, functional mappings, registration bar, localization and exact SVG geometry preserved')
