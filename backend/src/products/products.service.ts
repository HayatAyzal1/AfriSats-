import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ProductStatus } from '@prisma/client';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  async findAll(params: {
    categoryId?: string;
    sellerId?: string;
    search?: string;
    status?: ProductStatus;
    take?: number;
    skip?: number;
  }) {
    const where: any = {};

    if (params.categoryId) where.categoryId = params.categoryId;
    if (params.sellerId) where.sellerId = params.sellerId;
    if (params.status) where.status = params.status;
    if (!params.sellerId) where.status = 'published';
    if (params.search) {
      where.OR = [
        { title: { contains: params.search, mode: 'insensitive' } },
        { description: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const [products, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        take: params.take || 20,
        skip: params.skip || 0,
        orderBy: { createdAt: 'desc' },
        include: {
          seller: { select: { id: true, name: true, country: true } },
          category: { select: { id: true, name: true, slug: true } },
          _count: { select: { orders: true } },
        },
      }),
      this.prisma.product.count({ where }),
    ]);

    return { products, total, take: params.take || 20, skip: params.skip || 0 };
  }

  async findById(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: {
        seller: { select: { id: true, name: true, country: true } },
        category: { select: { id: true, name: true, slug: true } },
        _count: { select: { orders: true } },
      },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  async create(data: {
    title: string;
    description: string;
    priceSats: number;
    assetUrl: string;
    thumbnail?: string;
    categoryId: string;
    sellerId: string;
  }) {
    return this.prisma.product.create({
      data: {
        title: data.title,
        description: data.description,
        priceSats: data.priceSats,
        assetUrl: data.assetUrl,
        thumbnail: data.thumbnail,
        categoryId: data.categoryId,
        sellerId: data.sellerId,
        status: 'published',
      },
      include: {
        seller: { select: { id: true, name: true, country: true } },
        category: { select: { id: true, name: true, slug: true } },
      },
    });
  }

  async update(id: string, userId: string, data: {
    title?: string;
    description?: string;
    priceSats?: number;
    assetUrl?: string;
    thumbnail?: string;
    categoryId?: string;
    status?: ProductStatus;
  }) {
    const product = await this.findById(id);

    if (product.seller.id !== userId) {
      throw new ForbiddenException('You can only edit your own products');
    }

    return this.prisma.product.update({
      where: { id },
      data,
      include: {
        seller: { select: { id: true, name: true, country: true } },
        category: { select: { id: true, name: true, slug: true } },
      },
    });
  }

  async remove(id: string, userId: string) {
    const product = await this.findById(id);

    if (product.seller.id !== userId) {
      throw new ForbiddenException('You can only delete your own products');
    }

    await this.prisma.product.update({
      where: { id },
      data: { status: 'archived' },
    });

    return { message: 'Product archived' };
  }
}
