import { Body, Controller, Delete, Get, Param, Post, Put, Query, UseGuards } from '@nestjs/common';
import { ProductsService } from './products.service';                 // IMPORT "VALEUR"
import type { CreateProductDto, UpdateProductDto } from './products.service'; // IMPORT "TYPE"
import { JwtAuthGuard } from '../auth/jwt.guard';
import { Roles } from '../auth/roles.guard';

@Controller('products')
export class ProductsController {
  constructor(private readonly svc: ProductsService) {}               // <-- DOIT ÊTRE ProductsService

  @Get()
  list(@Query('q') q?: string, @Query('page') page?: string, @Query('pageSize') pageSize?: string, @Query('active') active?: string) {
    return this.svc.list({
      q,
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 12,
      active: typeof active === 'string' ? active === 'true' : undefined,
    });
  }

  @Get(':id') get(@Param('id') id: string) { return this.svc.get(id); }

  @UseGuards(JwtAuthGuard) @UseGuards(Roles('OWNER','MANAGER','STAFF'))
  @Post() create(@Body() dto: CreateProductDto) { return this.svc.create(dto); }

  @UseGuards(JwtAuthGuard) @UseGuards(Roles('OWNER','MANAGER','STAFF'))
  @Put(':id') update(@Param('id') id: string, @Body() dto: UpdateProductDto) { return this.svc.update(id, dto); }

  @UseGuards(JwtAuthGuard) @UseGuards(Roles('OWNER','MANAGER'))
  @Delete(':id') remove(@Param('id') id: string) { return this.svc.remove(id); }
}
