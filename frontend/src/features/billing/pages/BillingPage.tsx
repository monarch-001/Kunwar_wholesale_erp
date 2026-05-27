import React, { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { billingService } from '../../../services/billing.service';
import { inventoryService } from '../../../services/inventory.service';
import { packageService } from '../../../services/pack.service';
import { CreateBillInput } from '../types';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Trash2, Plus, Search, CreditCard, User, Box } from 'lucide-react';

const BillingPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  
  const { data: productsData } = useQuery({
    queryKey: ['products'],
    queryFn: () => inventoryService.getProducts(),
  });

  const { data: packages } = useQuery({
    queryKey: ['packages'],
    queryFn: packageService.getTemplates,
  });

  const { register, control, handleSubmit, watch, setValue, formState: { isSubmitting } } = useForm<CreateBillInput>({
    defaultValues: {
      items: [],
      charges: [],
      paymentMode: 'CASH',
    }
  });

  const { fields: itemFields, append: appendItem, remove: removeItem } = useFieldArray({
    control,
    name: "items"
  });

  const { fields: chargeFields, append: appendCharge, remove: removeCharge } = useFieldArray({
    control,
    name: "charges"
  });

  const watchedItems = watch('items');
  const watchedCharges = watch('charges');

  const subtotal = watchedItems.reduce((acc, item) => acc + (item.quantity * item.sellingPrice), 0);
  
  const total = watchedCharges?.reduce((acc, charge) => {
    if (!charge.amount) return acc;
    if (charge.chargeType === 'ADDITION' || charge.chargeType === 'TAX') return acc + Number(charge.amount);
    if (charge.chargeType === 'DEDUCTION' || charge.chargeType === 'DISCOUNT') return acc - Number(charge.amount);
    return acc;
  }, subtotal) || subtotal;

  const onSubmit = async (data: CreateBillInput) => {
    try {
      await billingService.createBill({ ...data, totalAmount: Math.max(0, total) });
      alert('Bill generated successfully');
      navigate('/billing');
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to generate bill');
    }
  };

  const filteredProducts = productsData?.products?.filter((p: any) => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.code?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleApplyPackage = (templateId: string) => {
    const template = packages?.find(p => p.id === templateId);
    if (!template) return;
    
    // For a real implementation, you'd prompt for the product first, 
    // but here we demonstrate the expansion logic
    const productStr = prompt('Enter Product Code/Name to apply this package to:');
    if (!productStr) return;

    const product = productsData?.products?.find((p: any) => p.name.toLowerCase() === productStr.toLowerCase() || p.code === productStr);
    
    if (!product) {
      alert('Product not found');
      return;
    }

    const qtyMultiplierStr = prompt('How many cartons/packages?');
    const multiplier = parseInt(qtyMultiplierStr || '1');
    if (isNaN(multiplier) || multiplier <= 0) return;

    template.breakdowns.forEach(breakdown => {
      const variant = product.variants.find((v: any) => v.size === breakdown.size);
      if (variant) {
        appendItem({
          variantId: variant.id!,
          quantity: breakdown.quantity * multiplier,
          sellingPrice: Number(variant.sellingPrice)
        });
      }
    });
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Selection Area */}
      <div className="w-1/2 p-6 flex flex-col border-r bg-white overflow-hidden">
        <div className="relative mb-4 shrink-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search products by name or code..."
            className="w-full pl-10 pr-4 py-3 border-2 border-gray-100 rounded-xl focus:border-black transition-colors"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="flex-1 overflow-auto space-y-6 pr-2">
          {/* Assortment Packages */}
          <div>
            <h3 className="font-bold text-sm text-slate-500 uppercase mb-3 flex items-center gap-2">
              <Box className="w-4 h-4" /> Assortments / Packages
            </h3>
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
              {packages?.filter(p => p.packageType === 'SALES').map(pkg => (
                <button
                  key={pkg.id}
                  type="button"
                  onClick={() => handleApplyPackage(pkg.id)}
                  className="shrink-0 p-3 border rounded-lg bg-indigo-50 hover:bg-indigo-100 hover:border-indigo-300 transition-colors text-left min-w-[150px]"
                >
                  <p className="font-bold text-indigo-900 text-sm truncate">{pkg.name}</p>
                  <p className="text-xs text-indigo-700">{pkg.totalPairs} Pairs</p>
                </button>
              ))}
              {packages?.length === 0 && <p className="text-xs text-slate-400">No sales packages configured.</p>}
            </div>
          </div>

          {/* Products */}
          <div>
            <h3 className="font-bold text-sm text-slate-500 uppercase mb-3">Individual Products</h3>
            <div className="grid grid-cols-2 gap-4">
              {filteredProducts?.map((product: any) => (
                <div key={product.id} className="border rounded-xl p-4 hover:border-black transition-all bg-gray-50">
                  <h3 className="font-bold text-sm truncate">{product.name}</h3>
                  <p className="text-[10px] text-gray-500 mb-3">{product.brand}</p>
                  
                  <div className="grid grid-cols-2 gap-2">
                    {product.variants.map((variant: any) => (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => appendItem({ variantId: variant.id!, quantity: 1, sellingPrice: Number(variant.sellingPrice) })}
                        disabled={variant.currentStock <= 0}
                        className="text-[10px] bg-white border py-1 rounded hover:bg-black hover:text-white transition-colors disabled:opacity-30 flex flex-col items-center"
                      >
                        <span className="font-bold">Size {variant.size}</span>
                        <span className="opacity-70">₹{variant.sellingPrice}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bill Summary Area */}
      <div className="w-1/2 p-6 flex flex-col bg-gray-50">
        <div className="bg-white rounded-xl shadow-sm border flex-1 flex flex-col overflow-hidden">
          <div className="p-4 border-b bg-gray-50 flex justify-between items-center shrink-0">
            <h2 className="font-bold text-lg">New Sale</h2>
            <div className="flex gap-2">
               <button className="p-2 bg-white border rounded-lg hover:bg-gray-100"><User className="w-4 h-4" /></button>
            </div>
          </div>

          <div className="flex-1 overflow-auto p-4 space-y-6">
            {/* Line Items */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-400 uppercase">Items</h3>
              {itemFields.map((field, index) => (
                <div key={field.id} className="flex items-center gap-4 bg-gray-50 p-2 rounded-lg border border-transparent hover:border-gray-200">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold truncate">Variant: {field.variantId.split('-')[0]}</p>
                    <p className="text-xs text-gray-500">₹{field.sellingPrice} per unit</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      {...register(`items.${index}.quantity`, { valueAsNumber: true })}
                      className="w-16 border rounded p-1 text-center font-bold"
                      min="1"
                    />
                    <button type="button" onClick={() => removeItem(index)} className="text-red-500 p-1 hover:bg-red-50 rounded">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
              {itemFields.length === 0 && (
                <div className="py-8 flex flex-col items-center justify-center text-gray-400 opacity-50 border-2 border-dashed rounded-xl">
                  <Plus className="w-8 h-8 mb-2" />
                  <p className="text-sm">Select products to start billing</p>
                </div>
              )}
            </div>

            {/* Dynamic Charges */}
            <div className="space-y-3 pt-4 border-t border-dashed">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-bold text-slate-400 uppercase">Additional Charges</h3>
                <button type="button" onClick={() => appendCharge({ label: '', amount: 0, chargeType: 'ADDITION' })} className="text-xs font-bold text-indigo-600 flex items-center gap-1 hover:underline">
                  <Plus className="w-3 h-3" /> Add Charge
                </button>
              </div>
              
              {chargeFields.map((_field, index) => (
                <div key={_field.id} className="flex items-center gap-2 bg-slate-50 p-2 rounded-lg border">
                  <input
                    type="text"
                    {...register(`charges.${index}.label` as any)}
                    placeholder="Charge Name"
                    className="flex-1 border rounded p-1.5 text-sm"
                    required
                  />
                  <select
                    {...register(`charges.${index}.chargeType` as any)}
                    className="border rounded p-1.5 text-sm w-28 bg-white"
                  >
                    <option value="ADDITION">Addition (+)</option>
                    <option value="TAX">Tax (+)</option>
                    <option value="DEDUCTION">Deduction (-)</option>
                    <option value="DISCOUNT">Discount (-)</option>
                  </select>
                  <input
                    type="number"
                    {...register(`charges.${index}.amount` as any, { valueAsNumber: true })}
                    placeholder="Amt"
                    className="w-20 border rounded p-1.5 text-sm text-right"
                    min="0"
                  />
                  <button type="button" onClick={() => removeCharge(index)} className="text-red-500 p-1 hover:bg-red-50 rounded">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="p-6 bg-white border-t shrink-0">
            <div className="flex justify-between text-sm mb-4">
              <span className="text-gray-500 font-medium">Subtotal</span>
              <span className="font-bold">₹{subtotal.toFixed(2)}</span>
            </div>
            
            <div className="flex justify-between items-center py-4 border-t border-b mb-4">
              <span className="text-xl font-black">Total Amount</span>
              <span className="text-2xl font-black text-indigo-600">₹{Math.max(0, total).toFixed(2)}</span>
            </div>

            <div className="grid grid-cols-2 gap-4">
               <div className="col-span-full">
                  <label className="text-[10px] uppercase font-bold text-gray-400 mb-2 block">Payment Mode</label>
                  <div className="flex gap-2">
                    {['CASH', 'UPI', 'BANK_TRANSFER'].map(mode => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setValue('paymentMode', mode as any)}
                        className={`flex-1 py-2 text-xs font-bold rounded-lg border transition-all ${watch('paymentMode') === mode ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-gray-600 hover:border-gray-400'}`}
                      >
                        {mode.replace('_', ' ')}
                      </button>
                    ))}
                  </div>
               </div>
              <button
                type="button"
                onClick={() => {
                  localStorage.setItem('billing_draft', JSON.stringify(watch()));
                  alert('Draft saved locally. You can resume this sale later.');
                }}
                className="py-3 px-4 border-2 border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-colors"
              >
                Save Draft
              </button>
              <button
                type="button"
                onClick={handleSubmit(onSubmit as any)}
                disabled={isSubmitting || itemFields.length === 0}
                className="py-3 px-4 bg-black text-white font-bold rounded-xl hover:bg-gray-800 disabled:opacity-50 flex items-center justify-center gap-2 transition-colors"
              >
                <CreditCard className="w-5 h-5" />
                Complete Sale
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BillingPage;
