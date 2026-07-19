import type { Invoice } from '@app/types';

export type AuthStackParamList = {
  Login: undefined;
};

export type MainStackParamList = {
  InvoiceList: undefined;
  CreateInvoice: undefined;
  InvoiceDetail: { invoice: Invoice };
};
