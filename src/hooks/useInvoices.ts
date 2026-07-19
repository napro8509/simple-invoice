import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { DEFAULT_PAGE_SIZE } from '@app/constants';
import { invoiceService } from '@app/services';
import type { CreateInvoiceForm, InvoiceListResponse } from '@app/types';

export interface InvoiceFilters {
  keyword?: string;
  status?: string;
  ordering: 'ASCENDING' | 'DESCENDING';
  sortBy: string;
}

export const invoiceKeys = {
  all: ['invoices'] as const,
  list: (filters: InvoiceFilters) => ['invoices', 'list', filters] as const,
};

export const useInvoices = (filters: InvoiceFilters) =>
  useInfiniteQuery<InvoiceListResponse>({
    queryKey: invoiceKeys.list(filters),
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      invoiceService.getInvoices({
        pageNum: pageParam as number,
        pageSize: DEFAULT_PAGE_SIZE,
        keyword: filters.keyword,
        status: filters.status,
        ordering: filters.ordering,
        sortBy: filters.sortBy,
      }),
    getNextPageParam: (lastPage, allPages) => {
      const totalRecords = lastPage.paging?.totalRecords;
      const loaded = allPages.reduce((sum, page) => sum + page.data.length, 0);
      if (typeof totalRecords === 'number') {
        return loaded < totalRecords ? allPages.length + 1 : undefined;
      }
      return lastPage.data.length === DEFAULT_PAGE_SIZE ? allPages.length + 1 : undefined;
    },
  });

export const useCreateInvoice = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (form: CreateInvoiceForm) => invoiceService.createInvoice(form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: invoiceKeys.all });
    },
  });
};
