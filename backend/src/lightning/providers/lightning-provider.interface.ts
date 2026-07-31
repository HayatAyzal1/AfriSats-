export interface CreateInvoiceResponse {
  paymentRequest: string;
  checkingId: string;
  paymentHash: string;
}

export interface VerifyPaymentResponse {
  paid: boolean;
  preimage?: string;
}

export interface LightningProvider {
  createInvoice(amountSats: number, memo?: string): Promise<CreateInvoiceResponse>;
  verifyPayment(checkingId: string): Promise<VerifyPaymentResponse>;
}
