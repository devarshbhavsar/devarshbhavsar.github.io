import { describe, it, expect } from 'vitest';
import { tokenize } from '../../../src/journey/stops/contact/tokens';

describe('contact tokens', () => {
  // @spec JOURNEY-CONTACT-TOKEN-001
  it('splits each word into pieces of up to three characters, a space starting a later word', () => {
    expect(tokenize('XxXxX')).toEqual(['XxX', 'xX']);
    expect(tokenize('XxXx XxX')).toEqual(['XxX', 'x', ' XxX']);
    expect(tokenize('X.x.')).toEqual(['X.x', '.']);
    expect(tokenize('XxX')).toEqual(['XxX']);
    expect(tokenize('XxXxXxXxXxXxXxXxXxXxXxXx')).toHaveLength(8);
  });
});
