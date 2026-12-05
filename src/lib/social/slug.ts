// Náhodný odkaz na veřejný profil. Není odvozený z id, jména ani e-mailu a jde ho přegenerovat.
// Abeceda má 31 znaků bez matoucích dvojic (0/o, 1/l/i); 16 znaků je zhruba 79 bitů náhody.

export const SLUG_ALPHABET = "23456789abcdefghjkmnpqrstuvwxyz";
export const SLUG_LENGTH = 16;
export const SLUG_MIN = 12;
export const SLUG_MAX = 32;

type RandomBytes = (n: number) => Uint8Array;

const webRandom: RandomBytes = (n) => crypto.getRandomValues(new Uint8Array(n));

/** Vygeneruje slug; odmítá bajty, které by zkreslily rozdělení (rejection sampling). */
export function generateSlug(random: RandomBytes = webRandom, length = SLUG_LENGTH): string {
  const size = SLUG_ALPHABET.length;
  const limit = 256 - (256 % size);
  let out = "";
  while (out.length < length) {
    for (const b of random(length * 2)) {
      if (b >= limit) continue;
      out += SLUG_ALPHABET[b % size];
      if (out.length === length) break;
    }
  }
  return out;
}

const SLUG_RE = new RegExp(`^[${SLUG_ALPHABET}]{${SLUG_MIN},${SLUG_MAX}}$`);

/** Slug z adresy: jen malá písmena z abecedy a rozumná délka, jinak null (rovnou jako „nenalezeno“). */
export function parseSlug(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const s = raw.trim().toLowerCase();
  return SLUG_RE.test(s) ? s : null;
}
