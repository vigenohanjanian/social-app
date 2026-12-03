import {buildThemes} from '#/alf/themes'
import {ACCENTS, type AccentKey} from '#/config/brand-theme'

// Icons use the original ALF semantic roles rather than a global hex remap.
it.each(Object.keys(ACCENTS) as AccentKey[])('preserves distinct icon roles for %s', key => {
  for (const mode of ['light','dark','dim'] as const) {
    const {palette, atoms} = buildThemes(key)[mode]
    expect(palette.contrast_500).not.toBe(palette.contrast_600)
    expect(palette.contrast_600).not.toBe(palette.contrast_700)
    expect(palette.primary_500).toBe(ACCENTS[key].primary_500)
    expect(atoms.text.color).toBe(palette.contrast_1000)
    expect(palette.pink).not.toBe(palette.primary_500)
    expect(palette.positive_500).not.toBe(palette.primary_500)
  }
})
