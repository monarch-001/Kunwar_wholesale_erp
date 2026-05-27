import { prisma } from '../../lib/prisma.js';
import { CreateBillInput } from './billing.schema.js';
import { buildPagination, buildOrderBy, buildMetadata } from '../../lib/query-builder.js';
import { Prisma } from '@prisma/client';
import { CalculationService } from './calculation.service.js';
import { LedgerService } from '../payments/ledger.service.js';

export class BillingService {
  private calculationService = new CalculationService();
  private ledgerService = new LedgerService();

  async createBill(userId: string, organizationId: string, data: CreateBillInput) {
    return await prisma.$transaction(async (tx) => {
      // 1. Generate Bill Number
      const lastBill = await tx.bill.findFirst({
        where: { organizationId },
        orderBy: { createdAt: 'desc' },
      });
      
      const billNumber = lastBill 
        ? `BILL-${parseInt(lastBill.billNumber.split('-')[1] || '0') + 1}`
        : 'BILL-1001';

      // 2. Calculate Totals
      const { totalAmount } = this.calculationService.calculateBillTotal(data);

      // 3. Create the Bill
      const bill = await tx.bill.create({
        data: {
          billNumber,
          customerId: data.customerId,
          userId,
          organizationId,
          totalAmount,
          pendingAmount: totalAmount, // Initially entirely pending
          paidAmount: 0,
          status: 'UNPAID',
          discount: data.discount,
          tax: data.tax,
          dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
          items: {
            create: data.items.map((item) => ({
              variantId: item.variantId,
              quantity: item.quantity,
              sellingPrice: item.sellingPrice,
            })),
          },
          charges: data.charges ? {
            create: data.charges.map((charge) => ({
              organizationId,
              label: charge.label,
              amount: charge.amount,
              chargeType: charge.chargeType,
            }))
          } : undefined,
        },
        include: {
          items: true,
          charges: true,
        },
      });

      // 4. Update Inventory & Record Movements
      for (const item of data.items) {
        const variant = await tx.productVariant.findUnique({
          where: { id: item.variantId },
        });

        if (!variant || variant.currentStock < item.quantity) {
          throw new Error(`Insufficient stock for variant ${item.variantId}`);
        }

        await tx.inventoryMovement.create({
          data: {
            variantId: item.variantId,
            organizationId,
            quantity: -item.quantity, // Negative for sale
            type: 'SALE',
            referenceId: bill.id,
          },
        });

        await tx.productVariant.update({
          where: { id: item.variantId },
          data: {
            currentStock: {
              decrement: item.quantity,
            },
          },
        });
      }

      // 5. Record Ledger Entry (Atomic update for customer balance)
      if (data.customerId) {
        await this.ledgerService.recordEntry(tx as any, {
          organizationId,
          customerId: data.customerId,
          billId: bill.id,
          entryType: 'BILL_CREATED',
          amount: totalAmount,
          notes: `Invoice ${billNumber}`,
        });

        // 6. Auto-apply advance balance if any
        await this.ledgerService.applyAdvanceBalance(
          tx as any,
          organizationId,
          'CUSTOMER',
          data.customerId,
          bill.id,
          totalAmount
        );
      }

      return bill;
    });
  }

  async getBills(organizationId: string, query: any) {
    const { skip, take, page, limit } = buildPagination(query);
    const orderBy = buildOrderBy(query);

    const where: Prisma.BillWhereInput = {
      organizationId,
      deletedAt: null, // Don't show soft deleted
    };

    if (query.search) {
      where.OR = [
        { billNumber: { contains: query.search, mode: 'insensitive' } },
        {
          customer: {
            OR: [
              { name: { contains: query.search, mode: 'insensitive' } },
              { phone: { contains: query.search, mode: 'insensitive' } },
            ],
          },
        },
      ];
    }

    if (query.startDate || query.endDate) {
      where.createdAt = {};
      if (query.startDate) where.createdAt.gte = new Date(query.startDate);
      if (query.endDate) where.createdAt.lte = new Date(query.endDate);
    }

    if (query.status) {
      where.status = query.status;
    }

    const [total, bills] = await Promise.all([
      prisma.bill.count({ where }),
      prisma.bill.findMany({
        where,
        include: {
          customer: true,
          items: {
            include: {
              variant: {
                include: {
                  product: true,
                },
              },
            },
          },
          charges: true,
          allocations: {
            include: {
              payment: true
            }
          }
        },
        orderBy,
        skip,
        take,
      }),
    ]);

    return {
      bills,
      metadata: buildMetadata(total, page, limit),
    };
  }

  async getBillById(organizationId: string, id: string) {
    return await prisma.bill.findFirst({
      where: { id, organizationId, deletedAt: null },
      include: {
        customer: true,
        items: {
          include: {
            variant: {
              include: {
                product: true,
              },
            },
          },
        },
        charges: true,
        allocations: {
          include: {
            payment: true
          }
        }
      },
    });
  }
  
  async softDeleteBill(organizationId: string, id: string, userId: string) {
    return await prisma.bill.update({
      where: { id, organizationId },
      data: {
        deletedAt: new Date(),
        deletedBy: userId,
      }
    });
  }
}
