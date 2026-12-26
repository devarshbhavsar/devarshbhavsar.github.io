// How the contact stop splits the visitor's masked name into tokens.
// Design: docs/intent/journey/contact/contact-design.md § The tokens

/**
 * Each word in turn into pieces of up to three characters, left to right; the space before a word
 * starts that word's first piece. `XxXxX` → `XxX`, `xX`; `XxXx XxX` → `XxX`, `x`, ` XxX`.
 * @spec JOURNEY-CONTACT-TOKEN-001
 */
export function tokenize(masked: string): string[] {
  const tokens: string[] = [];
  masked.split(' ').forEach((word, w) => {
    const chars = [...word];
    for (let i = 0; i < chars.length; i += 3) {
      const piece = chars.slice(i, i + 3).join('');
      tokens.push(w > 0 && i === 0 ? ` ${piece}` : piece);
    }
  });
  return tokens;
}
