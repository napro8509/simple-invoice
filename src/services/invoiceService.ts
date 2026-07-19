import { api, DEFAULT_PAGE_SIZE } from '@app/constants';
import { apiClient } from '@app/helpers/axios';
import { buildCreateInvoicePayload } from '@app/helpers/invoiceMapper';
import type {
  CreateInvoiceForm,
  Invoice,
  InvoiceListParams,
  InvoiceListResponse,
} from '@app/types';

const getInvoices = async (params: InvoiceListParams): Promise<InvoiceListResponse> => {
  const response = await apiClient.get(api.INVOICES, {
    params: {
      pageNum: params.pageNum,
      pageSize: params.pageSize ?? DEFAULT_PAGE_SIZE,
      sortBy: params.sortBy ?? 'CREATED_DATE',
      ordering: params.ordering ?? 'DESCENDING',
      ...(params.keyword ? { keyword: params.keyword } : {}),
      ...(params.status ? { status: params.status } : {}),
      ...(params.fromDate ? { fromDate: params.fromDate } : {}),
      ...(params.toDate ? { toDate: params.toDate } : {}),
    },
  });

  const data: Invoice[] = response.data?.data ?? [];
  return { data, paging: response.data?.paging };
};

const createInvoice = async (form: CreateInvoiceForm) => {
  const response = await apiClient.post(api.INVOICES, buildCreateInvoicePayload(form), {
    headers: { 'Operation-Mode': 'SYNC' },
  });
  return response.data;
};

export default { getInvoices, createInvoice };
