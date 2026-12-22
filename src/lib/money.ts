import type { Decimal } from '../api/types';

/** Formats a decimal amount for display, e.g. ("1284317.42", "USD") -> "$1,284,317.42". */
export function formatMoney(amount: Decimal | number, currency = 'USD', locale = 'en-US'): string {
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(Number(amount));
}

/** Exact conversion of a decimal string to integer cents: "12.5" -> 1250, "-0.07" -> -7. */
export function toCents(amount: Decimal): number {
  const match = /^(-)?(\d+)(?:\.(\d{1,2}))?$/.exec(amount.trim());
  if (!match) {
    throw new Error(`Not a decimal amount: ${amount}`);
  }
  const [, sign, whole, fraction = ''] = match;
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  return sign ? -cents : cents;
}

export function fromCents(cents: number): Decimal {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(cents);
  return `${sign}${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, '0')}`;
}

/** Adds a number of cents to a decimal amount without floating-point error. */
export function addCents(amount: Decimal, cents: number): Decimal {
  return fromCents(toCents(amount) + cents);
}

/** Sums decimal amounts exactly. */
export function sumAmounts(amounts: Decimal[]): Decimal {
  return fromCents(amounts.reduce((total, amount) => total + toCents(amount), 0));
}

/**
 * Reads the amount the user typed in the payment form.
 * Returns null when the input is not a positive number.
 */
export function parseAmountInput(input: string): number | null {
  const value = parseFloat(input.trim());
  if (Number.isNaN(value) || value <= 0) {
    return null;
  }
  return Math.round(value * 100) / 100;
}
