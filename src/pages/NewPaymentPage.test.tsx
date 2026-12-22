import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { App } from '../App';

async function fillPayment(user: ReturnType<typeof userEvent.setup>, payee: string, amount: string) {
  await user.type(screen.getByLabelText('Payee name'), payee);
  await user.type(screen.getByPlaceholderText('Routing number'), '159300266');
  await user.type(screen.getByPlaceholderText('Account number'), '778812340');
  await user.type(screen.getByLabelText('Amount (USD)'), amount);
}

describe('Make a payment', () => {
  it('validates before review', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/payments/new']}>
        <App />
      </MemoryRouter>,
    );
    await user.click(await screen.findByRole('button', { name: 'Review payment' }));
    expect(screen.getByText('Enter the payee name')).toBeInTheDocument();
    expect(screen.getByText('Enter a valid 9-digit routing number')).toBeInTheDocument();
  });

  it('reviews, sends and shows the routed payment', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/payments/new']}>
        <App />
      </MemoryRouter>,
    );
    await screen.findByRole('option', { name: /Operating account/ });
    await fillPayment(user, 'Lindqvist Irrigation Services', '4200');
    await user.click(screen.getByRole('button', { name: 'Review payment' }));

    expect(await screen.findByRole('heading', { name: 'Review payment' })).toBeInTheDocument();
    expect(screen.getByText('$4,200.00')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Confirm and send' }));
    expect(await screen.findByText(/Payment sent/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '$4,200.00 to Lindqvist Irrigation Services' })).toBeInTheDocument();
  });

  it('explains a sanctions review hold without alarming the customer', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/payments/new']}>
        <App />
      </MemoryRouter>,
    );
    await screen.findByRole('option', { name: /Operating account/ });
    await fillPayment(user, 'Kestrin, Borislav', '900');
    await user.click(screen.getByRole('button', { name: 'Review payment' }));
    await user.click(await screen.findByRole('button', { name: 'Confirm and send' }));
    expect(await screen.findByText(/being reviewed by our team/)).toBeInTheDocument();
  });
});
