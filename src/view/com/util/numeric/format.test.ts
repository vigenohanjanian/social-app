import {formatCompactCount} from './format'

it.each([
  [108, '108'],
  [1299, '1.2K'],
  [5999, '5.9K'],
  [125999, '125.9K'],
  [1000000, '1M'],
  [1000000000, '1B'],
] as const)('formats %i with upstream truncation in en-US', (count, expected) =>
  expect(formatCompactCount(count)).toBe(expected),
)

it('preserves the post counter threshold', () => {
  expect(formatCompactCount(125999, 0)).toBe('125K')
})
