import { prisma } from '../../lib/prisma.js';
import { LedgerService } from './ledger.service.js';
import { PaymentMode, SettlementMethod } from '@prisma/client';

export class PaymentSettlementService {
  private ledgerService = new LedgerService();

  async processCustomerPayment(data: {
    organizationId: string;
    customerId: string;
    amount: number;
    paymentMode: PaymentMode;
    notes?: string;
    createdBy: string;
  }) {
    return await prisma.$transaction(async (tx) => {
      // Create Payment Record
      const payment = await tx.payment.create({
        data: {
          organizationId: data.organizationId,
          customerId: data.customerId,
          amount: data.amount,
          paymentMode: data.paymentMode,
          notes: data.notes,
          settlementMethod: SettlementMethod.FIFO,
          createdBy: data.createdBy,
        }
      });

      // Find unpaid or partially paid bills for this customer
      const openBills = await tx.bill.findMany({
        where: {
          customerId: data.customerId,
          organizationId: data.organizationId,
          status: { in: ['UNPAID', 'PARTIAL'] },
          deletedAt: null
        },
        orderBy: { billDate: 'asc' } // FIFO
      });

      let remainingPayment = data.amount;

      for (const bill of openBills) {
        if (remainingPayment <= 0) break;

        const pending = bill.pendingAmount.toNumber();
        const allocationAmount = Math.min(pending, remainingPayment);

        // Create Allocation
        await tx.paymentAllocation.create({
          data: {
            organizationId: data.organizationId,
            paymentId: payment.id,
            billId: bill.id,
            allocatedAmount: allocationAmount
          }
        });

        // Update Bill Status
        const newPaid = bill.paidAmount.toNumber() + allocationAmount;
        const newPending = pending - allocationAmount;
        const newStatus = newPending <= 0 ? 'PAID' : 'PARTIAL';

        await tx.bill.update({
          where: { id: bill.id },
          data: {
            paidAmount: newPaid,
            pendingAmount: newPending,
            status: newStatus
          }
        });

        remainingPayment -= allocationAmount;
      }

      // Record Ledger Entry
      await this.ledgerService.recordEntry(tx, {
        organizationId: data.organizationId,
        customerId: data.customerId,
        paymentId: payment.id,
        entryType: 'PAYMENT_RECEIVED',
        amount: data.amount,
        notes: data.notes,
      });

      return payment;
    });
  }

  async processSupplierPayment(data: {
    organizationId: string;
    supplierId: string;
    amount: number;
    paymentMode: PaymentMode;
    notes?: string;
    createdBy: string;
  }) {
    return await prisma.$transaction(async (tx) => {
      // Create Payment Record
      const payment = await tx.payment.create({
        data: {
          organizationId: data.organizationId,
          supplierId: data.supplierId,
          amount: data.amount,
          paymentMode: data.paymentMode,
          notes: data.notes,
          settlementMethod: SettlementMethod.FIFO,
          createdBy: data.createdBy,
        }
      });

      // Find unpaid or partially paid purchases for this supplier
      const openPurchases = await tx.purchase.findMany({
        where: {
          supplierId: data.supplierId,
          organizationId: data.organizationId,
          status: { in: ['UNPAID', 'PARTIAL'] },
          deletedAt: null
        },
        orderBy: { purchaseDate: 'asc' } // FIFO
      });

      let remainingPayment = data.amount;

      for (const purchase of openPurchases) {
        if (remainingPayment <= 0) break;

        const pending = purchase.pendingAmount.toNumber();
        const allocationAmount = Math.min(pending, remainingPayment);

        // Create Allocation
        await tx.paymentAllocation.create({
          data: {
            organizationId: data.organizationId,
            paymentId: payment.id,
            purchaseId: purchase.id,
            allocatedAmount: allocationAmount
          }
        });

        // Update Purchase Status
        const newPaid = purchase.paidAmount.toNumber() + allocationAmount;
        const newPending = pending - allocationAmount;
        const newStatus = newPending <= 0 ? 'PAID' : 'PARTIAL';

        await tx.purchase.update({
          where: { id: purchase.id },
          data: {
            paidAmount: newPaid,
            pendingAmount: newPending,
            status: newStatus
          }
        });

        remainingPayment -= allocationAmount;
      }

      // Record Ledger Entry
      await this.ledgerService.recordEntry(tx, {
        organizationId: data.organizationId,
        supplierId: data.supplierId,
        paymentId: payment.id,
        entryType: 'SUPPLIER_PAYMENT',
        amount: data.amount,
        notes: data.notes,
      });

      return payment;
    });
  }
}
