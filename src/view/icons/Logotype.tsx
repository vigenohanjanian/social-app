import Svg, {type PathProps, type SvgProps, Text} from 'react-native-svg'

import {usePalette} from '#/lib/hooks/usePalette'
import {BRAND} from '#/config/brand'

const ratio = 17 / 64

/** Keep the upstream 64 by 17 wordmark slot; only the brand name changes. */
export function Logotype({
  fill,
  width,
  ...rest
}: {fill?: PathProps['fill']} & SvgProps) {
  const pal = usePalette('default')
  const size = parseInt(`${width ?? 32}`, 10)

  return (
    <Svg
      {...rest}
      viewBox="0 0 64 17"
      width={size}
      height={size * ratio}>
      <Text
        x={32}
        y={13.209}
        fontSize={17}
        fontWeight="600"
        fontFamily="InterVariable"
        fill={fill || pal.text.color}
        textAnchor="middle"
        textLength={64}
        lengthAdjust="spacingAndGlyphs">
        {BRAND.name}
      </Text>
    </Svg>
  )
}
