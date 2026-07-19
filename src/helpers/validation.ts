import * as yup from 'yup';
import dayjs from 'dayjs';
import { DATE_FORMAT } from './format';

const dateString = (label: string) =>
  yup
    .string()
    .required(`${label} is required`)
    .test('is-date', `${label} must be a valid date (YYYY-MM-DD)`, value =>
      value ? dayjs(value, DATE_FORMAT, true).isValid() : false,
    );

export const loginSchema = yup.object({
  username: yup.string().trim().required('Username is required'),
  password: yup
    .string()
    .required('Password is required')
    .min(8, 'Password must be at least 8 characters'),
});

export const createInvoiceSchema = yup.object({
  invoiceNumber: yup.string().trim().required('Invoice number is required'),
  invoiceReference: yup.string().trim().required('Reference is required'),
  invoiceDate: dateString('Invoice date'),
  dueDate: dateString('Due date').test(
    'after-invoice-date',
    'Due date cannot be before the invoice date',
    function (value) {
      const { invoiceDate } = this.parent;
      if (!value || !invoiceDate) {
        return true;
      }
      const due = dayjs(value, DATE_FORMAT, true);
      const inv = dayjs(invoiceDate, DATE_FORMAT, true);
      if (!due.isValid() || !inv.isValid()) {
        return true;
      }
      return !due.isBefore(inv);
    },
  ),
  currency: yup
    .string()
    .trim()
    .required('Currency is required')
    .matches(/^[A-Za-z]{3}$/, 'Currency must be a 3-letter code (e.g. GBP)'),
  description: yup.string().trim().required('Description is required'),
  customerFirstName: yup.string().trim().required('First name is required'),
  customerLastName: yup.string().trim().required('Last name is required'),
  customerEmail: yup
    .string()
    .trim()
    .required('Email is required')
    .email('Enter a valid email'),
  customerMobile: yup
    .string()
    .trim()
    .required('Mobile number is required')
    .matches(/^\+?[0-9]{8,15}$/, 'Enter a valid mobile number (e.g. +6597594971)'),
  itemName: yup.string().trim().required('Item name is required'),
  itemDescription: yup.string().trim().required('Item description is required'),
  quantity: yup
    .string()
    .required('Quantity is required')
    .test('positive-int', 'Quantity must be a positive whole number', value => {
      const n = Number(value);
      return Number.isInteger(n) && n > 0;
    }),
  rate: yup
    .string()
    .required('Rate is required')
    .test('positive', 'Rate must be a positive number', value => {
      const n = Number(value);
      return !Number.isNaN(n) && n > 0;
    }),
});
