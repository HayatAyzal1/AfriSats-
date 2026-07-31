import { Controller, Post, Get, Param, Body, UseGuards } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { IsString } from 'class-validator';

class CreateOrderDto {
  @IsString()
  productId: string;
}

@Controller('orders')
export class OrdersController {
  constructor(private orders: OrdersService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@CurrentUser('id') userId: string, @Body() dto: CreateOrderDto) {
    return this.orders.create(userId, dto.productId);
  }

  @Get('history')
  @UseGuards(JwtAuthGuard)
  getUserOrders(@CurrentUser('id') userId: string) {
    return this.orders.getUserOrders(userId);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  findById(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.orders.findById(id, userId);
  }

  @Get(':id/payment-status')
  @UseGuards(JwtAuthGuard)
  checkPaymentStatus(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.orders.checkPaymentStatus(id, userId);
  }
}
