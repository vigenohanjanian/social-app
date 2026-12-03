import {type I18n} from '@lingui/core'

const compact = [0, 1].map(
  maximumFractionDigits =>
    new Intl.NumberFormat('en-US', {
      notation: 'compact',
      maximumFractionDigits,
      roundingMode: 'trunc',
    }),
)

export function formatCompactCount(num: number, decimals: 0 | 1 = 1) {
  return compact[decimals].format(num)
}

// Keep existing caller API and localised accessibility labels.
export const formatCount = (_i18n: I18n, num: number) => formatCompactCount(num)
