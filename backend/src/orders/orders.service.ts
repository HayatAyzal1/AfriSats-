import { Injectable, NotFoundException, BadRequestException, ForbiddenException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaymentsService } from '../payments/payments.service';
import { LightningService } from '../lightning/lightning.service';

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  constructor(
    private prisma: PrismaService,
    private payments: PaymentsService,
    private lightning: LightningService,
  ) {}

  async create(buyerId: string, productId: string) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      include: { seller: true },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    if (product.status !== 'published') {
      throw new BadRequestException('Product is not available');
    }

    if (product.sellerId === buyerId) {
      throw new BadRequestException('You cannot purchase your own product');
    }

    const existingOrder = await this.prisma.order.findFirst({
      where: { buyerId, productId, status: { in: ['pending', 'paid'] } },
      include: { payment: true },
    });

    if (existingOrder) {
      if (existingOrder.status === 'paid') {
        return {
          order: existingOrder,
          assetUrl: product.assetUrl,
          isExisting: true,
        };
      }

      if (existingOrder.payment && existingOrder.payment.status === 'pending') {
        return {
          order: existingOrder,
          payment: existingOrder.payment,
          isExisting: true,
        };
      }
    }

    const payment = await this.payments.createInvoice(
      product.priceSats,
      `AfriSats: ${product.title}`,
    );

    const order = await this.prisma.order.create({
      data: {
        buyerId,
        productId,
        paymentId: payment.id,
        status: 'pending',
      },
      include: {
        payment: true,
        product: {
          include: {
            seller: { select: { id: true, name: true } },
            category: { select: { id: true, name: true } },
          },
        },
      },
    });

    return { order, payment };
  }

  async findById(orderId: string, userId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: {
        payment: true,
        product: {
          include: {
            seller: { select: { id: true, name: true, country: true } },
            category: { select: { id: true, name: true } },
          },
        },
      },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (order.buyerId !== userId && order.product.seller.id !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return order;
  }

  async getUserOrders(userId: string) {
    const [bought, sold] = await Promise.all([
      this.prisma.order.findMany({
        where: { buyerId: userId },
        orderBy: { createdAt: 'desc' },
        include: {
          product: {
            select: { id: true, title: true, priceSats: true, thumbnail: true },
          },
          payment: {
            select: { status: true, amountSats: true, paidAt: true },
          },
        },
      }),
      this.prisma.order.findMany({
        where: { product: { sellerId: userId } },
        orderBy: { createdAt: 'desc' },
        include: {
          buyer: { select: { id: true, name: true, country: true } },
          product: {
            select: { id: true, title: true, priceSats: true, thumbnail: true },
          },
          payment: {
            select: { status: true, amountSats: true, paidAt: true },
          },
        },
      }),
    ]);

    return { bought, sold };
  }

  async checkPaymentStatus(orderId: string, userId: string) {
    const order = await this.findById(orderId, userId);

    if (!order.payment) {
      throw new BadRequestException('No payment associated with this order');
    }

    if (order.payment.status === 'paid') {
      return {
        status: 'paid',
        order: {
          ...order,
          product: {
            ...order.product,
            assetUrl: order.product.assetUrl,
          },
        },
      };
    }

    const result = await this.payments.verifyPayment(order.payment.id);

    if (result.paid) {
      await this.prisma.order.update({
        where: { id: orderId },
        data: { status: 'paid' },
      });

      const updatedOrder = await this.findById(orderId, userId);

      return {
        status: 'paid',
        order: {
          ...updatedOrder,
          product: {
            ...updatedOrder.product,
            assetUrl: updatedOrder.product.assetUrl,
          },
        },
      };
    }

    if (result.error === 'Invoice expired') {
      await this.prisma.order.update({
        where: { id: orderId },
        data: { status: 'expired' },
      });

      return { status: 'expired' };
    }

    return { status: 'pending' };
  }
}
