import { describe, expect, it } from 'vitest';
import { addCents, formatMoney, fromCents, parseAmountInput, sumAmounts, toCents } from './money';

describe('money', () => {
  it('formats USD amounts', () => {
    expect(formatMoney('1284317.42')).toBe('$1,284,317.42');
    expect(formatMoney(0.5)).toBe('$0.50');
  });

  it('formats other currencies', () => {
    expect(formatMoney('10742.30', 'EUR')).toBe('€10,742.30');
  });

  it('converts decimals to cents exactly', () => {
    expect(toCents('12.5')).toBe(1250);
    expect(toCents('0.07')).toBe(7);
    expect(toCents('-3.10')).toBe(-310);
    expect(() => toCents('1.234')).toThrow();
    expect(() => toCents('abc')).toThrow();
  });

  it('converts cents back to decimals', () => {
    expect(fromCents(1250)).toBe('12.50');
    expect(fromCents(-7)).toBe('-0.07');
  });

  it('sums without floating-point error', () => {
    expect(sumAmounts(['0.10', '0.20'])).toBe('0.30');
    expect(sumAmounts(['1271117.42', '412880.00', '250000.00'])).toBe('1933997.42');
    expect(addCents('100.00', -1)).toBe('99.99');
  });

  it('parses amounts typed by the user', () => {
    expect(parseAmountInput('4200')).toBe(4200);
    expect(parseAmountInput(' 18.5 ')).toBe(18.5);
    expect(parseAmountInput('99.999')).toBe(100);
  });

  it('rejects zero, negative and non-numeric input', () => {
    expect(parseAmountInput('0')).toBeNull();
    expect(parseAmountInput('-5')).toBeNull();
    expect(parseAmountInput('ten')).toBeNull();
    expect(parseAmountInput('')).toBeNull();
  });
});
