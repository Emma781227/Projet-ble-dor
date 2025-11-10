import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

export type CreateProductDto = {
  name: string; priceCents: number; taxRate?: number; sku?: string;
  unit?: string; imageUrl?: string; categoryId?: string; isActive?: boolean;
};
export type UpdateProductDto = Partial<CreateProductDto>;

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  async list(params: { q?: string; page?: number; pageSize?: number; active?: boolean }) {
    const page = Math.max(1, params.page ?? 1);
    const take = Math.min(100, Math.max(1, params.pageSize ?? 12));
    const skip = (page - 1) * take;
    const where: any = {};
    if (typeof params.active === 'boolean') where.isActive = params.active;
    if (params.q?.trim()) {
      where.OR = [
        { name: { contains: params.q, mode: 'insensitive' } },
        { sku: { contains: params.q, mode: 'insensitive' } },
      ];
    }
    const [items, total] = await Promise.all([
      this.prisma.product.findMany({ where, skip, take, orderBy: { name: 'asc' } }),
      this.prisma.product.count({ where }),
    ]);
    return { items, total, page, pageSize: take, pages: Math.ceil(total / take) };
  }

  create(dto: CreateProductDto) {
    return this.prisma.product.create({ data: { taxRate: 0, isActive: true, ...dto } });
  }

  async get(id: string) {
    const p = await this.prisma.product.findUnique({ where: { id } });
    if (!p) throw new NotFoundException('Product not found');
    return p;
  }

  async update(id: string, dto: UpdateProductDto) {
    await this.get(id);
    return this.prisma.product.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.get(id);
    await this.prisma.product.delete({ where: { id } });
    return { ok: true };
  }
}
