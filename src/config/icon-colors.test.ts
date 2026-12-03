import {buildThemes} from '#/alf/themes'
import {
  DEFAULT_ACCENT,
  iconColors,
  resolveIconColor,
} from '#/config/brand-theme'

function luminance(hex: string) {
  const [r, g, b] = hex
    .slice(1)
    .match(/../g)!
    .map(x => {
      const n = parseInt(x, 16) / 255
      return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4
    })
  return r * 0.2126 + g * 0.7152 + b * 0.0722
}

function contrast(a: string, b: string) {
  const [lighter, darker] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (lighter + 0.05) / (darker + 0.05)
}

it.each(['light', 'dark', 'dim'] as const)(
  'uses accessible semantic icon colors in %s',
  mode => {
    const t = buildThemes(DEFAULT_ACCENT)[mode]
    const icons = iconColors(mode)
    expect(icons.inactive).toBe(mode === 'light' ? '#756C89' : '#A9A1BB')
    expect(icons.active).toBe(mode === 'light' ? '#7245ED' : '#AA83FF')
    expect(
      contrast(icons.inactive, t.atoms.bg.backgroundColor),
    ).toBeGreaterThanOrEqual(4.5)
    expect(
      contrast(icons.active, t.atoms.bg.backgroundColor),
    ).toBeGreaterThanOrEqual(3)
    for (const color of [
      t.palette.pink,
      t.palette.positive_500,
      t.palette.negative_500,
      t.palette.white,
    ]) {
      expect(resolveIconColor(mode, t.palette, color)).toBe(color)
    }
    expect(resolveIconColor(mode, t.palette, t.palette.contrast_500)).toBe(
      icons.inactive,
    )
    expect(resolveIconColor(mode, t.palette, t.palette.primary_500)).toBe(
      icons.active,
    )
  },
)
