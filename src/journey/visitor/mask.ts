// Masking rule. Design: docs/intent/journey/visitor/visitor-design.md § Masking rule
import { graphemes, isLetter } from './name-rules';

// @spec JOURNEY-VISITOR-MASK-001, JOURNEY-VISITOR-MASK-002
export function maskName(name: string): string {
  let letters = 0;
  return graphemes(name)
    .map((c) => (isLetter(c) ? (letters++ % 2 === 0 ? 'X' : 'x') : c))
    .join('');
}
