export type OrderStatus = 'PENDING' | 'PAID' | 'FAILED';

export interface Product {
  id: string;
  title: string;
  slug: string;
  description: string;
  price: number; // in IDR
  demo_url?: string;
  drive_file_id: string;
  tags?: string[];
  is_active: boolean;
  thumbnail_url?: string;
  category: string;
  created_at?: string;
}

export interface Order {
  id: string;
  mayar_invoice_id: string;
  product_id: string;
  buyer_email: string;
  amount: number;
  status: OrderStatus;
  drive_access_granted: boolean;
  created_at: string;
  product?: Product;
  products?: Product;
}

export interface CheckoutRequest {
  productId: string;
  email: string;
}

export interface CheckoutResponse {
  success: boolean;
  orderId?: string;
  invoiceId?: string;
  paymentUrl?: string;
  error?: string;
}

export interface MayarInvoiceRequest {
  amount: number;
  customerName: string;
  customerEmail: string;
  description: string;
  redirectUrl: string;
  expiredAt?: string;
  metadata?: Record<string, string | number | boolean>;
}

export interface MayarInvoiceResponse {
  statusCode: number;
  messages?: string;
  data: {
    id: string;
    link: string;
    amount: number;
    status: string;
    expiredAt?: string;
  };
}

export interface MayarWebhookPayload {
  event: string;
  status?: string;
  data?: {
    id: string;
    paymentId?: string;
    invoiceId?: string;
    status: string;
    amount: number;
    customerEmail?: string;
    customerName?: string;
    description?: string;
    metadata?: {
      orderId?: string;
      productId?: string;
      buyerEmail?: string;
      [key: string]: any;
    };
  };
  id?: string;
  invoiceId?: string;
  customerEmail?: string;
  amount?: number;
}
