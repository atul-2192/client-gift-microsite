// The spell itself is never stored in the code — only its SHA-256 hash.
// Matching ignores capital letters and spaces, so phones that auto-capitalise
// or add a space still work.
const SPELL_HASH = '24f6be81979b5dcc39ddf3be9e37191c03eae83b01794dbb098030a0a300015e'

const normalise = (s) => s.toLowerCase().replace(/\s+/g, '')

import { sha256 } from './sha256'

export const checkSpell = (input) => sha256(normalise(input)) === SPELL_HASH
