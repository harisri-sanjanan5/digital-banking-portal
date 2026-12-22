import type { PaymentStatus } from '../api/types';

/** Customer-facing wording for a payment status. */
export function statusLabel(status: PaymentStatus): string {
  switch (status) {
    case 'HELD_FOR_REVIEW':
      return 'Being reviewed';
    case 'ROUTED':
    case 'SUBMITTED':
      return 'In progress';
    case 'SETTLED':
      return 'Paid';
    case 'REJECTED':
      return 'Rejected';
    case 'RETURNED':
      return 'Returned';
    default:
      return 'Received';
  }
}
