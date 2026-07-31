import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ProductsService } from './products.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { OptionalAuthGuard } from '../common/guards/optional-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { IsString, IsInt, Min, IsOptional, MaxLength, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { ProductStatus } from '@prisma/client';

class CreateProductDto {
  @IsString()
  @MaxLength(200)
  title: string;

  @IsString()
  @MaxLength(5000)
  description: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  priceSats: number;

  @IsString()
  assetUrl: string;

  @IsOptional()
  @IsString()
  thumbnail?: string;

  @IsString()
  categoryId: string;
}

class UpdateProductDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  title?: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  description?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  priceSats?: number;

  @IsOptional()
  @IsString()
  assetUrl?: string;

  @IsOptional()
  @IsString()
  thumbnail?: string;

  @IsOptional()
  @IsString()
  categoryId?: string;

  @IsOptional()
  @IsEnum(ProductStatus)
  status?: ProductStatus;
}

class ProductQueryDto extends PaginationDto {
  @IsOptional()
  @IsString()
  categoryId?: string;

  @IsOptional()
  @IsString()
  sellerId?: string;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsEnum(ProductStatus)
  status?: ProductStatus;
}

@Controller('products')
export class ProductsController {
  constructor(private products: ProductsService) {}

  @Get()
  @UseGuards(OptionalAuthGuard)
  findAll(@Query() query: ProductQueryDto) {
    return this.products.findAll({
      categoryId: query.categoryId,
      sellerId: query.sellerId,
      search: query.search,
      status: query.status,
      take: query.take,
      skip: query.skip,
    });
  }

  @Get(':id')
  findById(@Param('id') id: string) {
    return this.products.findById(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@CurrentUser('id') userId: string, @Body() dto: CreateProductDto) {
    return this.products.create({ ...dto, sellerId: userId });
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  update(@Param('id') id: string, @CurrentUser('id') userId: string, @Body() dto: UpdateProductDto) {
    return this.products.update(id, userId, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.products.remove(id, userId);
  }
}
