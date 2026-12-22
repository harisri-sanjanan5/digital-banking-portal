import { parseAmountInput } from './money';

/** ABA routing number checksum: 3(d1+d4+d7) + 7(d2+d5+d8) + (d3+d6+d9) must be divisible by 10. */
export function isValidRoutingNumber(value: string): boolean {
  if (!/^\d{9}$/.test(value)) return false;
  const d = value.split('').map(Number);
  const sum = 3 * (d[0] + d[3] + d[6]) + 7 * (d[1] + d[4] + d[7]) + (d[2] + d[5] + d[8]);
  return sum !== 0 && sum % 10 === 0;
}

export interface PaymentForm {
  debtorAccountNumber: string;
  creditorName: string;
  creditorRoutingNumber: string;
  creditorAccountNumber: string;
  amount: string;
  requestedExecutionDate: string;
  remittanceInformation: string;
  urgent: boolean;
}

export type PaymentFormErrors = Partial<Record<keyof PaymentForm, string>>;

/** Online banking limit per payment; larger payments go through the relationship manager. */
export const CHANNEL_LIMIT = 1_000_000;

export function validatePaymentForm(form: PaymentForm, today: string): PaymentFormErrors {
  const errors: PaymentFormErrors = {};
  if (!form.debtorAccountNumber) errors.debtorAccountNumber = 'Choose the account to pay from';

  const name = form.creditorName.trim();
  if (!name) errors.creditorName = 'Enter the payee name';
  else if (name.length > 140) errors.creditorName = 'Payee name is limited to 140 characters';

  if (!isValidRoutingNumber(form.creditorRoutingNumber.trim())) {
    errors.creditorRoutingNumber = 'Enter a valid 9-digit routing number';
  }
  if (!/^\d{4,17}$/.test(form.creditorAccountNumber.trim())) {
    errors.creditorAccountNumber = 'Account numbers are 4 to 17 digits';
  }

  const amount = parseAmountInput(form.amount);
  if (amount === null) errors.amount = 'Enter an amount greater than zero';
  else if (amount > CHANNEL_LIMIT) errors.amount = 'Online payments are limited to $1,000,000';

  if (!form.requestedExecutionDate) errors.requestedExecutionDate = 'Choose a payment date';
  else if (form.requestedExecutionDate < today) errors.requestedExecutionDate = 'The payment date cannot be in the past';

  if (form.remittanceInformation.length > 140) {
    errors.remittanceInformation = 'Reference is limited to 140 characters';
  }
  return errors;
}
