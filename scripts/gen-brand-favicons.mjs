// @ts-check
/**
 * Generate web icons from the brand SVG, not from the native app icon.
 * Run pnpm brand:gen-favicons after changing the mark.
 */
import {existsSync, readFileSync, writeFileSync} from 'node:fs'
import {dirname, join, resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {Resvg} from '@resvg/resvg-js'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const check = process.argv.includes('--check')
const drift = []

const brand = JSON.parse(
  readFileSync(join(root, 'src/config/brand.json'), 'utf8'),
)
const logos = JSON.parse(
  readFileSync(join(root, 'src/config/brand-logo.generated.json'), 'utf8'),
)
const accent = brand.colors.accents[brand.colors.defaultAccent]
const mark = logos.mark

/** @type {Array<[string, number, boolean]>} */
const PNG_TARGETS = [
  ['bskyweb/static/favicon-16x16.png', 16, true],
  ['bskyweb/static/favicon-32x32.png', 32, true],
  ['bskyweb/static/favicon.png', 48, true],
  ['bskyweb/static/apple-touch-icon.png', 180, false],
  ['bskyweb/embedr-static/favicon-16x16.png', 16, true],
  ['bskyweb/embedr-static/favicon-32x32.png', 32, true],
  ['bskyweb/embedr-static/favicon.png', 48, true],
  ['assets/favicon.png', 512, true],
  ['assets/brand/web-icon.png', 1024, false],
]

/** @param {string} rel @param {Buffer} next */
function syncFile(rel, next) {
  const file = join(root, rel)
  const previous = existsSync(file) ? readFileSync(file) : null
  if (previous?.equals(next)) return
  if (check) {
    drift.push(rel)
  } else {
    writeFileSync(file, next)
  }
}

/** @param {number} size @param {boolean} round */
function renderIcon(size, round) {
  const width = size * 0.86
  const height = width * mark.ratio
  const x = (size - width) / 2
  const y = (size - height) / 2
  const content = mark.xml
    .replace(/^<svg\b[^>]*>/i, '')
    .replace(/<\/svg>\s*$/i, '')
    .replace(/theme:([A-Za-z0-9_]+)/g, (_, key) => accent[key] ?? accent.primary_500)
    .replace(/currentColor/g, accent.primary_500)
  const radius = round ? size * 0.23 : 0
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">` +
    `<rect width="${size}" height="${size}" rx="${radius}" fill="#F0F6FF"/>` +
    `<svg x="${x}" y="${y}" width="${width}" height="${height}" viewBox="${mark.viewBox}">` +
    content +
    '</svg></svg>'
  return Buffer.from(new Resvg(svg).render().asPng())
}

for (const [rel, size, round] of PNG_TARGETS) {
  syncFile(rel, renderIcon(size, round))
  if (!check) console.log(`  ${rel}  ${size}x${size}`)
}

const safari = mark.xml.replace(/\sfill="[^"]*"/g, '') + '\n'
syncFile('bskyweb/static/safari-pinned-tab.svg', Buffer.from(safari))

if (check && drift.length) {
  console.error(
    `\nbrand favicons out of sync:\n  ${drift.join('\n  ')}\n\nRun: pnpm brand:gen-favicons`,
  )
  process.exit(1)
}
if (check) console.log('brand favicons in sync')
