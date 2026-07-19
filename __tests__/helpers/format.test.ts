import {
  formatCurrency,
  formatDate,
  getCustomerName,
  getInvoiceStatus,
  getInvoiceTotal,
} from '@app/helpers/format';
import type { Invoice } from '@app/types';

const baseInvoice: Invoice = { invoiceNumber: 'INV001' };

describe('formatDate', () => {
  it('formats a valid ISO date', () => {
    expect(formatDate('2026-07-19')).toBe('19 Jul 2026');
  });

  it('returns a dash for missing or invalid dates', () => {
    expect(formatDate(undefined)).toBe('—');
    expect(formatDate('not-a-date')).toBe('—');
  });
});

describe('formatCurrency', () => {
  it('formats with currency code and two decimals', () => {
    expect(formatCurrency(1250.5, 'GBP')).toBe('GBP 1,250.50');
  });

  it('returns a dash for missing amounts', () => {
    expect(formatCurrency(undefined)).toBe('—');
  });
});

describe('getInvoiceStatus', () => {
  it('reads the active flag from the status array', () => {
    const invoice: Invoice = {
      ...baseInvoice,
      status: [
        { key: 'Overdue', value: false },
        { key: 'Paid', value: true },
      ],
    };
    expect(getInvoiceStatus(invoice)).toBe('Paid');
  });

  it('accepts a plain string status', () => {
    expect(getInvoiceStatus({ ...baseInvoice, status: 'Due' })).toBe('Due');
  });

  it('falls back to Pending when no flag is active', () => {
    expect(getInvoiceStatus(baseInvoice)).toBe('Pending');
    expect(
      getInvoiceStatus({ ...baseInvoice, status: [{ key: 'Paid', value: false }] }),
    ).toBe('Pending');
  });
});

describe('getInvoiceTotal', () => {
  it('prefers the API-provided totalAmount', () => {
    expect(getInvoiceTotal({ ...baseInvoice, totalAmount: 99 })).toBe(99);
  });

  it('computes the total from line items when missing', () => {
    const invoice: Invoice = {
      ...baseInvoice,
      items: [
        { quantity: 2, rate: 100 },
        { quantity: 1, rate: 50, amount: 55 },
      ],
    };
    expect(getInvoiceTotal(invoice)).toBe(255);
  });

  it('returns undefined with no data at all', () => {
    expect(getInvoiceTotal(baseInvoice)).toBeUndefined();
  });
});

describe('getCustomerName', () => {
  it('joins first and last names', () => {
    expect(
      getCustomerName({ ...baseInvoice, customer: { firstName: 'Nguyen', lastName: 'Dung' } }),
    ).toBe('Nguyen Dung');
  });

  it('uses the flat name field when present', () => {
    expect(getCustomerName({ ...baseInvoice, customer: { name: 'ACME Ltd' } })).toBe('ACME Ltd');
  });

  it('falls back for missing customers', () => {
    expect(getCustomerName(baseInvoice)).toBe('Unknown customer');
  });
});
