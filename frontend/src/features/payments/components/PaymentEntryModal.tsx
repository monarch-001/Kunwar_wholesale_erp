import { useForm } from 'react-hook-form';
import { paymentService } from '../../../services/payment.service';
import { Button } from '../../../shared/ui/button';
import { X, CreditCard } from 'lucide-react';

interface PaymentEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  entityId: string;
  entityType: 'CUSTOMER' | 'SUPPLIER';
  entityName: string;
  outstandingBalance: number;
  onSuccess: () => void;
}

export function PaymentEntryModal({ isOpen, onClose, entityId, entityType, entityName, outstandingBalance, onSuccess }: PaymentEntryModalProps) {
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm({
    defaultValues: {
      amount: outstandingBalance > 0 ? outstandingBalance : 0,
      paymentMode: 'CASH',
      notes: ''
    }
  });

  if (!isOpen) return null;

  const onSubmit = async (data: any) => {
    try {
      if (entityType === 'CUSTOMER') {
        await paymentService.recordCustomerPayment({
          customerId: entityId,
          amount: Number(data.amount),
          paymentMode: data.paymentMode,
          notes: data.notes
        });
      } else {
        await paymentService.recordSupplierPayment({
          supplierId: entityId,
          amount: Number(data.amount),
          paymentMode: data.paymentMode,
          notes: data.notes
        });
      }
      reset();
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Payment failed', error);
      alert('Failed to record payment');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-indigo-500" />
            Receive Payment
          </h2>
          <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded-full">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 flex justify-between items-center">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase">From</p>
              <p className="font-bold text-slate-900">{entityName}</p>
            </div>
            <div className="text-right">
              <p className="text-xs font-semibold text-slate-500 uppercase">Outstanding Balance</p>
              <p className={`font-black ${outstandingBalance > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                ₹{outstandingBalance.toFixed(2)}
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-700">Amount (₹)</label>
            <input
              type="number"
              step="0.01"
              required
              {...register('amount', { valueAsNumber: true, min: 1 })}
              className="w-full border rounded-lg p-2.5 text-lg font-bold"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-700">Payment Mode</label>
            <select
              {...register('paymentMode')}
              className="w-full border rounded-lg p-2.5 bg-white"
            >
              <option value="CASH">Cash</option>
              <option value="UPI">UPI / Digital</option>
              <option value="BANK_TRANSFER">Bank Transfer</option>
              <option value="CHEQUE">Cheque</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-700">Notes (Optional)</label>
            <textarea
              {...register('notes')}
              placeholder="e.g. Reference number, invoice adjusted..."
              className="w-full border rounded-lg p-2.5 text-sm"
              rows={2}
            />
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting} className="bg-indigo-600 hover:bg-indigo-700 text-white">
              {isSubmitting ? 'Recording...' : 'Record Payment'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
