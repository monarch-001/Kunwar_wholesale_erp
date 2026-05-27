import { prisma } from '../../lib/prisma.js';
import { CreateProductInput } from './inventory.schema.js';
import { buildPagination, buildOrderBy, buildMetadata } from '../../lib/query-builder.js';
import { Prisma } from '@prisma/client';

export class InventoryService {
  async createProduct(organizationId: string, data: CreateProductInput) {
    return await prisma.product.create({
      data: {
        name: data.name,
        code: data.code,
        description: data.description,
        brand: data.brand,
        category: data.category,
        organizationId,
        variants: {
          create: data.variants.map((v) => ({
            size: v.size,
            color: v.color,
            sku: v.sku,
            barcode: v.barcode,
            mrp: v.mrp,
            sellingPrice: v.sellingPrice,
            avgPurchasePrice: v.avgPurchasePrice,
          })),
        },
      },
      include: {
        variants: true,
      },
    });
  }

  async getProducts(organizationId: string, query: any) {
    const { skip, take, page, limit } = buildPagination(query);
    const orderBy = buildOrderBy(query);

    const where: Prisma.ProductWhereInput = {
      organizationId,
    };

    // Global Search
    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { code: { contains: query.search, mode: 'insensitive' } },
        { brand: { contains: query.search, mode: 'insensitive' } },
        { category: { contains: query.search, mode: 'insensitive' } },
        {
          variants: {
            some: {
              OR: [
                { sku: { contains: query.search, mode: 'insensitive' } },
                { barcode: { contains: query.search, mode: 'insensitive' } },
                { color: { contains: query.search, mode: 'insensitive' } },
              ],
            },
          },
        },
      ];
    }

    // Identity Filters
    if (query.brand) where.brand = { in: Array.isArray(query.brand) ? query.brand : [query.brand], mode: 'insensitive' };
    if (query.category) where.category = { in: Array.isArray(query.category) ? query.category : [query.category], mode: 'insensitive' };
    if (query.subcategory) where.subcategory = { in: Array.isArray(query.subcategory) ? query.subcategory : [query.subcategory], mode: 'insensitive' };
    if (query.gender) where.gender = { in: Array.isArray(query.gender) ? query.gender : [query.gender], mode: 'insensitive' };
    if (query.code) where.code = { contains: query.code, mode: 'insensitive' };

    // Variant & Stock Filters
    const variantWhere: Prisma.ProductVariantWhereInput = {};
    let hasVariantFilter = false;

    if (query.size) {
      variantWhere.size = { in: Array.isArray(query.size) ? query.size : [query.size] };
      hasVariantFilter = true;
    }
    if (query.color) {
      variantWhere.color = { in: Array.isArray(query.color) ? query.color : [query.color], mode: 'insensitive' };
      hasVariantFilter = true;
    }
    if (query.minPrice) {
      variantWhere.sellingPrice = { gte: Number(query.minPrice) };
      hasVariantFilter = true;
    }
    if (query.maxPrice) {
      variantWhere.sellingPrice = { ...variantWhere.sellingPrice as any, lte: Number(query.maxPrice) };
      hasVariantFilter = true;
    }

    if (query.stockStatus) {
      switch (query.stockStatus) {
        case 'in-stock':
          variantWhere.currentStock = { gt: 0 };
          break;
        case 'low-stock':
          variantWhere.currentStock = { gt: 0, lte: 10 };
          break;
        case 'out-of-stock':
          variantWhere.currentStock = { equals: 0 };
          break;
      }
      hasVariantFilter = true;
    }

    if (hasVariantFilter) {
      where.variants = {
        some: variantWhere,
      };
    }

    const [total, products] = await Promise.all([
      prisma.product.count({ where }),
      prisma.product.findMany({
        where,
        include: {
          variants: true,
          supplier: {
            select: { id: true, name: true }
          }
        },
        orderBy,
        skip,
        take,
      }),
    ]);

    return {
      products,
      metadata: buildMetadata(total, page, limit),
    };
  }

  async getProductById(organizationId: string, id: string) {
    return await prisma.product.findFirst({
      where: { id, organizationId },
      include: {
        variants: true,
      },
    });
  }

  async updateProduct(organizationId: string, id: string, data: CreateProductInput) {
    return await prisma.$transaction(async (tx) => {
      // 1. Update main product details
      const product = await tx.product.update({
        where: { id, organizationId },
        data: {
          name: data.name,
          code: data.code,
          description: data.description,
          brand: data.brand,
          category: data.category,
        },
      });

      // 2. Handle variants
      // We'll get existing variants to see what to update vs create
      const existingVariants = await tx.productVariant.findMany({
        where: { productId: id },
      });

      const existingIds = existingVariants.map((v) => v.id);
      const incomingIds = data.variants.filter((v: any) => v.id).map((v: any) => v.id);

      // Delete variants not in incoming data
      await tx.productVariant.deleteMany({
        where: {
          productId: id,
          id: { notIn: incomingIds },
        },
      });

      // Update or Create
      for (const variant of data.variants) {
        const v = variant as any;
        if (v.id && existingIds.includes(v.id)) {
          await tx.productVariant.update({
            where: { id: v.id },
            data: {
              size: v.size,
              color: v.color,
              sku: v.sku,
              barcode: v.barcode,
              mrp: v.mrp,
              sellingPrice: v.sellingPrice,
              avgPurchasePrice: v.avgPurchasePrice,
            },
          });
        } else {
          await tx.productVariant.create({
            data: {
              productId: id,
              size: v.size,
              color: v.color,
              sku: v.sku,
              barcode: v.barcode,
              mrp: v.mrp,
              sellingPrice: v.sellingPrice,
              avgPurchasePrice: v.avgPurchasePrice,
            },
          });
        }
      }

      return await tx.product.findUnique({
        where: { id },
        include: { variants: true },
      });
    });
  }

  async deleteProduct(organizationId: string, id: string) {
    return await prisma.product.delete({
      where: { id, organizationId },
    });
  }

  async updateStock(variantId: string, organizationId: string, quantity: number, type: any, referenceId?: string) {
    return await prisma.$transaction(async (tx) => {
      // 1. Create movement
      await tx.inventoryMovement.create({
        data: {
          variantId,
          organizationId,
          quantity,
          type,
          referenceId,
        },
      });

      // 2. Update cached stock in variant
      return await tx.productVariant.update({
        where: { id: variantId },
        data: {
          currentStock: {
            increment: quantity,
          },
        },
      });
    });
  }
}
