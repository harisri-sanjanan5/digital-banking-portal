import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { App } from '../App';

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

describe('Accounts dashboard', () => {
  it('lists accounts with available balances', async () => {
    renderAt('/');
    expect(await screen.findByText('Operating account')).toBeInTheDocument();
    expect(screen.getByText('Payroll account')).toBeInTheDocument();
    expect(screen.getByText('$1,271,117.42')).toBeInTheDocument();
  });

  it('shows the exact total of USD available balances', async () => {
    renderAt('/');
    expect(await screen.findByTestId('total-available')).toHaveTextContent('$1,933,997.42');
  });

  it('opens an account with its transactions', async () => {
    renderAt('/accounts/4001002001');
    expect(await screen.findByRole('heading', { name: 'Operating account' })).toBeInTheDocument();
    expect(await screen.findByText('FEDWIRE OUT COLDWELL VALLEY LAND TRUST')).toBeInTheDocument();
  });

  it('shows not found for an unknown account', async () => {
    renderAt('/accounts/0000');
    expect(await screen.findByRole('alert')).toHaveTextContent('Account not found');
  });
});
