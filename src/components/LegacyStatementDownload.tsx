import { Component } from 'react';
import type { Transaction } from '../api/types';

interface Props {
  accountNumber: string;
  transactions: Transaction[];
}

interface State {
  csvUrl: string | null;
  generatedFor: string | null;
}

/**
 * Builds a CSV statement in the browser.
 * Written in 2021 before the portal moved to hooks; see the modernisation issue.
 */
export class LegacyStatementDownload extends Component<Props, State> {
  state: State = { csvUrl: null, generatedFor: null };

  componentDidMount() {
    this.generate();
  }

  componentDidUpdate(prevProps: Props) {
    if (prevProps.accountNumber !== this.props.accountNumber || prevProps.transactions !== this.props.transactions) {
      this.generate();
    }
  }

  componentWillUnmount() {
    if (this.state.csvUrl) URL.revokeObjectURL(this.state.csvUrl);
  }

  generate() {
    const header = 'Date,Description,Direction,Amount,Balance';
    const rows = this.props.transactions.map((t) =>
      [t.bookingDate, `"${t.description.replace(/"/g, '""')}"`, t.direction, t.amount, t.balanceAfter].join(','),
    );
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv' });
    if (this.state.csvUrl) URL.revokeObjectURL(this.state.csvUrl);
    this.setState({ csvUrl: URL.createObjectURL(blob), generatedFor: this.props.accountNumber });
  }

  render() {
    if (!this.state.csvUrl) return null;
    return (
      <a className="button button-secondary" href={this.state.csvUrl} download={`statement-${this.state.generatedFor}.csv`}>
        Download CSV
      </a>
    );
  }
}
