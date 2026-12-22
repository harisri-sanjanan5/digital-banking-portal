import type { PaymentStatus } from '../api/types';

const TONE: Record<PaymentStatus, string> = {
  RECEIVED: 'neutral',
  VALIDATED: 'neutral',
  SCREENED: 'neutral',
  ROUTED: 'info',
  SUBMITTED: 'info',
  SETTLED: 'success',
  HELD_FOR_REVIEW: 'warning',
  REJECTED: 'danger',
  RETURNED: 'danger',
};

/** Coloured status dot shown in payment lists. The full status is in the tooltip. */
export function StatusBadge({ status }: { status: PaymentStatus }) {
  return <span className={`status-dot status-${TONE[status]}`} title={status.replace(/_/g, ' ').toLowerCase()} />;
}
