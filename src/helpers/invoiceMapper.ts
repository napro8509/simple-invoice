import type { CreateInvoiceForm } from '@app/types';

export const buildCreateInvoicePayload = (form: CreateInvoiceForm) => ({
  invoices: [
    {
      bankAccount: {
        bankId: '',
        sortCode: '09-01-01',
        accountNumber: '12345678',
        accountName: 'John Terry',
      },
      customer: {
        firstName: form.customerFirstName.trim(),
        lastName: form.customerLastName.trim(),
        contact: {
          email: form.customerEmail.trim(),
          mobileNumber: form.customerMobile.trim(),
        },
      },
      invoiceReference: form.invoiceReference.trim(),
      invoiceNumber: form.invoiceNumber.trim(),
      currency: form.currency.trim().toUpperCase(),
      invoiceDate: form.invoiceDate,
      dueDate: form.dueDate,
      description: form.description.trim(),
      items: [
        {
          itemReference: form.invoiceReference.trim(),
          itemName: form.itemName.trim(),
          description: form.itemDescription.trim(),
          quantity: Number(form.quantity),
          rate: Number(form.rate),
        },
      ],
    },
  ],
});
