import { Link, useLocation, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { statusLabel } from '../lib/status';
import { useAsync } from '../hooks/useAsync';
import { formatDate, formatDateTime } from '../lib/dates';
import { formatMoney } from '../lib/money';

const RAIL_LABEL: Record<string, string> = {
  BOOK: 'Internal transfer',
  ACH: 'ACH',
  FEDWIRE: 'Wire (Fedwire)',
  SWIFT: 'International (SWIFT)',
};

export function PaymentStatusPage() {
  const { id = '' } = useParams();
  const location = useLocation();
  const justCreated = (location.state as { justCreated?: boolean } | null)?.justCreated;
  const { data: payment, error, loading } = useAsync(() => api.getPayment(id), [id]);

  if (loading) return <p role="status">Loading payment…</p>;
  if (error || !payment) return <p role="alert">Payment not found.</p>;

  return (
    <>
      {justCreated && payment.status !== 'HELD_FOR_REVIEW' && (
        <p className="banner banner-success" role="status">
          Payment sent. Reference {payment.endToEndId}.
        </p>
      )}
      {payment.status === 'HELD_FOR_REVIEW' && (
        <p className="banner banner-warning" role="status">
          This payment is being reviewed by our team before it is sent. This usually takes less than one business
          day. You don't need to do anything.
        </p>
      )}
      <div className="page-header">
        <div>
          <h1>{formatMoney(payment.amount, payment.currency)} to {payment.creditorName}</h1>
          <p className="muted">
            {statusLabel(payment.status)}
            {payment.rail && ` · ${RAIL_LABEL[payment.rail]}`}
            {payment.settlementDate && ` · arrives ${formatDate(payment.settlementDate)}`}
          </p>
        </div>
        <Link className="button button-secondary" to="/payments">
          All payments
        </Link>
      </div>
      <div className="card">
        <dl className="summary">
          <dt>Reference</dt>
          <dd>{payment.endToEndId}</dd>
          <dt>Tracking ID (UETR)</dt>
          <dd className="mono">{payment.uetr}</dd>
          <dt>Payee account</dt>
          <dd>{payment.creditorAccount}</dd>
        </dl>
        <h2>Timeline</h2>
        <ol className="timeline">
          {payment.history.map((change, i) => (
            <li key={i}>
              <span className="timeline-status">{change.to.replace(/_/g, ' ').toLowerCase()}</span>
              <span className="muted small">{formatDateTime(change.at)}</span>
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}
