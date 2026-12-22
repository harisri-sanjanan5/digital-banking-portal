/**
 * Calls the real services through the dev-server proxy (see vite.config.ts):
 *   /payments-api -> payments-hub (port 8080)
 *   /ledger-api   -> core-ledger  (port 8081)
 */
import axios, { AxiosError } from 'axios';
import { ApiError, type Account, type BankingApi, type Payment, type Transaction } from './types';

const DEBTOR_NAME = 'Brightwater Orchard Supply Co';
const CUSTOMER_ID = 'CUST-1001';
const AURENOR_ROUTING = '152073419';

const payments = axios.create({ baseURL: '/payments-api/api/v1', timeout: 10_000 });
const ledger = axios.create({ baseURL: '/ledger-api/api/v1', timeout: 10_000 });

const actorHeaders = { 'X-Actor-Id': 'portal.user', 'X-Actor-Type': 'HUMAN' };

async function call<T>(request: Promise<{ data: T }>): Promise<T> {
  try {
    return (await request).data;
  } catch (error) {
    if (error instanceof AxiosError) {
      const detail = (error.response?.data as { detail?: string } | undefined)?.detail;
      throw new ApiError(error.response?.status ?? 0, detail ?? error.message);
    }
    throw error;
  }
}

export const liveApi: BankingApi = {
  listAccounts: () => call(ledger.get<Account[]>('/accounts', { params: { customerId: CUSTOMER_ID } })),

  getAccount: (accountNumber) => call(ledger.get<Account>(`/accounts/${accountNumber}`)),

  listTransactions: (accountNumber) => call(ledger.get<Transaction[]>(`/accounts/${accountNumber}/transactions`)),

  initiatePayment: (request, idempotencyKey) =>
    call(
      payments.post<Payment>(
        '/payments',
        {
          endToEndId: request.endToEndId,
          debtor: { name: DEBTOR_NAME, country: 'US' },
          debtorAccount: { accountNumber: request.debtorAccountNumber, routingNumber: AURENOR_ROUTING },
          creditor: { name: request.creditorName, country: 'US' },
          creditorAccount: { accountNumber: request.creditorAccountNumber, routingNumber: request.creditorRoutingNumber },
          amount: request.amount,
          currency: request.currency,
          requestedExecutionDate: request.requestedExecutionDate,
          priority: request.urgent ? 'HIGH' : 'NORM',
          remittanceInformation: request.remittanceInformation || undefined,
        },
        { headers: { ...actorHeaders, 'Idempotency-Key': idempotencyKey } },
      ),
    ),

  getPayment: (id) => call(payments.get<Payment>(`/payments/${id}`)),

  // payments-hub has no list endpoint for customers yet; the portal keeps recent IDs locally.
  listPayments: async () => [],
};
