/** Money travels as decimal strings (never floats) between services. */
export type Decimal = string;

export interface Account {
  accountNumber: string;
  name: string;
  type: 'CHECKING' | 'SAVINGS';
  currency: string;
  ledgerBalance: Decimal;
  availableBalance: Decimal;
}

export interface Transaction {
  id: string;
  /** ISO date (yyyy-mm-dd) the entry was booked. */
  bookingDate: string;
  description: string;
  direction: 'CREDIT' | 'DEBIT';
  amount: Decimal;
  balanceAfter: Decimal;
  reference?: string;
}

/** Payment initiation, mirroring payments-hub POST /api/v1/payments. */
export interface PaymentRequest {
  endToEndId: string;
  debtorAccountNumber: string;
  creditorName: string;
  creditorRoutingNumber: string;
  creditorAccountNumber: string;
  amount: number;
  currency: 'USD';
  requestedExecutionDate: string;
  remittanceInformation?: string;
  urgent: boolean;
}

export interface StatusChange {
  from: string;
  to: string;
  reasonCode?: string;
  detail?: string;
  actor: string;
  at: string;
}

/** Mirrors payments-hub PaymentResponse. */
export interface Payment {
  id: string;
  endToEndId: string;
  uetr: string;
  status: PaymentStatus;
  isoStatus: string;
  rejectionReason?: string;
  rail?: 'BOOK' | 'ACH' | 'FEDWIRE' | 'SWIFT';
  settlementDate?: string;
  amount: number;
  currency: string;
  creditorName: string;
  creditorAccount: string;
  initiatedBy: string;
  history: StatusChange[];
}

export type PaymentStatus =
  | 'RECEIVED'
  | 'VALIDATED'
  | 'HELD_FOR_REVIEW'
  | 'SCREENED'
  | 'ROUTED'
  | 'SUBMITTED'
  | 'SETTLED'
  | 'REJECTED'
  | 'RETURNED';

export interface BankingApi {
  listAccounts(): Promise<Account[]>;
  getAccount(accountNumber: string): Promise<Account>;
  listTransactions(accountNumber: string): Promise<Transaction[]>;
  initiatePayment(request: PaymentRequest, idempotencyKey: string): Promise<Payment>;
  getPayment(id: string): Promise<Payment>;
  listPayments(): Promise<Payment[]>;
}

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}
