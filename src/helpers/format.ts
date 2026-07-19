import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import type { Invoice } from '@app/types';

dayjs.extend(customParseFormat);

export const DATE_FORMAT = 'YYYY-MM-DD';
export const DISPLAY_DATE_FORMAT = 'DD/MM/YYYY';

export const formatDate = (value?: string): string => {
  if (!value) {
    return '—';
  }
  const d = dayjs(value);
  return d.isValid() ? d.format('DD MMM YYYY') : '—';
};

export const formatCurrency = (amount?: number, currency = 'GBP'): string => {
  if (amount === undefined || amount === null || Number.isNaN(amount)) {
    return '—';
  }
  return `${currency} ${amount.toLocaleString('en-GB', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

export const getInvoiceStatus = (invoice: Invoice): string => {
  if (typeof invoice.status === 'string') {
    return invoice.status;
  }
  if (Array.isArray(invoice.status)) {
    const active = invoice.status.find(s => s.value);
    if (active?.key) {
      return active.key;
    }
  }
  return 'Pending';
};

export const getInvoiceTotal = (invoice: Invoice): number | undefined => {
  if (typeof invoice.totalAmount === 'number') {
    return invoice.totalAmount;
  }
  if (invoice.items?.length) {
    return invoice.items.reduce(
      (sum, item) => sum + (item.amount ?? item.quantity * item.rate),
      0,
    );
  }
  return undefined;
};

export const getCustomerName = (invoice: Invoice): string => {
  const customer = invoice.customer;
  if (!customer) {
    return 'Unknown customer';
  }
  if (customer.name) {
    return customer.name;
  }
  const name = [customer.firstName, customer.lastName].filter(Boolean).join(' ');
  return name || 'Unknown customer';
};
