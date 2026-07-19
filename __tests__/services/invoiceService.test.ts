import { apiClient } from '@app/helpers/axios';
import { invoiceService } from '@app/services';
import type { CreateInvoiceForm } from '@app/types';

describe('invoiceService.getInvoices', () => {
  afterEach(() => jest.restoreAllMocks());

  it('passes pagination/sort params and unwraps the data envelope', async () => {
    const getSpy = jest.spyOn(apiClient, 'get').mockResolvedValue({
      data: {
        data: [{ invoiceNumber: 'INV1' }],
        paging: { totalRecords: 1, pageNumber: 1, pageSize: 10 },
      },
    });

    const result = await invoiceService.getInvoices({ pageNum: 2, keyword: 'INV1' });

    expect(getSpy).toHaveBeenCalledWith(
      '/invoice-service/1.0.0/invoices',
      expect.objectContaining({
        params: expect.objectContaining({
          pageNum: 2,
          pageSize: 10,
          sortBy: 'CREATED_DATE',
          ordering: 'DESCENDING',
          keyword: 'INV1',
        }),
      }),
    );
    expect(result.data).toHaveLength(1);
    expect(result.paging?.totalRecords).toBe(1);
  });

  it('omits empty filter params and tolerates a missing envelope', async () => {
    const getSpy = jest.spyOn(apiClient, 'get').mockResolvedValue({ data: {} });

    const result = await invoiceService.getInvoices({ pageNum: 1 });

    const params = getSpy.mock.calls[0][1]?.params as Record<string, unknown>;
    expect(params).not.toHaveProperty('keyword');
    expect(params).not.toHaveProperty('status');
    expect(result.data).toEqual([]);
  });
});

describe('invoiceService.createInvoice', () => {
  afterEach(() => jest.restoreAllMocks());

  it('POSTs the mapped payload with Operation-Mode SYNC', async () => {
    const postSpy = jest.spyOn(apiClient, 'post').mockResolvedValue({ data: { ok: true } });

    const form: CreateInvoiceForm = {
      invoiceNumber: 'INV1',
      invoiceReference: 'REF1',
      invoiceDate: '2026-07-19',
      dueDate: '2026-07-26',
      currency: 'GBP',
      description: 'desc',
      customerFirstName: 'A',
      customerLastName: 'B',
      customerEmail: 'a@b.com',
      customerMobile: '+6512345678',
      itemName: 'Item',
      itemDescription: 'Item desc',
      quantity: '1',
      rate: '10',
    };

    await invoiceService.createInvoice(form);

    expect(postSpy).toHaveBeenCalledWith(
      '/invoice-service/1.0.0/invoices',
      expect.objectContaining({
        invoices: [expect.objectContaining({ invoiceNumber: 'INV1' })],
      }),
      expect.objectContaining({
        headers: expect.objectContaining({ 'Operation-Mode': 'SYNC' }),
      }),
    );
  });
});
