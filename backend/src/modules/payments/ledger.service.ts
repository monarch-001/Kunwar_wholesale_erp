import { prisma } from '../../lib/prisma.js';
import { LedgerEntryType, Prisma, PaymentStatus } from '@prisma/client';

export class LedgerService {
  async recordEntry(
    tx: Prisma.TransactionClient,
    data: {
      organizationId: string;
      customerId?: string;
      supplierId?: string;
      billId?: string;
      purchaseId?: string;
      paymentId?: string;
      entryType: LedgerEntryType;
      amount: number;
      notes?: string;
    }
  ) {
    let runningBalance = 0;

    if (data.customerId) {
      const customer = await tx.customer.findUnique({ where: { id: data.customerId } });
      if (!customer) throw new Error('Customer not found');
      
      const currentOutstanding = customer.outstandingBalance.toNumber();
      const currentAdvance = customer.advanceBalance.toNumber();

      if (data.entryType === 'BILL_CREATED') {
        const newOutstanding = currentOutstanding + data.amount;
        runningBalance = newOutstanding;
        await tx.customer.update({
          where: { id: data.customerId },
          data: { outstandingBalance: newOutstanding }
        });
      } else if (data.entryType === 'PAYMENT_RECEIVED') {
        let newOutstanding = currentOutstanding - data.amount;
        let newAdvance = currentAdvance;

        if (newOutstanding < 0) {
          newAdvance += Math.abs(newOutstanding);
          newOutstanding = 0;
        }

        runningBalance = newOutstanding;
        await tx.customer.update({
          where: { id: data.customerId },
          data: { 
            outstandingBalance: newOutstanding,
            advanceBalance: newAdvance
          }
        });
      } else if (data.entryType === 'PAYMENT_REFUND') {
        // Refund increases outstanding or decreases advance
        let amountToRefund = data.amount;
        let newAdvance = currentAdvance;
        let newOutstanding = currentOutstanding;

        if (newAdvance >= amountToRefund) {
          newAdvance -= amountToRefund;
        } else {
          const remainingRefund = amountToRefund - newAdvance;
          newAdvance = 0;
          newOutstanding += remainingRefund;
        }

        runningBalance = newOutstanding;
        await tx.customer.update({
          where: { id: data.customerId },
          data: { 
            outstandingBalance: newOutstanding,
            advanceBalance: newAdvance
          }
        });
      } else if (data.entryType === 'ADJUSTMENT') {
        // For adjustments, amount can be positive (increase debt) or negative (decrease debt)
        let newOutstanding = currentOutstanding + data.amount;
        let newAdvance = currentAdvance;

        if (newOutstanding < 0) {
          newAdvance += Math.abs(newOutstanding);
          newOutstanding = 0;
        }

        runningBalance = newOutstanding;
        await tx.customer.update({
          where: { id: data.customerId },
          data: { 
            outstandingBalance: newOutstanding,
            advanceBalance: newAdvance
          }
        });
      }
    } else if (data.supplierId) {
      const supplier = await tx.supplier.findUnique({ where: { id: data.supplierId } });
      if (!supplier) throw new Error('Supplier not found');

      const currentOutstanding = supplier.outstandingBalance.toNumber();
      const currentAdvance = supplier.advanceBalance.toNumber();

      if (data.entryType === 'PURCHASE_CREATED') {
        const newOutstanding = currentOutstanding + data.amount;
        runningBalance = newOutstanding;
        await tx.supplier.update({
          where: { id: data.supplierId },
          data: { outstandingBalance: newOutstanding }
        });
      } else if (data.entryType === 'SUPPLIER_PAYMENT') {
        let newOutstanding = currentOutstanding - data.amount;
        let newAdvance = currentAdvance;

        if (newOutstanding < 0) {
          newAdvance += Math.abs(newOutstanding);
          newOutstanding = 0;
        }

        runningBalance = newOutstanding;
        await tx.supplier.update({
          where: { id: data.supplierId },
          data: { 
            outstandingBalance: newOutstanding,
            advanceBalance: newAdvance
          }
        });
      } else if (data.entryType === 'ADJUSTMENT') {
        let newOutstanding = currentOutstanding + data.amount;
        let newAdvance = currentAdvance;

        if (newOutstanding < 0) {
          newAdvance += Math.abs(newOutstanding);
          newOutstanding = 0;
        }

        runningBalance = newOutstanding;
        await tx.supplier.update({
          where: { id: data.supplierId },
          data: { 
            outstandingBalance: newOutstanding,
            advanceBalance: newAdvance
          }
        });
      }
    }

    return await tx.ledgerEntry.create({
      data: {
        organizationId: data.organizationId,
        customerId: data.customerId,
        supplierId: data.supplierId,
        billId: data.billId,
        purchaseId: data.purchaseId,
        paymentId: data.paymentId,
        entryType: data.entryType,
        amount: data.amount,
        runningBalance: runningBalance,
        notes: data.notes,
      }
    });
  }

  /**
   * Automatically use any available advance balance to settle a new bill/purchase
   */
  async applyAdvanceBalance(
    tx: Prisma.TransactionClient,
    organizationId: string,
    type: 'CUSTOMER' | 'SUPPLIER',
    id: string,
    entityId: string, // billId or purchaseId
    totalAmount: number
  ) {
    if (type === 'CUSTOMER') {
      const customer = await tx.customer.findUnique({ where: { id } });
      if (!customer || customer.advanceBalance.toNumber() <= 0) return 0;

      const advanceToUse = Math.min(customer.advanceBalance.toNumber(), totalAmount);
      
      // Update customer advance and outstanding (outstanding was already updated by BILL_CREATED)
      await tx.customer.update({
        where: { id },
        data: {
          advanceBalance: { decrement: advanceToUse },
          outstandingBalance: { decrement: advanceToUse }
        }
      });

      // Update Bill
      const newPending = totalAmount - advanceToUse;
      await tx.bill.update({
        where: { id: entityId },
        data: {
          paidAmount: { increment: advanceToUse },
          pendingAmount: newPending,
          status: newPending <= 0 ? 'PAID' : 'PARTIAL'
        }
      });

      // Record Ledger Entry for the settlement
      await tx.ledgerEntry.create({
        data: {
          organizationId,
          customerId: id,
          billId: entityId,
          entryType: 'PAYMENT_RECEIVED',
          amount: advanceToUse,
          runningBalance: (await tx.customer.findUnique({ where: { id } }))!.outstandingBalance,
          notes: 'Settled from Advance Balance',
        }
      });

      return advanceToUse;
    } else {
      const supplier = await tx.supplier.findUnique({ where: { id } });
      if (!supplier || supplier.advanceBalance.toNumber() <= 0) return 0;

      const advanceToUse = Math.min(supplier.advanceBalance.toNumber(), totalAmount);

      await tx.supplier.update({
        where: { id },
        data: {
          advanceBalance: { decrement: advanceToUse },
          outstandingBalance: { decrement: advanceToUse }
        }
      });

      // Update Purchase
      const newPending = totalAmount - advanceToUse;
      await tx.purchase.update({
        where: { id: entityId },
        data: {
          paidAmount: { increment: advanceToUse },
          pendingAmount: newPending,
          status: newPending <= 0 ? 'PAID' : 'PARTIAL'
        }
      });

      // Record Ledger Entry
      await tx.ledgerEntry.create({
        data: {
          organizationId,
          supplierId: id,
          purchaseId: entityId,
          entryType: 'SUPPLIER_PAYMENT',
          amount: advanceToUse,
          runningBalance: (await tx.supplier.findUnique({ where: { id } }))!.outstandingBalance,
          notes: 'Settled from Advance Balance',
        }
      });

      return advanceToUse;
    }
  }
}
