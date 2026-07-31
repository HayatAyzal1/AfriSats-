import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { LightningProvider, CreateInvoiceResponse, VerifyPaymentResponse } from './lightning-provider.interface';

@Injectable()
export class LnbitsProvider implements LightningProvider {
  private readonly logger = new Logger(LnbitsProvider.name);
  private readonly baseUrl: string;
  private readonly invoiceKey: string;
  private readonly adminKey: string;

  constructor(private config: ConfigService) {
    this.baseUrl = this.config.get<string>('LNBITS_URL')!;
    this.invoiceKey = this.config.get<string>('LNBITS_INVOICE_KEY')!;
    this.adminKey = this.config.get<string>('LNBITS_ADMIN_KEY')!;
  }

  private get headers() {
    return {
      'Content-Type': 'application/json',
      'X-Api-Key': this.invoiceKey,
    };
  }

  async createInvoice(amountSats: number, memo?: string): Promise<CreateInvoiceResponse> {
    try {
      const response = await axios.post(
        `${this.baseUrl}/api/v1/payments/invoice`,
        {
          out: false,
          amount: amountSats,
          memo: memo || 'AfriSats purchase',
          unit: 'sat',
        },
        { headers: this.headers },
      );

      return {
        paymentRequest: response.data.payment_request,
        checkingId: response.data.checking_id,
        paymentHash: response.data.payment_hash,
      };
    } catch (error: any) {
      this.logger.error(`LNbits invoice creation failed: ${error.message}`);
      throw new HttpException(
        'Payment service unavailable. Please try again later.',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }
  }

  async verifyPayment(checkingId: string): Promise<VerifyPaymentResponse> {
    try {
      const response = await axios.get(
        `${this.baseUrl}/api/v1/payments/${checkingId}`,
        { headers: this.headers },
      );

      return {
        paid: response.data.paid === true,
        preimage: response.data.preimage,
      };
    } catch (error: any) {
      this.logger.error(`LNbits payment verification failed: ${error.message}`);
      throw new HttpException(
        'Payment verification service unavailable.',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }
  }
}
