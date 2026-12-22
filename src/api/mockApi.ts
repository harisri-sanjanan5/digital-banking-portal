/**
 * In-browser API with synthetic data, so the portal runs with no backend.
 * Routing and screening mimic payments-hub closely enough for demos; payments-hub remains the source of truth.
 */
import { addCents, toCents } from '../lib/money';
import { ApiError, type Account, type BankingApi, type Payment, type PaymentRequest, type Transaction } from './types';

const AURENOR_ROUTING = '152073419';
const WIRE_THRESHOLD_CENTS = 250_000_00;
const DEMO_WATCHLIST = ['borislav kestrin', 'tavros petrochem trading', 'oryx meridian maritime holdings'];

function initialAccounts(): Account[] {
  return [
    {
      accountNumber: '4001002001',
      name: 'Operating account',
      type: 'CHECKING',
      currency: 'USD',
      ledgerBalance: '1284317.42',
      availableBalance: '1271117.42',
    },
    {
      accountNumber: '4001002101',
      name: 'Payroll account',
      type: 'CHECKING',
      currency: 'USD',
      ledgerBalance: '412880.00',
      availableBalance: '412880.00',
    },
    {
      accountNumber: '4001002201',
      name: 'Tax reserve',
      type: 'SAVINGS',
      currency: 'USD',
      ledgerBalance: '250000.00',
      availableBalance: '250000.00',
    },
  ];
}

function initialTransactions(): Record<string, Transaction[]> {
  return {
    '4001002001': [
      tx('t-1009', '2026-12-21', 'ACH CREDIT HALVERSON GROCERS INV 88412', 'CREDIT', '18450.00', '1284317.42'),
      tx('t-1008', '2026-12-19', 'FEDWIRE OUT COLDWELL VALLEY LAND TRUST', 'DEBIT', '300000.00', '1265867.42'),
      tx('t-1007', '2026-12-18', 'ACH DEBIT LINDQVIST IRRIGATION SERVICES', 'DEBIT', '4200.00', '1565867.42'),
      tx('t-1006', '2026-12-17', 'CARD SETTLEMENT ORCHARD POS', 'CREDIT', '27314.18', '1570067.42'),
      tx('t-1005', '2026-12-15', 'BOOK TRANSFER TO PAYROLL 4001002101', 'DEBIT', '410000.00', '1542753.24'),
      tx('t-1004', '2026-12-12', 'ACH CREDIT NORTHFIELD CO-OP', 'CREDIT', '96210.55', '1952753.24'),
      tx('t-1003', '2026-12-10', 'SWIFT OUT FELDMANN AGRARTECHNIK GMBH', 'DEBIT', '10742.30', '1856542.69'),
      tx('t-1002', '2026-12-08', 'MONTHLY ACCOUNT FEE', 'DEBIT', '45.00', '1867284.99'),
      tx('t-1001', '2026-12-01', 'INTEREST CREDIT', 'CREDIT', '312.77', '1867329.99'),
    ],
    '4001002101': [
      tx('t-2002', '2026-12-18', 'ACH PAYROLL BATCH 2026-51', 'DEBIT', '397120.00', '412880.00'),
      tx('t-2001', '2026-12-15', 'BOOK TRANSFER FROM OPERATING 4001002001', 'CREDIT', '410000.00', '810000.00'),
    ],
    '4001002201': [tx('t-3001', '2026-12-01', 'INTEREST CREDIT', 'CREDIT', '208.33', '250000.00')],
  };
}

function tx(id: string, bookingDate: string, description: string, direction: 'CREDIT' | 'DEBIT', amount: string,
  balanceAfter: string): Transaction {
  return { id, bookingDate, description, direction, amount, balanceAfter };
}

let accounts = initialAccounts();
let transactions = initialTransactions();
let payments: Payment[] = [];

/** Restores the initial synthetic data (used between tests). */
export function resetMockApi(): void {
  accounts = initialAccounts();
  transactions = initialTransactions();
  payments = [];
}

const delay = <T>(value: T, ms = 120): Promise<T> => new Promise((resolve) => setTimeout(() => resolve(value), ms));

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function route(request: PaymentRequest): Pick<Payment, 'rail' | 'settlementDate' | 'status'> & { detail: string } {
  const normalised = request.creditorName.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(Boolean).sort().join(' ');
  if (DEMO_WATCHLIST.some((name) => name.split(' ').sort().join(' ') === normalised)) {
    return { status: 'HELD_FOR_REVIEW', detail: 'Potential sanctions match: held for review' };
  }
  const cents = Math.round(request.amount * 100);
  if (request.creditorRoutingNumber === AURENOR_ROUTING) {
    return { status: 'ROUTED', rail: 'BOOK', settlementDate: request.requestedExecutionDate, detail: 'Book transfer' };
  }
  if (request.urgent || cents >= WIRE_THRESHOLD_CENTS) {
    return { status: 'ROUTED', rail: 'FEDWIRE', settlementDate: request.requestedExecutionDate, detail: 'Fedwire' };
  }
  return { status: 'ROUTED', rail: 'ACH', settlementDate: request.requestedExecutionDate, detail: 'ACH' };
}

export const mockApi: BankingApi = {
  listAccounts: () => delay(accounts.map((a) => ({ ...a }))),

  getAccount: (accountNumber) => {
    const account = accounts.find((a) => a.accountNumber === accountNumber);
    return account ? delay({ ...account }) : Promise.reject(new ApiError(404, 'Account not found'));
  },

  listTransactions: (accountNumber) => delay([...(transactions[accountNumber] ?? [])]),

  initiatePayment: (request, idempotencyKey) => {
    const existing = payments.find((p) => p.endToEndId === idempotencyKey);
    if (existing) return delay(existing);

    const account = accounts.find((a) => a.accountNumber === request.debtorAccountNumber);
    if (!account) return Promise.reject(new ApiError(422, 'Unknown debtor account'));

    const routed = route(request);
    const now = new Date().toISOString();
    const payment: Payment = {
      id: crypto.randomUUID(),
      endToEndId: request.endToEndId,
      uetr: crypto.randomUUID(),
      status: routed.status,
      isoStatus: routed.status === 'HELD_FOR_REVIEW' ? 'PDNG' : 'ACTC',
      rail: routed.rail,
      settlementDate: routed.settlementDate,
      amount: request.amount,
      currency: request.currency,
      creditorName: request.creditorName,
      creditorAccount: '*'.repeat(Math.max(0, request.creditorAccountNumber.length - 4)) +
        request.creditorAccountNumber.slice(-4),
      initiatedBy: 'human:portal.user',
      history: [
        { from: 'RECEIVED', to: 'VALIDATED', actor: 'system:payments-hub', at: now },
        routed.status === 'HELD_FOR_REVIEW'
          ? { from: 'VALIDATED', to: 'HELD_FOR_REVIEW', detail: routed.detail, actor: 'system:payments-hub', at: now }
          : { from: 'VALIDATED', to: 'SCREENED', actor: 'system:payments-hub', at: now },
        ...(routed.status === 'ROUTED'
          ? [{ from: 'SCREENED', to: 'ROUTED', detail: routed.detail, actor: 'system:payments-hub', at: now }]
          : []),
      ],
    };
    payments = [payment, ...payments];

    if (payment.status === 'ROUTED' && request.requestedExecutionDate <= today()) {
      const amount = request.amount.toFixed(2);
      account.availableBalance = addCents(account.availableBalance, -toCents(amount));
    }
    return delay(payment);
  },

  getPayment: (id) => {
    const payment = payments.find((p) => p.id === id);
    return payment ? delay(payment) : Promise.reject(new ApiError(404, 'Payment not found'));
  },

  listPayments: () => delay([...payments]),
};
