import { useMemo, useState } from 'react';
import type { Transaction } from '../api/types';
import { formatDate } from '../lib/dates';
import { formatMoney } from '../lib/money';

export function TransactionTable({ transactions, currency }: { transactions: Transaction[]; currency: string }) {
  const [query, setQuery] = useState('');
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? transactions.filter((t) => t.description.toLowerCase().includes(q)) : transactions;
  }, [transactions, query]);

  return (
    <section aria-labelledby="transactions-heading">
      <div className="section-header">
        <h2 id="transactions-heading">Transactions</h2>
        <label className="search">
          <span className="visually-hidden">Search transactions</span>
          <input type="search" placeholder="Search" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
      </div>
      {visible.length === 0 ? (
        <p className="empty">No transactions match.</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th scope="col">Date</th>
              <th scope="col">Description</th>
              <th scope="col" className="num">
                Amount
              </th>
              <th scope="col" className="num">
                Balance
              </th>
            </tr>
          </thead>
          <tbody>
            {visible.map((t) => (
              <tr key={t.id}>
                <td>{formatDate(t.bookingDate)}</td>
                <td>{t.description}</td>
                <td className={`num ${t.direction === 'CREDIT' ? 'credit' : 'debit'}`}>
                  {t.direction === 'DEBIT' ? '−' : '+'}
                  {formatMoney(t.amount, currency)}
                </td>
                <td className="num">{formatMoney(t.balanceAfter, currency)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
