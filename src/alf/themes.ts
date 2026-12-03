import {createThemes, type Theme} from '@bsky.app/alf'

// Eurosky fork: palette is overridden in src/config/brand-theme.ts. This is
// one of only two upstream files that redirect into that module.
import {
  type AccentKey,
  ACCENTS,
  buildPalettes,
  DEFAULT_ACCENT,
} from '#/config/brand-theme'

// ALF's dark inversion swaps ramp stops. Keep Sevagir's semantic colors
// explicit where the design specifies different light and dark roles.
function brandTheme(theme: Theme, dark: boolean, accent: AccentKey): Theme {
  if (accent !== DEFAULT_ACCENT) return theme
  const {palette, atoms} = theme
  const brandAccent = ACCENTS[accent]
  const text = dark ? '#FFFFFF' : '#141414'
  const secondary = dark ? '#A5A1AE' : '#666370'
  const border = dark ? '#34313C' : '#E5E2EB'
  const surface = dark ? '#1E1C24' : '#FAF9FC'
  return {
    ...theme,
    palette: {
      ...palette,
      contrast_25: surface,
      contrast_50: surface,
      contrast_100: border,
      contrast_700: secondary,
      ...(dark
        ? {
            primary_400: brandAccent.primary_400,
            primary_600: brandAccent.primary_600,
            primary_50: brandAccent.primary_800,
          }
        : {}),
    },
    atoms: {
      ...atoms,
      text: {...atoms.text, color: text},
      text_link: {
        ...atoms.text_link,
        color: dark ? brandAccent.primary_400 : brandAccent.primary_500,
      },
      bg_contrast_50: {backgroundColor: surface},
      border_contrast_low: {borderColor: border},
      border_contrast_medium: {borderColor: border},
    },
  }
}

function createBrandThemes(accent: AccentKey) {
  const {default: defaultPalette, subdued: subduedPalette} =
    buildPalettes(accent)
  const t = createThemes({defaultPalette, subduedPalette})
  return {
    light: brandTheme(t.light, false, accent),
    dark: brandTheme(t.dark, true, accent),
    dim: brandTheme(t.dim, true, accent),
  }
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
