import { Link, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { AccountPage } from './pages/AccountPage';
import { DashboardPage } from './pages/DashboardPage';
import { NewPaymentPage } from './pages/NewPaymentPage';
import { PaymentStatusPage } from './pages/PaymentStatusPage';
import { PaymentsPage } from './pages/PaymentsPage';
import { StatementsPage } from './pages/StatementsPage';

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<DashboardPage />} />
        <Route path="accounts/:accountNumber" element={<AccountPage />} />
        <Route path="payments" element={<PaymentsPage />} />
        <Route path="payments/new" element={<NewPaymentPage />} />
        <Route path="payments/:id" element={<PaymentStatusPage />} />
        <Route path="statements" element={<StatementsPage />} />
        <Route
          path="*"
          element={
            <p>
              Page not found. <Link to="/">Back to accounts</Link>
            </p>
          }
        />
      </Route>
    </Routes>
  );
}
