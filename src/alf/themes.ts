import {createThemes} from '@bsky.app/alf'

// Eurosky fork: palette is overridden in src/config/brand-theme.ts. This is
// one of only two upstream files that redirect into that module.
import {
  type AccentKey,
  buildPalettes,
  DEFAULT_ACCENT,
} from '#/config/brand-theme'

// Use ALF 0.2.2 as the single authority for inversion and semantic atoms.
function createBrandThemes(accent: AccentKey) {
  const {default: defaultPalette, subdued: subduedPalette} =
    buildPalettes(accent)
  return createThemes({defaultPalette, subduedPalette})
}

const DEFAULT_THEMES = createBrandThemes(DEFAULT_ACCENT)

export const themes = {
  lightPalette: DEFAULT_THEMES.light.palette,
  darkPalette: DEFAULT_THEMES.dark.palette,
  dimPalette: DEFAULT_THEMES.dim.palette,
  light: DEFAULT_THEMES.light,
  dark: DEFAULT_THEMES.dark,
  dim: DEFAULT_THEMES.dim,
}

/**
 * Eurosky: build the {light, dark, dim} theme set for a given accent family, in
 * the same shape as `themes`. Used at runtime by the per-user accent picker
 * (fed to ALF via ThemeProvider `themesOverride`); the module-level `themes`
 * above is the DEFAULT_ACCENT build.
 */
export function buildThemes(accent: AccentKey): typeof themes {
  const t = createBrandThemes(accent)
  return {
    lightPalette: t.light.palette,
    darkPalette: t.dark.palette,
    dimPalette: t.dim.palette,
    light: t.light,
    dark: t.dark,
    dim: t.dim,
  }
}

/**
 * @deprecated use ALF and access palette from `useTheme()`
 */
export const lightPalette = DEFAULT_THEMES.light.palette
/**
 * @deprecated use ALF and access palette from `useTheme()`
 */
export const darkPalette = DEFAULT_THEMES.dark.palette
/**
 * @deprecated use ALF and access palette from `useTheme()`
 */
export const dimPalette = DEFAULT_THEMES.dim.palette
/**
 * @deprecated use ALF and access theme from `useTheme()`
 */
export const light = DEFAULT_THEMES.light
/**
 * @deprecated use ALF and access theme from `useTheme()`
 */
export const dark = DEFAULT_THEMES.dark
/**
 * @deprecated use ALF and access theme from `useTheme()`
 */
export const dim = DEFAULT_THEMES.dim
