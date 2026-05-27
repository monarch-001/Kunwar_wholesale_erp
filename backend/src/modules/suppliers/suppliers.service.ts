import { prisma } from '../../lib/prisma.js';
import { CreateSupplierInput } from './suppliers.schema.js';
import { buildPagination, buildOrderBy, buildMetadata } from '../../lib/query-builder.js';
import { Prisma } from '@prisma/client';

export class SupplierService {
  async createSupplier(organizationId: string, data: CreateSupplierInput) {
    return await prisma.supplier.create({
      data: {
        ...data,
        organizationId,
      },
    });
  }

  async getSuppliers(organizationId: string, query: any) {
    const { skip, take, page, limit } = buildPagination(query);
    const orderBy = buildOrderBy(query, 'name');

    const where: Prisma.SupplierWhereInput = {
      organizationId,
    };

    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { phone: { contains: query.search, mode: 'insensitive' } },
        { contactPerson: { contains: query.search, mode: 'insensitive' } },
        { email: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [total, suppliers] = await Promise.all([
      prisma.supplier.count({ where }),
      prisma.supplier.findMany({
        where,
        include: {
          _count: {
            select: { purchases: true }
          }
        },
        orderBy,
        skip,
        take,
      }),
    ]);

    const suppliersWithBalance = await Promise.all(suppliers.map(async (supplier) => {
      const purchasesTotal = await prisma.purchase.aggregate({
        where: { supplierId: supplier.id },
        _sum: { totalAmount: true }
      });

      const paymentsTotal = await prisma.paymentTransaction.aggregate({
        where: { supplierId: supplier.id, type: 'PURCHASE' },
        _sum: { amount: true }
      });

      const purSum = purchasesTotal._sum?.totalAmount ? Number(purchasesTotal._sum.totalAmount) : 0;
      const paySum = paymentsTotal._sum?.amount ? Number(paymentsTotal._sum.amount) : 0;
      const balance = purSum - paySum;

      return {
        ...supplier,
        balance,
      };
    }));

    return {
      suppliers: suppliersWithBalance,
      metadata: buildMetadata(total, page, limit),
    };
  }

  async getSupplierById(organizationId: string, id: string) {
    const supplier = await prisma.supplier.findFirst({
      where: { id, organizationId },
      include: {
        purchases: {
          orderBy: { createdAt: 'desc' },
          take: 10
        },
        transactions: {
          orderBy: { createdAt: 'desc' },
          take: 10
        }
      }
    });

    if (!supplier) return null;

    const purchasesTotal = await prisma.purchase.aggregate({
      where: { supplierId: supplier.id },
      _sum: { totalAmount: true }
    });

    const paymentsTotal = await prisma.paymentTransaction.aggregate({
      where: { supplierId: supplier.id, type: 'PURCHASE' },
      _sum: { amount: true }
    });

    const balance = (purchasesTotal._sum.totalAmount?.toNumber() || 0) - (paymentsTotal._sum.amount?.toNumber() || 0);

    return {
      ...supplier,
      balance,
    };
  }
}
