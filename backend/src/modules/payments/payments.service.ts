import { prisma } from '../../lib/prisma.js';
import { CreatePaymentInput } from './payments.schema.js';

export class PaymentService {
  async recordTransaction(organizationId: string, data: CreatePaymentInput) {
    return await prisma.paymentTransaction.create({
      data: {
        organizationId,
        type: data.type,
        amount: data.amount,
        mode: data.mode,
        referenceId: data.referenceId,
        customerId: data.customerId,
        supplierId: data.supplierId,
        description: data.description,
        transactionDate: data.transactionDate ? new Date(data.transactionDate) : new Date(),
      },
    });
  }

  async getTransactions(organizationId: string, filters?: { startDate?: string; endDate?: string; type?: any }) {
    return await prisma.paymentTransaction.findMany({
      where: {
        organizationId,
        type: filters?.type,
        transactionDate: {
          gte: filters?.startDate ? new Date(filters.startDate) : undefined,
          lte: filters?.endDate ? new Date(filters.endDate) : undefined,
        },
      },
      include: {
        customer: true,
        supplier: true,
      },
      orderBy: { transactionDate: 'desc' },
    });
  }

  async getDailySummary(organizationId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const transactions = await prisma.paymentTransaction.findMany({
      where: {
        organizationId,
        transactionDate: {
          gte: today,
        },
      },
    });

    const incomeTypes = ['INCOME', 'SALE'];
    const expenseTypes = ['EXPENSE', 'PURCHASE', 'REFUND'];

    const summary = transactions.reduce(
      (acc, curr) => {
        const amt = curr.amount.toNumber();
        if (incomeTypes.includes(curr.type)) {
          acc.totalIn += amt;
        } else if (expenseTypes.includes(curr.type)) {
          acc.totalOut += amt;
        }
        return acc;
      },
      { totalIn: 0, totalOut: 0 }
    );

    return {
      ...summary,
      netCash: summary.totalIn - summary.totalOut,
      count: transactions.length,
    };
  }
}
