import { parseId } from './parse-id';

describe('parseId', () => {
  it('accepts positive integers', () => {
    expect(parseId('3')).toBe(3);
    expect(parseId('120')).toBe(120);
  });

  it('rejects everything else', () => {
    expect(parseId('abc')).toBeNull();
    expect(parseId('')).toBeNull();
    expect(parseId('0')).toBeNull();
    expect(parseId('-4')).toBeNull();
    expect(parseId('2.5')).toBeNull();
  });
});
