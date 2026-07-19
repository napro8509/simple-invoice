import { buildCreateInvoicePayload } from '@app/helpers/invoiceMapper';
import type { CreateInvoiceForm } from '@app/types';

const form: CreateInvoiceForm = {
  invoiceNumber: ' INV999 ',
  invoiceReference: 'REF999',
  invoiceDate: '2026-07-19',
  dueDate: '2026-07-26',
  currency: 'gbp',
  description: 'Website work',
  customerFirstName: 'Jane',
  customerLastName: 'Doe',
  customerEmail: 'jane@example.com',
  customerMobile: '+6597594971',
  itemName: 'Design',
  itemDescription: 'Landing page design',
  quantity: '2',
  rate: '150.5',
};

describe('buildCreateInvoicePayload', () => {
  const payload = buildCreateInvoicePayload(form);
  const invoice = payload.invoices[0];

  it('wraps the invoice in the invoices array envelope', () => {
    expect(payload.invoices).toHaveLength(1);
  });

  it('contains exactly one line item with numeric quantity/rate', () => {
    expect(invoice.items).toHaveLength(1);
    expect(invoice.items[0].quantity).toBe(2);
    expect(invoice.items[0].rate).toBe(150.5);
  });

  it('trims strings and upper-cases the currency', () => {
    expect(invoice.invoiceNumber).toBe('INV999');
    expect(invoice.currency).toBe('GBP');
  });

  it('maps customer contact details into the nested structure', () => {
    expect(invoice.customer).toMatchObject({
      firstName: 'Jane',
      lastName: 'Doe',
      contact: { email: 'jane@example.com', mobileNumber: '+6597594971' },
    });
  });
});
