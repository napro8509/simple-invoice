import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { InvoiceCard } from '@app/components';
import type { Invoice } from '@app/types';

const invoice: Invoice = {
  invoiceId: 'id-1',
  invoiceNumber: 'INV123456701',
  description: 'Website redesign',
  currency: 'GBP',
  dueDate: '2026-07-26',
  totalAmount: 1000,
  status: [{ key: 'Overdue', value: true }],
  customer: { firstName: 'Nguyen', lastName: 'Dung' },
};

describe('InvoiceCard', () => {
  it('renders number, customer, status and formatted total', async () => {
    const { getByText } = await render(<InvoiceCard invoice={invoice} />);

    expect(getByText('INV123456701')).toBeTruthy();
    expect(getByText('Nguyen Dung')).toBeTruthy();
    expect(getByText('Overdue')).toBeTruthy();
    expect(getByText('GBP 1,000.00')).toBeTruthy();
    expect(getByText('Due 26 Jul 2026')).toBeTruthy();
  });

  it('calls onPress with the invoice when tapped', async () => {
    const onPress = jest.fn();
    const { getByTestId } = await render(<InvoiceCard invoice={invoice} onPress={onPress} />);

    await fireEvent.press(getByTestId('invoice-INV123456701'));
    expect(onPress).toHaveBeenCalledWith(invoice);
  });
});
