import { useState } from 'react';
import { api } from '../api/client';
import { LegacyStatementDownload } from '../components/LegacyStatementDownload';
import { useAsync } from '../hooks/useAsync';

export function StatementsPage() {
  const accounts = useAsync(() => api.listAccounts(), []);
  const [accountNumber, setAccountNumber] = useState('4001002001');
  const transactions = useAsync(() => api.listTransactions(accountNumber), [accountNumber]);

  return (
    <>
      <h1>Statements</h1>
      <div className="card form">
        <div className="field">
          <label htmlFor="statement-account">Account</label>
          <select id="statement-account" value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)}>
            {(accounts.data ?? []).map((a) => (
              <option key={a.accountNumber} value={a.accountNumber}>
                {a.name} ····{a.accountNumber.slice(-4)}
              </option>
            ))}
          </select>
        </div>
        <p className="muted">Current statement period: December 2026.</p>
        {transactions.data && (
          <LegacyStatementDownload accountNumber={accountNumber} transactions={transactions.data} />
        )}
      </div>
    </>
  );
}
