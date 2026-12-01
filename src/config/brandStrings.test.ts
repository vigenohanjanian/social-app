import {BRAND} from '#/config/brand'
import {rebrandMessages} from '#/config/brandStrings'

it.each([
  ['PiFjQA', 'Sign in to Bluesky or create a new account'],
  ['dKRV7a', 'Post it to Bluesky or share anywhere.'],
])('rebrands app copy in %s without mutating the catalog', (id, message) => {
  const catalog = {[id]: message}

  expect(rebrandMessages(catalog)[id]).toBe(
    message.replace('Bluesky', BRAND.name),
  )
  expect(catalog[id]).toBe(message)
})

it('rebrands translated app copy with the same message ID', () => {
  expect(
    rebrandMessages({
      PiFjQA: 'Log in bij Bluesky of maak een nieuw account aan',
    }).PiFjQA,
  ).toBe(`Log in bij ${BRAND.name} of maak een nieuw account aan`)
})

it('does not rebrand an unlisted reference to the Bluesky network', () => {
  const message = 'Bluesky is an open network.'

  expect(rebrandMessages({network: message}).network).toBe(message)
})

it.each([
  ['RbsMSV', 'This will irreversibly delete your Bluesky account'],
  ['VOnIGP', 'I consent to Bluesky using my contacts'],
  ['R06uT6', 'Continue using Bluesky after KWS verification'],
  ['YdrHT+', 'Download Bluesky'],
  ['60qGwF', 'The Bluesky web application'],
  ['M9NMWw', 'Your access to chats on Bluesky is disabled'],
  ['nO0I9e', 'Continue using Bluesky after accepting policy updates'],
  ['7A9u1j', 'Bluesky'],
])('keeps real service and legal references in %s', (id, message) => {
  expect(rebrandMessages({[id]: message})[id]).toBe(message)
})

it('rebrands Armenian UI copy while preserving actual provider names', () => {
  const catalog = {
    aUjjfa: 'Գտնել հրապարակումներ, օգտատերեր և լրահոսեր Bluesky-ում',
    'YdrHT+': 'Ներբեռնել Bluesky-ն',
    '26JQz1': 'Հրապարակել Bluesky-ում',
    '7A9u1j': 'Bluesky',
  }
  const result = rebrandMessages(catalog)
  expect(result.aUjjfa).toBe(
    `Գտնել հրապարակումներ, օգտատերեր և լրահոսեր ${BRAND.name}-ում`,
  )
  expect(result['26JQz1']).toBe(`Հրապարակել ${BRAND.name}-ում`)
  expect(result['YdrHT+']).toBe(catalog['YdrHT+'])
  expect(result['7A9u1j']).toBe(catalog['7A9u1j'])
})
