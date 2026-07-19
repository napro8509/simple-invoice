import { createInvoiceSchema, loginSchema } from '@app/helpers/validation';
import type { CreateInvoiceForm } from '@app/types';

describe('loginSchema', () => {
  it('accepts valid credentials', async () => {
    await expect(
      loginSchema.validate({ username: '94756921275', password: 'Password@12345' }),
    ).resolves.toBeTruthy();
  });

  it('rejects an empty username', async () => {
    await expect(
      loginSchema.validate({ username: '', password: 'Password@12345' }),
    ).rejects.toThrow('Username is required');
  });

  it('rejects a short password', async () => {
    await expect(
      loginSchema.validate({ username: 'user', password: 'short' }),
    ).rejects.toThrow('at least 8 characters');
  });
});

const validForm: CreateInvoiceForm = {
  invoiceNumber: 'INV123456701',
  invoiceReference: '#123456',
  invoiceDate: '2026-07-19',
  dueDate: '2026-07-26',
  currency: 'GBP',
  description: 'Test invoice',
  customerFirstName: 'Nguyen',
  customerLastName: 'Dung',
  customerEmail: 'nguyendung@101digital.io',
  customerMobile: '+6597594971',
  itemName: 'Honda Motor',
  itemDescription: 'Honda RC150',
  quantity: '1',
  rate: '1000',
};

describe('createInvoiceSchema', () => {
  it('accepts a fully valid form', async () => {
    await expect(createInvoiceSchema.validate(validForm)).resolves.toBeTruthy();
  });

  it.each([
    ['invoiceDate', '19/07/2026', 'valid date'],
    ['customerEmail', 'not-an-email', 'valid email'],
    ['customerMobile', 'abc', 'valid mobile'],
    ['currency', 'POUNDS', '3-letter code'],
    ['quantity', '0', 'positive whole number'],
    ['quantity', '1.5', 'positive whole number'],
    ['rate', '-5', 'positive number'],
  ])('rejects invalid %s = "%s"', async (fieldName, badValue, message) => {
    await expect(
      createInvoiceSchema.validate({ ...validForm, [fieldName]: badValue }),
    ).rejects.toThrow(message);
  });

  it('rejects a due date before the invoice date', async () => {
    await expect(
      createInvoiceSchema.validate({ ...validForm, dueDate: '2026-07-01' }),
    ).rejects.toThrow('cannot be before');
  });
});
