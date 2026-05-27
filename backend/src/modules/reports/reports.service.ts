import { prisma } from '../../lib/prisma.js';

export class ReportsService {
  async getDashboardStats(organizationId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    // 1. Sales Metrics
    const todaySales = await prisma.bill.aggregate({
      where: {
        organizationId,
        createdAt: { gte: today },
      },
      _sum: { totalAmount: true },
    });

    const monthSales = await prisma.bill.aggregate({
      where: {
        organizationId,
        createdAt: { gte: firstDayOfMonth },
      },
      _sum: { totalAmount: true },
    });

    // 2. Inventory Metrics
    const lowStockVariants = await prisma.productVariant.findMany({
      where: {
        product: { organizationId },
        currentStock: { lte: 10 }, // Threshold of 10
      },
      include: { product: true },
      take: 5,
    });

    // 3. Outstanding & Payables
    const [customers, suppliers, totalPurchases] = await Promise.all([
      prisma.customer.findMany({
        where: { organizationId },
        select: { outstandingBalance: true }
      }),
      prisma.supplier.findMany({
        where: { organizationId },
        select: { outstandingBalance: true }
      }),
      prisma.purchase.aggregate({
        where: { organizationId, deletedAt: null },
        _sum: { totalAmount: true }
      })
    ]);

    const totalOutstanding = customers.reduce((acc, c) => acc + c.outstandingBalance.toNumber(), 0);
    const totalPayable = suppliers.reduce((acc, s) => acc + s.outstandingBalance.toNumber(), 0);

    return {
      sales: {
        today: todaySales._sum.totalAmount?.toNumber() || 0,
        thisMonth: monthSales._sum.totalAmount?.toNumber() || 0,
      },
      inventory: {
        lowStockCount: lowStockVariants.length,
        lowStockItems: lowStockVariants.map(v => ({
          name: v.product.name,
          size: v.size,
          stock: v.currentStock,
        })),
      },
      finance: {
        totalOutstanding,
        totalPayable,
        totalPurchases: totalPurchases._sum.totalAmount?.toNumber() || 0,
      },
    };
  }

  async getSalesReport(organizationId: string, startDate: string, endDate: string) {
    return await prisma.bill.findMany({
      where: {
        organizationId,
        createdAt: {
          gte: new Date(startDate),
          lte: new Date(endDate),
        },
      },
      include: { customer: true },
      orderBy: { createdAt: 'desc' },
    });
  }
}
