export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  id_token?: string;
  token_type: string;
  expires_in: number;
  scope?: string;
}

export interface Membership {
  membershipId?: string;
  organisationId?: string;
  organisationName?: string;
  roleName?: string;
  token: string;
}

export interface UserProfile {
  userId?: string;
  userName?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  mobileNumber?: string;
  memberships: Membership[];
}

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  orgToken: string;
  user: UserProfile | null;
}

export interface InvoiceCustomer {
  firstName?: string;
  lastName?: string;
  name?: string;
  contact?: {
    email?: string;
    mobileNumber?: string;
  };
  addresses?: Array<{
    premise?: string;
    countryCode?: string;
    postcode?: string;
    county?: string;
    city?: string;
    addressType?: string;
  }>;
}

export interface InvoiceItem {
  itemReference?: string;
  itemName?: string;
  description?: string;
  quantity: number;
  rate: number;
  itemUOM?: string;
  amount?: number;
}

export interface InvoiceStatusFlag {
  key: string;
  value: boolean;
}

export interface Invoice {
  invoiceId?: string;
  invoiceNumber: string;
  invoiceReference?: string;
  description?: string;
  currency?: string;
  invoiceDate?: string;
  dueDate?: string;
  createdAt?: string;
  totalAmount?: number;
  totalPaid?: number;
  balanceAmount?: number;
  status?: InvoiceStatusFlag[] | string;
  customer?: InvoiceCustomer;
  items?: InvoiceItem[];
}

export interface Paging {
  totalRecords?: number;
  pageSize?: number;
  pageNumber?: number;
  totalPages?: number;
}

export interface InvoiceListResponse {
  data: Invoice[];
  paging?: Paging;
}

export interface InvoiceListParams {
  pageNum: number;
  pageSize?: number;
  sortBy?: string;
  ordering?: 'ASCENDING' | 'DESCENDING';
  keyword?: string;
  status?: string;
  fromDate?: string;
  toDate?: string;
}

export interface CreateInvoiceForm {
  invoiceNumber: string;
  invoiceReference: string;
  invoiceDate: string;
  dueDate: string;
  currency: string;
  description: string;
  customerFirstName: string;
  customerLastName: string;
  customerEmail: string;
  customerMobile: string;
  itemName: string;
  itemDescription: string;
  quantity: string;
  rate: string;
}
