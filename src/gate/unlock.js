import { sha256 } from './sha256'

// Fresh random value every page load — stored alongside tokens so a reload
// generates a new nonce that never matches what's in storage → always starts
// at the Portfolio page after a refresh.
const _pageNonce = crypto.randomUUID()

// Storage key for the per-page nonce (sessionStorage).
const _nk = sha256('soumya-page-nonce-key')
// Storage key for the expiry timestamp (sessionStorage).
const _ek = sha256('soumya-expiry-key')

// Three independent storage slots.
// _a and _b go into sessionStorage; _c goes into localStorage — different store.
const _a = '97ff2b5836de03435a882d61a8140d6eb563efff53289f539814f51e8aeced6a'
const _b = 'b25d1db40097ae521004ca1f05748b3c124d43043cf9eb166df32164479c3595'
const _c = '4d8addc9a7e9953c149101837733e61b3cb5efe4d9b919bc84a4ef9b1dc27b46'

// Expected values, computed from seeds that never appear as literals.
const _va = sha256('soumya-token-slot-a-2026')
const _vb = sha256('soumya-token-slot-b-2026')
const _vc = sha256('soumya-token-slot-c-2026')

// Valid only when sha256(all three joined) equals this.
const _proof = sha256(_va + _vb + _vc)

export const SESSION_MS = 15 * 60 * 1000  // 15 minutes

// Keys that look plausible but that the app never sets.
// Setting any of them (from the console or elsewhere) trips the wire.
const _traps = [
  'unlocked', 'auth', 'gate', 'bypass', 'skip', 'open', 'pass', 'debug',
  'soumya-unlocked',
  // previous iteration's key and token — someone who read the git history would try these
  'ad49d65b40de56121c98f7e7edfd04180e014073288ac0e56779f805142ae54b',
  'f6bbb704a7e47a0f1caa4c4ff2a4ec5bcf8af3a28da93e0b09127a17bbfd331b',
]

const _ss = () => window.sessionStorage
const _ls = () => window.localStorage

function _isTrapped() {
  return _traps.some(k => _ss().getItem(k) !== null || _ls().getItem(k) !== null)
}

export function readUnlocked() {
  if (_isTrapped()) return 'trapped'

  // Nonce must match this exact page load — resets on every refresh.
  if (_ss().getItem(_nk) !== _pageNonce) return false

  // Expiry check — returns false (not 'trapped') so the user just goes back to chess.
  const exp = Number(_ss().getItem(_ek))
  if (!exp || Date.now() > exp) return false

  const va = _ss().getItem(_a)
  const vb = _ss().getItem(_b)
  const vc = _ls().getItem(_c)   // localStorage — not sessionStorage
  if (!va || !vb || !vc) return false
  return sha256(va + vb + vc) === _proof
}

export function writeUnlocked() {
  _ss().setItem(_nk, _pageNonce)
  _ss().setItem(_ek, String(Date.now() + SESSION_MS))
  _ss().setItem(_a, _va)
  _ss().setItem(_b, _vb)
  _ls().setItem(_c, _vc)         // localStorage — not sessionStorage
}

export function clearUnlocked() {
  _ss().removeItem(_nk)
  _ss().removeItem(_ek)
  _ss().removeItem(_a)
  _ss().removeItem(_b)
  _ls().removeItem(_c)
}
