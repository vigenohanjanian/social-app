import {createThemes, DEFAULT_PALETTE, DEFAULT_SUBDUED_PALETTE} from '@bsky.app/alf'

import {buildThemes} from '#/alf/themes'
import brand from '#/config/brand.json'
import {type AccentKey, ACCENTS, buildPalettes, DEFAULT_ACCENT} from '#/config/brand-theme'

const modes = ['light', 'dark', 'dim'] as const
const keys = Object.keys(ACCENTS) as AccentKey[]

function luminance(hex: string) {
  const [r, g, b] = hex.slice(1).match(/../g)!.map(channel => {
    const value = parseInt(channel, 16) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return r * 0.2126 + g * 0.7152 + b * 0.0722
}

function contrast(a: string, b: string) {
  const [lighter, darker] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (lighter + 0.05) / (darker + 0.05)
}

it('keeps all selectable accents and the V2.1 brand anchor', () => {
  expect(keys).toEqual(['red','orange','yellow','green','teal','cyan','blue','indigo','purple','pink'])
  expect(DEFAULT_ACCENT).toBe('purple')
  expect(ACCENTS.purple.primary_500).toBe('#6A49F0')
})

it.each(keys)('%s preserves original ALF semantic mapping and non-brand colors', key => {
  const palettes = buildPalettes(key)
  const originalMapping = createThemes({defaultPalette: palettes.default, subduedPalette: palettes.subdued})
  const actual = buildThemes(key)
  expect(palettes.default).toMatchObject(brand.colors.neutral)
  expect(palettes.subdued).toMatchObject({...brand.colors.neutral,...brand.colors.neutralSubduedOverrides})
  for (const [name, value] of Object.entries(DEFAULT_PALETTE)) {
    if (!name.startsWith('contrast_') && !name.startsWith('primary_')) {
      expect(palettes.default[name as keyof typeof DEFAULT_PALETTE]).toBe(value)
      expect(palettes.subdued[name as keyof typeof DEFAULT_SUBDUED_PALETTE]).toBe(DEFAULT_SUBDUED_PALETTE[name as keyof typeof DEFAULT_SUBDUED_PALETTE])
    }
  }
  for (const mode of modes) {
    expect(actual[mode]).toEqual(originalMapping[mode])
    const {palette, atoms} = actual[mode]
    expect(atoms.bg.backgroundColor).toBe(palette.contrast_0)
    expect(atoms.text.color).toBe(palette.contrast_1000)
    expect(atoms.text_link.color).toBe(mode === 'light' ? palette.primary_500 : palette.primary_600)
    expect(atoms.bg_contrast_25.backgroundColor).not.toBe(atoms.bg_contrast_50.backgroundColor)
    expect(atoms.border_contrast_low.borderColor).not.toBe(atoms.border_contrast_medium.borderColor)
    expect(contrast(atoms.text.color, atoms.bg.backgroundColor)).toBeGreaterThanOrEqual(4.5)
    expect(contrast(atoms.text_link.color, atoms.bg.backgroundColor)).toBeGreaterThanOrEqual(4.5)
    expect(contrast(palette.primary_500, '#FFFFFF')).toBeGreaterThanOrEqual(4.5)
    if (key === DEFAULT_ACCENT) {
      expect(contrast(palette.primary_500, atoms.bg.backgroundColor)).toBeGreaterThanOrEqual(3)
      const hoverText = mode === 'light' ? palette.white : atoms.text_inverted.color
      expect(contrast(palette.primary_600, hoverText)).toBeGreaterThanOrEqual(4.5)
    }
    expect(contrast(palette.contrast_600, atoms.bg_contrast_50.backgroundColor)).toBeGreaterThanOrEqual(4.5)
    expect(contrast(palette.contrast_500, atoms.bg.backgroundColor)).toBeGreaterThanOrEqual(3)
  }
})

it('keeps separate monotone default and subdued ramps, without merging levels', () => {
  const {default: normal, subdued} = buildPalettes(DEFAULT_ACCENT)
  for (const palette of [normal,subdued]) {
    for (const prefix of ['contrast_', 'primary_']) {
      const ramp = Object.entries(palette).filter(([k]) => k.startsWith(prefix)).sort(([a],[b]) => Number(a.split('_')[1])-Number(b.split('_')[1]))
      for (let i=1;i<ramp.length;i++) expect(luminance(ramp[i][1])).toBeLessThan(luminance(ramp[i-1][1]))
    }
  }
  const themes = buildThemes(DEFAULT_ACCENT)
  expect(themes.light.palette.contrast_0).toBe('#FFFFFF')
  expect(themes.dark.palette.contrast_0).toBe('#141414')
  expect(themes.dim.palette.contrast_0).not.toBe(themes.dark.palette.contrast_0)
  expect(themes.dim.palette.primary_50).not.toBe(themes.dark.palette.primary_50)
})
