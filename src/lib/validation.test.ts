import { describe, expect, it } from 'vitest';
import { isValidRoutingNumber, validatePaymentForm, type PaymentForm } from './validation';

const valid: PaymentForm = {
  debtorAccountNumber: '4001002001',
  creditorName: 'Lindqvist Irrigation Services',
  creditorRoutingNumber: '159300266',
  creditorAccountNumber: '778812340',
  amount: '4200.00',
  requestedExecutionDate: '2026-12-21',
  remittanceInformation: 'INV-2026-1184',
  urgent: false,
};

describe('routing numbers', () => {
  it.each(['152073419', '159300266', '164488128'])('accepts %s', (rn) => {
    expect(isValidRoutingNumber(rn)).toBe(true);
  });

  it.each(['152073418', '15207341', '000000000', 'abcdefghi'])('rejects %s', (rn) => {
    expect(isValidRoutingNumber(rn)).toBe(false);
  });
});

describe('payment form', () => {
  it('accepts a valid payment', () => {
    expect(validatePaymentForm(valid, '2026-12-21')).toEqual({});
  });

  it('reports every problem at once', () => {
    const errors = validatePaymentForm(
      { ...valid, creditorName: ' ', creditorRoutingNumber: '123', creditorAccountNumber: '12', amount: '0' },
      '2026-12-21',
    );
    expect(Object.keys(errors).sort()).toEqual(['amount', 'creditorAccountNumber', 'creditorName', 'creditorRoutingNumber']);
  });

  it('rejects past dates', () => {
    expect(validatePaymentForm({ ...valid, requestedExecutionDate: '2026-12-20' }, '2026-12-21').requestedExecutionDate)
      .toBeDefined();
  });

  it('enforces the online channel limit', () => {
    expect(validatePaymentForm({ ...valid, amount: '1000000.01' }, '2026-12-21').amount).toMatch(/limited/);
    expect(validatePaymentForm({ ...valid, amount: '1000000' }, '2026-12-21').amount).toBeUndefined();
  });

  it('limits the reference to 140 characters', () => {
    expect(validatePaymentForm({ ...valid, remittanceInformation: 'x'.repeat(141) }, '2026-12-21').remittanceInformation)
      .toBeDefined();
  });
});
