import { prisma } from '../../lib/prisma.js';
import { CreatePurchaseInput } from './purchases.schema.js';
import { LedgerService } from '../payments/ledger.service.js';

export class PurchaseService {
  private ledgerService = new LedgerService();

  async createPurchase(userId: string, organizationId: string, data: CreatePurchaseInput) {
    return await prisma.$transaction(async (tx) => {
      // 1. Create the purchase record
      const purchase = await tx.purchase.create({
        data: {
          supplierId: data.supplierId,
          userId,
          organizationId,
          totalAmount: data.totalAmount,
          pendingAmount: data.totalAmount,
          status: 'UNPAID',
          invoiceNumber: data.invoiceNumber,
          purchaseDate: data.purchaseDate ? new Date(data.purchaseDate) : new Date(),
          items: {
            create: data.items.map((item) => ({
              variantId: item.variantId,
              quantity: item.quantity,
              purchasePrice: item.purchasePrice,
            })),
          },
        },
        include: {
          items: true,
        },
      });

      // 2. Record inventory movements and update cached stock
      for (const item of data.items) {
        await tx.inventoryMovement.create({
          data: {
            variantId: item.variantId,
            organizationId,
            quantity: item.quantity,
            type: 'PURCHASE',
            referenceId: purchase.id,
          },
        });

        await tx.productVariant.update({
          where: { id: item.variantId },
          data: {
            currentStock: {
              increment: item.quantity,
            },
          },
        });
      }

      // 3. Record Ledger Entry
      await this.ledgerService.recordEntry(tx as any, {
        organizationId,
        supplierId: data.supplierId,
        purchaseId: purchase.id,
        entryType: 'PURCHASE_CREATED',
        amount: data.totalAmount,
        notes: `Purchase Invoice: ${data.invoiceNumber || 'N/A'}`,
      });

      // 4. Auto-apply supplier advance if any
      await this.ledgerService.applyAdvanceBalance(
        tx as any,
        organizationId,
        'SUPPLIER',
        data.supplierId,
        purchase.id,
        data.totalAmount
      );

      return purchase;
    });
  }

  async getPurchases(organizationId: string) {
    return await prisma.purchase.findMany({
      where: { organizationId, deletedAt: null },
      include: {
        supplier: true,
        items: {
          include: {
            variant: {
              include: {
                product: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async softDeletePurchase(organizationId: string, id: string, userId: string) {
    return await prisma.purchase.update({
      where: { id, organizationId },
      data: {
        deletedAt: new Date(),
        deletedBy: userId,
      }
    });
  }
}
