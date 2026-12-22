import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { useAsync } from '../hooks/useAsync';
import { formatMoney, sumAmounts } from '../lib/money';

export function DashboardPage() {
  const { data: accounts, error, loading } = useAsync(() => api.listAccounts(), []);

  if (loading) return <p role="status">Loading accounts…</p>;
  if (error || !accounts) return <p role="alert">We couldn't load your accounts. Please try again.</p>;

  const usd = accounts.filter((a) => a.currency === 'USD');
  const total = sumAmounts(usd.map((a) => a.availableBalance));

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Accounts</h1>
          <p className="muted">Available across USD accounts</p>
          <p className="headline-amount" data-testid="total-available">
            {formatMoney(total)}
          </p>
        </div>
        <Link className="button" to="/payments/new">
          Make a payment
        </Link>
      </div>
      <ul className="account-grid" aria-label="Your accounts">
        {accounts.map((account) => (
          <li key={account.accountNumber} className="card account-card">
            <Link to={`/accounts/${account.accountNumber}`} className="card-link">
              <span className="account-name">{account.name}</span>
              <span className="muted">
                {account.type === 'CHECKING' ? 'Checking' : 'Savings'} ····{account.accountNumber.slice(-4)}
              </span>
              <span className="account-balance">{formatMoney(account.availableBalance, account.currency)}</span>
              <span className="muted small">
                Ledger balance {formatMoney(account.ledgerBalance, account.currency)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
