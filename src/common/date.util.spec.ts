import { addDays, isRealDate, monthBounds } from './date.util';

describe('isRealDate', () => {
  it('accepts valid Gregorian dates', () => {
    expect(isRealDate('2026-12-01')).toBe(true);
    expect(isRealDate('2024-02-29')).toBe(true);
  });

  it('rejects impossible dates and bad formats', () => {
    expect(isRealDate('2026-02-30')).toBe(false);
    expect(isRealDate('2025-02-29')).toBe(false);
    expect(isRealDate('2026-13-01')).toBe(false);
    expect(isRealDate('01-12-2026')).toBe(false);
    expect(isRealDate('2026-1-1')).toBe(false);
  });
});

describe('addDays', () => {
  it('walks across month and year boundaries', () => {
    expect(addDays('2026-12-28', 6)).toBe('2027-01-03');
    expect(addDays('2026-01-31', 1)).toBe('2026-02-01');
    expect(addDays('2024-02-28', 1)).toBe('2024-02-29');
  });
});

describe('monthBounds', () => {
  it('returns first and last day of a month', () => {
    expect(monthBounds('2026-12')).toEqual({ first: '2026-12-01', last: '2026-12-31' });
    expect(monthBounds('2024-02')).toEqual({ first: '2024-02-01', last: '2024-02-29' });
    expect(monthBounds('2025-02')).toEqual({ first: '2025-02-01', last: '2025-02-28' });
  });
});
