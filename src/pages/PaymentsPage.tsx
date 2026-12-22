import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { StatusBadge } from '../components/StatusBadge';
import { useAsync } from '../hooks/useAsync';
import { formatDate } from '../lib/dates';
import { formatMoney } from '../lib/money';

export function PaymentsPage() {
  const { data: payments, loading, error } = useAsync(() => api.listPayments(), []);

  if (loading) return <p role="status">Loading payments…</p>;
  if (error) return <p role="alert">We couldn't load payments.</p>;

  return (
    <>
      <div className="page-header">
        <h1>Payments</h1>
        <Link className="button" to="/payments/new">
          Make a payment
        </Link>
      </div>
      {!payments || payments.length === 0 ? (
        <p className="empty">No payments made in this session yet.</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th scope="col">Status</th>
              <th scope="col">Payee</th>
              <th scope="col">Date</th>
              <th scope="col" className="num">
                Amount
              </th>
            </tr>
          </thead>
          <tbody>
            {payments.map((p) => (
              <tr key={p.id}>
                <td>
                  <StatusBadge status={p.status} />
                </td>
                <td>
                  <Link to={`/payments/${p.id}`}>{p.creditorName}</Link>
                </td>
                <td>{p.settlementDate ? formatDate(p.settlementDate) : '—'}</td>
                <td className="num">{formatMoney(p.amount, p.currency)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
