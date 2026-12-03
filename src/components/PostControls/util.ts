import {useCallback} from 'react'

import {formatCompactCount} from '#/view/com/util/numeric/format'

/** Preserve upstream truncation and the 10,000 threshold. */
export function useFormatPostStatCount() {
  return useCallback(
    (postStatCount: number) =>
      formatCompactCount(postStatCount, postStatCount >= 10_000 ? 0 : 1),
    [],
  )
}
