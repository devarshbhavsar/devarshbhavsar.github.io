// Name rules for the chat stop. Design: docs/intent/journey/visitor/visitor-design.md § Name rules

export const MAX_NAME_LENGTH = 24;

export type NameRule = 'empty' | 'characters' | 'length';
export type NameCheck = { ok: true; name: string } | { ok: false; rule: NameRule };

const segmenter = new Intl.Segmenter('und', { granularity: 'grapheme' });

/** Characters as the visitor sees them: an accented letter is one, however it is encoded. */
export function graphemes(text: string): string[] {
  return Array.from(segmenter.segment(text), (s) => s.segment);
}

/** A letter of any language, with any accent marks attached to it. */
export function isLetter(grapheme: string): boolean {
  return /^\p{L}\p{M}*$/u.test(grapheme);
}

/** Separators a name may contain, kept in place by the mask. Both straight and curly apostrophes count. */
export function isSeparator(grapheme: string): boolean {
  return grapheme === ' ' || grapheme === '-' || grapheme === "'" || grapheme === '’' || grapheme === '.';
}

// @spec JOURNEY-VISITOR-NAME-001, JOURNEY-VISITOR-NAME-002, JOURNEY-VISITOR-NAME-003, JOURNEY-VISITOR-NAME-004, JOURNEY-VISITOR-NAME-005, JOURNEY-VISITOR-NAME-006, JOURNEY-VISITOR-NAME-008
export function checkName(raw: string): NameCheck {
  const name = raw.trim().replace(/ {2,}/g, ' ');
  if (name.length === 0) return { ok: false, rule: 'empty' };

  const chars = graphemes(name);
  if (!chars.every((c) => isLetter(c) || isSeparator(c))) return { ok: false, rule: 'characters' };
  if (chars.length > MAX_NAME_LENGTH) return { ok: false, rule: 'length' };

  return { ok: true, name };
}
