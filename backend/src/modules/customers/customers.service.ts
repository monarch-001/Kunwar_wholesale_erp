import { prisma } from '../../lib/prisma.js';
import { CreateCustomerInput } from './customers.schema.js';
import { buildPagination, buildOrderBy, buildMetadata } from '../../lib/query-builder.js';
import { Prisma } from '@prisma/client';

export class CustomerService {
  async createCustomer(organizationId: string, data: CreateCustomerInput) {
    return await prisma.customer.create({
      data: {
        ...data,
        organizationId,
      },
    });
  }

  async getCustomers(organizationId: string, query: any) {
    const { skip, take, page, limit } = buildPagination(query);
    const orderBy = buildOrderBy(query, 'name');

    const where: Prisma.CustomerWhereInput = {
      organizationId,
    };

    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { phone: { contains: query.search, mode: 'insensitive' } },
        { email: { contains: query.search, mode: 'insensitive' } },
        { address: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [total, customers] = await Promise.all([
      prisma.customer.count({ where }),
      prisma.customer.findMany({
        where,
        include: {
          _count: {
            select: { bills: true }
          }
        },
        orderBy,
        skip,
        take,
      }),
    ]);

    // Calculate balance for each customer (Optimization needed for large datasets)
    const customersWithBalance = await Promise.all(customers.map(async (customer) => {
      const billsTotal = await prisma.bill.aggregate({
        where: { customerId: customer.id },
        _sum: { totalAmount: true }
      });

      const paymentsTotal = await prisma.paymentTransaction.aggregate({
        where: { customerId: customer.id, type: 'SALE' },
        _sum: { amount: true }
      });

      const bSum = billsTotal._sum?.totalAmount ? Number(billsTotal._sum.totalAmount) : 0;
      const pSum = paymentsTotal._sum?.amount ? Number(paymentsTotal._sum.amount) : 0;
      const balance = bSum - pSum;

      return {
        ...customer,
        balance,
      };
    }));

    return {
      customers: customersWithBalance,
      metadata: buildMetadata(total, page, limit),
    };
  }

  async getCustomerById(organizationId: string, id: string) {
    const customer = await prisma.customer.findFirst({
      where: { id, organizationId },
      include: {
        bills: {
          orderBy: { createdAt: 'desc' },
          take: 10
        },
        transactions: {
          orderBy: { createdAt: 'desc' },
          take: 10
        }
      }
    });

    if (!customer) return null;

    const billsTotal = await prisma.bill.aggregate({
      where: { customerId: customer.id },
      _sum: { totalAmount: true }
    });

    const paymentsTotal = await prisma.paymentTransaction.aggregate({
      where: { customerId: customer.id, type: 'SALE' },
      _sum: { amount: true }
    });

    const balance = (billsTotal._sum.totalAmount?.toNumber() || 0) - (paymentsTotal._sum.amount?.toNumber() || 0);

    return {
      ...customer,
      balance,
    };
  }
}
