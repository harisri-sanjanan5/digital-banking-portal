import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { ApiError } from '../api/types';
import { useAsync } from '../hooks/useAsync';
import { localToday } from '../lib/dates';
import { formatMoney, parseAmountInput } from '../lib/money';
import { validatePaymentForm, type PaymentForm, type PaymentFormErrors } from '../lib/validation';

function newEndToEndId(): string {
  return `BWOS-${Date.now().toString(36).toUpperCase()}`;
}

export function NewPaymentPage() {
  const navigate = useNavigate();
  const accounts = useAsync(() => api.listAccounts(), []);
  const [endToEndId] = useState(newEndToEndId);
  const [form, setForm] = useState<PaymentForm>({
    debtorAccountNumber: '4001002001',
    creditorName: '',
    creditorRoutingNumber: '',
    creditorAccountNumber: '',
    amount: '',
    requestedExecutionDate: localToday(),
    remittanceInformation: '',
    urgent: false,
  });
  const [errors, setErrors] = useState<PaymentFormErrors>({});
  const [step, setStep] = useState<'edit' | 'review'>('edit');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string>();

  const update = <K extends keyof PaymentForm>(key: K, value: PaymentForm[K]) => setForm((f) => ({ ...f, [key]: value }));

  const onReview = (event: FormEvent) => {
    event.preventDefault();
    const found = validatePaymentForm(form, localToday());
    setErrors(found);
    if (Object.keys(found).length === 0) setStep('review');
  };

  const onConfirm = async () => {
    setSubmitting(true);
    setSubmitError(undefined);
    try {
      const payment = await api.initiatePayment(
        {
          endToEndId,
          debtorAccountNumber: form.debtorAccountNumber,
          creditorName: form.creditorName.trim(),
          creditorRoutingNumber: form.creditorRoutingNumber.trim(),
          creditorAccountNumber: form.creditorAccountNumber.trim(),
          amount: parseAmountInput(form.amount) as number,
          currency: 'USD',
          requestedExecutionDate: form.requestedExecutionDate,
          remittanceInformation: form.remittanceInformation.trim(),
          urgent: form.urgent,
        },
        endToEndId,
      );
      navigate(`/payments/${payment.id}`, { state: { justCreated: true } });
    } catch (error) {
      setSubmitError(error instanceof ApiError ? error.message : 'The payment could not be sent. Please try again.');
      setSubmitting(false);
    }
  };

  if (step === 'review') {
    const amount = parseAmountInput(form.amount) ?? 0;
    return (
      <>
        <h1>Review payment</h1>
        <div className="card">
          <dl className="summary">
            <dt>From</dt>
            <dd>····{form.debtorAccountNumber.slice(-4)}</dd>
            <dt>To</dt>
            <dd>
              {form.creditorName} · ····{form.creditorAccountNumber.slice(-4)} · {form.creditorRoutingNumber}
            </dd>
            <dt>Amount</dt>
            <dd className="headline-amount">{formatMoney(amount)}</dd>
            <dt>Date</dt>
            <dd>{form.requestedExecutionDate}</dd>
            <dt>Speed</dt>
            <dd>{form.urgent ? 'Urgent (wire)' : 'Standard'}</dd>
            {form.remittanceInformation && (
              <>
                <dt>Reference</dt>
                <dd>{form.remittanceInformation}</dd>
              </>
            )}
          </dl>
          {submitError && <p role="alert">{submitError}</p>}
          <div className="actions">
            <button type="button" className="button button-secondary" onClick={() => setStep('edit')} disabled={submitting}>
              Edit
            </button>
            <button type="button" className="button" onClick={onConfirm} disabled={submitting}>
              {submitting ? 'Sending…' : 'Confirm and send'}
            </button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <h1>Make a payment</h1>
      <form className="card form" onSubmit={onReview} noValidate>
        <div className="field">
          <label htmlFor="debtor">Pay from</label>
          <select id="debtor" value={form.debtorAccountNumber} onChange={(e) => update('debtorAccountNumber', e.target.value)}>
            {(accounts.data ?? []).map((a) => (
              <option key={a.accountNumber} value={a.accountNumber}>
                {a.name} ····{a.accountNumber.slice(-4)} ({formatMoney(a.availableBalance, a.currency)})
              </option>
            ))}
          </select>
          {errors.debtorAccountNumber && <p className="error">{errors.debtorAccountNumber}</p>}
        </div>

        <div className="field">
          <label htmlFor="creditorName">Payee name</label>
          <input
            id="creditorName"
            value={form.creditorName}
            onChange={(e) => update('creditorName', e.target.value)}
            aria-invalid={!!errors.creditorName}
          />
          {errors.creditorName && <p className="error">{errors.creditorName}</p>}
        </div>

        <div className="field-row">
          <div className="field">
            <input
              placeholder="Routing number"
              inputMode="numeric"
              value={form.creditorRoutingNumber}
              onChange={(e) => update('creditorRoutingNumber', e.target.value)}
            />
            {errors.creditorRoutingNumber && <p className="error">{errors.creditorRoutingNumber}</p>}
          </div>
          <div className="field">
            <input
              placeholder="Account number"
              inputMode="numeric"
              value={form.creditorAccountNumber}
              onChange={(e) => update('creditorAccountNumber', e.target.value)}
            />
            {errors.creditorAccountNumber && <p className="error">{errors.creditorAccountNumber}</p>}
          </div>
        </div>

        <div className="field-row">
          <div className="field">
            <label htmlFor="amount">Amount (USD)</label>
            <input
              id="amount"
              inputMode="decimal"
              value={form.amount}
              onChange={(e) => update('amount', e.target.value)}
              aria-invalid={!!errors.amount}
            />
            {errors.amount && <p className="error">{errors.amount}</p>}
          </div>
          <div className="field">
            <label htmlFor="date">Payment date</label>
            <input
              id="date"
              type="date"
              value={form.requestedExecutionDate}
              onChange={(e) => update('requestedExecutionDate', e.target.value)}
            />
            {errors.requestedExecutionDate && <p className="error">{errors.requestedExecutionDate}</p>}
          </div>
        </div>

        <div className="field">
          <label htmlFor="reference">Reference (optional)</label>
          <input
            id="reference"
            value={form.remittanceInformation}
            onChange={(e) => update('remittanceInformation', e.target.value)}
          />
          {errors.remittanceInformation && <p className="error">{errors.remittanceInformation}</p>}
        </div>

        <label className="checkbox">
          <input type="checkbox" checked={form.urgent} onChange={(e) => update('urgent', e.target.checked)} />
          Urgent: send by wire today (fees apply)
        </label>

        <div className="actions">
          <button type="submit" className="button">
            Review payment
          </button>
        </div>
      </form>
    </>
  );
}
