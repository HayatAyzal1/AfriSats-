import { Injectable, Inject } from '@nestjs/common';
import { LightningProvider } from './providers/lightning-provider.interface';

@Injectable()
export class LightningService {
  constructor(
    @Inject('LIGHTNING_PROVIDER') private provider: LightningProvider,
  ) {}

  createInvoice(amountSats: number, memo?: string) {
    return this.provider.createInvoice(amountSats, memo);
  }

  verifyPayment(checkingId: string) {
    return this.provider.verifyPayment(checkingId);
  }
}
