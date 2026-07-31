import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LightningService } from '../lightning/lightning.service';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);

  constructor(
    private prisma: PrismaService,
    private lightning: LightningService,
  ) {}

  async createInvoice(amountSats: number, memo?: string) {
    const invoice = await this.lightning.createInvoice(amountSats, memo);

    const payment = await this.prisma.payment.create({
      data: {
        checkingId: invoice.checkingId,
        paymentRequest: invoice.paymentRequest,
        paymentHash: invoice.paymentHash,
        provider: 'lnbits',
        amountSats,
        expiresAt: new Date(Date.now() + 5 * 60 * 1000),
      },
    });

    return payment;
  }

  async verifyPayment(paymentId: string) {
    const payment = await this.prisma.payment.findUnique({
      where: { id: paymentId },
    });

    if (!payment) {
      return { paid: false, error: 'Payment not found' };
    }

    if (payment.status === 'paid') {
      return { paid: true, payment };
    }

    if (payment.expiresAt && new Date() > payment.expiresAt) {
      await this.prisma.payment.update({
        where: { id: paymentId },
        data: { status: 'expired' },
      });
      return { paid: false, error: 'Invoice expired' };
    }

    try {
      const result = await this.lightning.verifyPayment(payment.checkingId);

      if (result.paid) {
        const updated = await this.prisma.payment.update({
          where: { id: paymentId },
          data: { status: 'paid', paidAt: new Date() },
        });

        return { paid: true, payment: updated, preimage: result.preimage };
      }

      return { paid: false };
    } catch (error) {
      this.logger.error(`Payment verification failed: ${error}`);
      return { paid: false, error: 'Verification service unavailable' };
    }
  }

  async getPaymentByOrderId(orderId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { payment: true },
    });

    if (!order || !order.payment) {
      return null;
    }

    return order.payment;
  }
}
