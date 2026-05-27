import { CreateBillInput } from './billing.schema.js';

export class CalculationService {
  calculateBillTotal(data: CreateBillInput) {
    let subtotal = 0;

    // Calculate subtotal from items
    for (const item of data.items) {
      subtotal += item.quantity * item.sellingPrice;
    }

    let totalAmount = subtotal;

    // Apply dynamic charges
    if (data.charges && data.charges.length > 0) {
      for (const charge of data.charges) {
        if (charge.chargeType === 'ADDITION' || charge.chargeType === 'TAX') {
          totalAmount += charge.amount;
        } else if (charge.chargeType === 'DEDUCTION' || charge.chargeType === 'DISCOUNT') {
          totalAmount -= charge.amount;
        }
      }
    }

    // Apply legacy discount and tax
    totalAmount -= data.discount || 0;
    totalAmount += data.tax || 0;

    return {
      subtotal,
      totalAmount: Math.max(0, totalAmount), // Prevent negative total
    };
  }
}
