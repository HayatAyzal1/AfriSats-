import { Controller, Post, Get, Param, UseGuards } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('payments')
export class PaymentsController {
  constructor(private payments: PaymentsService) {}

  @Get('verify/:orderId')
  @UseGuards(JwtAuthGuard)
  verifyPayment(@Param('orderId') orderId: string, @CurrentUser('id') userId: string) {
    return this.payments.getPaymentByOrderId(orderId);
  }

  @Get('verify/:orderId/status')
  @UseGuards(JwtAuthGuard)
  verifyPaymentStatus(@Param('orderId') orderId: string, @CurrentUser('id') userId: string) {
    return this.payments.getPaymentByOrderId(orderId);
  }
}
