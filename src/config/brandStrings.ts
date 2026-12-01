/**
 * Sevagir app-name localization.
 *
 * Only replace the name when a message describes the local client UI.
 * Account hosting, account deletion, moderation, contact-data processing,
 * age verification, external downloads and legal documents remain attributed
 * to the actual provider. Sevagir currently uses upstream services and does not
 * operate these services independently.
 *
 * Lingui message IDs are shared across locales. Keep the allowlist explicit;
 * never globally replace provider names, URLs, or external product names.
 */

import {type I18n, type Messages as LinguiMessages} from '@lingui/core'

import {BRAND} from '#/config/brand'

/**
 * Curated app-brand message IDs. Each comment is the English source so the
 * list is reviewable without cross-referencing the catalog.
 *
 * Exclude any ambiguous provider or account-related references by default.
 */
const APP_BRAND_MSGIDS = new Set<string>([
  'sMXDJR', // New to Bluesky? <0>Sign up</0>
  'GiVeqq', // An illustration depicting user avatars flowing... into the Bluesky app
  'Ovodxo', // You'll need to go to the System Settings for Bluesky and give permission...
  'TFSknO', // Bluesky is more fun with friends. Do you want to invite some of yours?
  'RVBmhM', // Tap below to allow Bluesky to access your approximate location via GPS...
  'zUCFyf', // Unable to access location... enable location services for Bluesky
  'QfDITI', // Leaving Bluesky
  'SEDOhX', // Opens 0 outside Bluesky (profile links)
  'dKRV7a', // Post it to Bluesky or share anywhere. (group chats announcement)
  'BZUP5P', // Bluesky needs camera access to scan QR codes from other profiles. (invite scanner)
  'ixfarI', // Streaming on Twitch? Set your live status on Bluesky to add a badge...
  'PiFjQA', // Sign in to Bluesky or create a new account
  'Pddc2S', // Bluesky is better with friends!
  'c0B9fT', // ...everything else happening on Bluesky.
  'NXGB4m', // Verifications on Bluesky work differently than on other platforms...
  'GrdP9a', // Customizes your Bluesky experience
  'hU9en/', // Bluesky is more fun with friends
  'aUjjfa', // Find posts, users, and feeds on Bluesky
  '26JQz1', // Post to Bluesky (opens the local composer)
  '92183n', // The Atmosphere is an open network of connected apps. Bluesky is one of them...
  'VXF5tL', // Bluesky is part of an open ecosystem of hundreds of apps and integrations...
  'KBdkDa', // Join Bluesky
])

/**
 * Documentation of the deliberately-EXCLUDED entries (network / protocol /
 * legal-doc / other-product / trademark sense). Listed so the "why is this
 * still Bluesky" question is answered in one place. These are NOT processed;
 * they appear here only as a comment.
 *
 *   'RbsMSV'  Account deletion affects the actual Bluesky account.
 *   'VOnIGP'  Consent to contact processing by Bluesky.
 *   'R06uT6'  KWS age verification partnership.
 *   'YdrHT+'  Download Bluesky (upstream store/download destination).
 *   '60qGwF'  Link to the actual Bluesky web app.
 *   'M9NMWw'  Bluesky chat moderation decision.
 *   '7A9u1j'  Bluesky                              (ServerInput - the PDS provider)
 *   'Q6q9G+'  Bluesky is an open network...        (network/protocol)
 *   '2sNIH6'  Bluesky is an open network...host    (network/protocol)
 *   'BKWeBU'  ...violations of Bluesky's community guidelines...   (policy doc)
 *   'tBlmFu'  ...violations of Bluesky's community guidelines...   (policy doc)
 *   'QPZ2Bk'  ...first seen by Bluesky on <date>   (appview/network indexing)
 *   'f4olkV'  Bluesky cannot confirm... claimed date (appview/network)
 *   '7+c6/U'  ...sign in to other Bluesky clients  (network ecosystem)
 *   'u7I+xA'  ...sent to Bluesky's moderation service (the real Bluesky-run
 *             labeler at moderation.bsky.app; keep until we run our own -
 *             pairs with the literal in useModerationCauseDescription.ts)
 *   '0CnYjF'  Read the Bluesky Terms of Service    (legal doc name)
 *   'SVSh8N'  Read the Bluesky Privacy Policy      (legal doc name)
 *   'f6UtWw'  ...Bluesky Social Terms of Service   (legal entity + doc)
 *   'TXVWpp'  Bluesky Social Terms of Service      (legal entity + doc)
 *   'kuhbOb'  See jobs at Bluesky                  (Bluesky PBC the company)
 *   'KeyOyU'  Thanks for helping keep Bluesky safe... (Bluesky moderation
 *   'RYETfO'  Thanks for helping keep Bluesky safe... report outcome)
 *   'ezmI3e'  ...a site that's blocked on Bluesky  (Bluesky's link blocklist)
 */

const BLUESKY_SOCIAL = /Bluesky Social\b/g
const BLUESKY = /\bBluesky\b/g

function rebrandString(s: string): string {
  if (s.indexOf('Bluesky') === -1) return s
  // "Bluesky Social" first so the brand never becomes "<name> Social".
  return s.replace(BLUESKY_SOCIAL, BRAND.name).replace(BLUESKY, BRAND.name)
}

/**
 * Lingui compiled values are string | Array | nested object (ICU
 * plural/select). Only string leaves are free message text - placeholder
 * tuples and selector keys are structure and never contain the brand word,
 * so a recursive string-leaf swap is safe. Returns a new value; the source
 * catalog object is not mutated.
 */
function rebrandValue(v: unknown): unknown {
  if (typeof v === 'string') return rebrandString(v)
  if (Array.isArray(v)) return v.map(rebrandValue)
  if (v && typeof v === 'object') {
    const out: Record<string, unknown> = {}
    for (const k of Object.keys(v)) {
      out[k] = rebrandValue((v as Record<string, unknown>)[k])
    }
    return out
  }
  return v
}

type AnyMessages = Record<string, unknown>

/**
 * Apply the rebrand to a single locale catalog. Only curated IDs are
 * transformed; everything else is passed through by reference. Public
 * surface is Lingui's Messages; we widen internally to walk the values.
 */
export function rebrandMessages(messages: LinguiMessages): LinguiMessages {
  const out: AnyMessages = {...(messages as AnyMessages)}
  for (const id of APP_BRAND_MSGIDS) {
    if (id in out) out[id] = rebrandValue(out[id])
  }
  return out as LinguiMessages
}

/**
 * Single chokepoint. Wrap the i18n catalog loaders once so every locale
 * (loaded lazily, in any order, on web and native) is rebranded with no
 * per-call-site edits. Idempotent.
 */
export function installRebrand(i18n: I18n): void {
  const tagged = i18n as I18n & {__euroskyRebrand?: boolean}
  if (tagged.__euroskyRebrand) return
  tagged.__euroskyRebrand = true

  const origLoadAndActivate = i18n.loadAndActivate.bind(i18n)
  i18n.loadAndActivate = (options: Parameters<I18n['loadAndActivate']>[0]) =>
    origLoadAndActivate({
      ...options,
      messages: rebrandMessages(options.messages),
    })

  const origLoad = i18n.load.bind(i18n) as (...args: unknown[]) => void
  i18n.load = (a: unknown, b?: unknown) => {
    if (typeof a === 'string') {
      return origLoad(a, rebrandMessages(b as LinguiMessages))
    }
    // object form: i18n.load({ en: messages, ... })
    const all = a as Record<string, LinguiMessages>
    const out: Record<string, LinguiMessages> = {}
    for (const locale of Object.keys(all)) {
      out[locale] = rebrandMessages(all[locale])
    }
    return origLoad(out)
  }
}
