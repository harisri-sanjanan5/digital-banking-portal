import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { TransactionTable } from '../components/TransactionTable';
import { useAsync } from '../hooks/useAsync';
import { formatMoney } from '../lib/money';

export function AccountPage() {
  const { accountNumber = '' } = useParams();
  const account = useAsync(() => api.getAccount(accountNumber), [accountNumber]);
  const transactions = useAsync(() => api.listTransactions(accountNumber), [accountNumber]);

  if (account.loading) return <p role="status">Loading account…</p>;
  if (account.error || !account.data) {
    return (
      <p role="alert">
        Account not found. <Link to="/">Back to accounts</Link>
      </p>
    );
  }
  const a = account.data;

  return (
    <>
      <nav aria-label="Breadcrumb" className="breadcrumb">
        <Link to="/">Accounts</Link> / <span aria-current="page">{a.name}</span>
      </nav>
      <div className="page-header">
        <div>
          <h1>{a.name}</h1>
          <p className="muted">
            {a.type === 'CHECKING' ? 'Checking' : 'Savings'} ····{a.accountNumber.slice(-4)} · Routing 152073419
          </p>
        </div>
        <dl className="balances">
          <div>
            <dt>Available</dt>
            <dd>{formatMoney(a.availableBalance, a.currency)}</dd>
          </div>
          <div>
            <dt>Ledger</dt>
            <dd>{formatMoney(a.ledgerBalance, a.currency)}</dd>
          </div>
        </dl>
      </div>
      {transactions.loading && <p role="status">Loading transactions…</p>}
      {transactions.error && <p role="alert">We couldn't load transactions.</p>}
      {transactions.data && <TransactionTable transactions={transactions.data} currency={a.currency} />}
    </>
  );
}
