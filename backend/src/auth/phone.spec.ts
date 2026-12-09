import { normalizePhone } from './phone.js';

describe('normalizePhone', () => {
  it.each([
    ['+996 559 03 40 34', '996559034034'],
    ['996559034034', '996559034034'],
    ['0559 03 40 34', '996559034034'],
    ['559034034', '996559034034'],
    ['(559) 03-40-34', '996559034034'],
  ])('%s → %s', (input, expected) => {
    expect(normalizePhone(input)).toBe(expected);
  });

  it.each(['', '123', '55903403', '+7 999 123 45 67', '9965590340345'])('%s — не номер', (input) => {
    expect(normalizePhone(input)).toBeNull();
  });
});
