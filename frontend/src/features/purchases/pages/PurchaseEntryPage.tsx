import { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { purchaseService } from '../../../services/purchase.service';
import { inventoryService } from '../../../services/inventory.service';
import { supplierService } from '../../../services/supplier.service';
import { packageService } from '../../../services/pack.service';
import { CreatePurchaseInput } from '../types';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Trash2, Search, Truck, Box, ArrowLeft } from 'lucide-react';
import { Button } from '../../../shared/ui/button';
import { Card, CardContent } from '../../../shared/ui/card';

export default function PurchaseEntryPage() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  
  const { data: productsData } = useQuery({
    queryKey: ['products'],
    queryFn: () => inventoryService.getProducts(),
  });

  const { data: suppliers } = useQuery({
    queryKey: ['suppliers'],
    queryFn: supplierService.getSuppliers,
  });

  const { data: packages } = useQuery({
    queryKey: ['packages'],
    queryFn: packageService.getTemplates,
  });

  const { register, control, handleSubmit, watch, formState: { isSubmitting } } = useForm<CreatePurchaseInput>({
    defaultValues: {
      items: [],
      purchaseDate: new Date().toISOString().split('T')[0],
    }
  });

  const { fields: itemFields, append: appendItem, remove: removeItem } = useFieldArray({
    control,
    name: "items"
  });

  const watchedItems = watch('items');
  const totalAmount = watchedItems.reduce((acc, item) => acc + (Number(item.quantity) * Number(item.purchasePrice || 0)), 0);

  const onSubmit = async (data: CreatePurchaseInput) => {
    try {
      if (data.items.length === 0) {
        alert('Please add at least one item');
        return;
      }
      await purchaseService.createPurchase({ ...data, totalAmount });
      alert('Purchase recorded successfully');
      navigate('/purchases');
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to record purchase');
    }
  };

  const filteredProducts = productsData?.products?.filter((p: any) => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.code?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleApplyPackage = (templateId: string) => {
    const template = packages?.find(p => p.id === templateId);
    if (!template) return;
    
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
          purchasePrice: Number(variant.avgPurchasePrice) || 0
        });
      }
    });
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b px-6 py-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/purchases')} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <ArrowLeft className="w-5 h-5 text-slate-600" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Truck className="w-5 h-5 text-indigo-500" />
              New Purchase Entry
            </h1>
          </div>
        </div>
        <div className="flex items-center gap-4">
            <div className="text-right">
                <p className="text-xs font-bold text-slate-400 uppercase">Total Amount</p>
                <p className="text-xl font-black text-indigo-600">₹{totalAmount.toLocaleString()}</p>
            </div>
            <Button onClick={handleSubmit(onSubmit)} disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Save Purchase'}
            </Button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Selection Area */}
        <div className="w-1/2 p-6 flex flex-col border-r bg-white overflow-hidden">
          <div className="relative mb-4 shrink-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search products to add..."
              className="w-full pl-10 pr-4 py-3 border-2 border-slate-100 rounded-xl focus:border-indigo-500 transition-colors"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex-1 overflow-auto space-y-6 pr-2">
            {/* Packages */}
            <div>
              <h3 className="font-bold text-sm text-slate-500 uppercase mb-3 flex items-center gap-2">
                <Box className="w-4 h-4" /> Bulk Packages (Cartons)
              </h3>
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
                {packages?.filter(p => p.packageType === 'PURCHASE').map(pkg => (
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
              </div>
            </div>

            {/* Products */}
            <div className="grid grid-cols-2 gap-4">
              {filteredProducts?.map((product: any) => (
                <div key={product.id} className="border rounded-xl p-4 hover:border-indigo-500 transition-all bg-slate-50">
                  <h3 className="font-bold text-sm truncate">{product.name}</h3>
                  <p className="text-[10px] text-slate-500 mb-3 uppercase tracking-wider">{product.brand} | {product.code}</p>
                  
                  <div className="grid grid-cols-3 gap-1">
                    {product.variants.map((variant: any) => (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => appendItem({ variantId: variant.id!, quantity: 1, purchasePrice: Number(variant.avgPurchasePrice) || 0 })}
                        className="text-[10px] bg-white border py-1.5 rounded hover:bg-indigo-600 hover:text-white transition-colors flex flex-col items-center"
                      >
                        <span className="font-bold">S-{variant.size}</span>
                        <span className="opacity-60">₹{variant.avgPurchasePrice || 0}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Form Details Area */}
        <div className="w-1/2 p-6 flex flex-col bg-slate-50 overflow-auto">
          <form className="space-y-6">
            <Card>
              <CardContent className="p-4 grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Supplier</label>
                  <select
                    {...register('supplierId', { required: true })}
                    className="w-full border rounded-lg p-2 bg-white"
                  >
                    <option value="">Select Supplier</option>
                    {suppliers?.suppliers?.map((s: any) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Invoice Number</label>
                  <input
                    type="text"
                    {...register('invoiceNumber')}
                    className="w-full border rounded-lg p-2"
                    placeholder="e.g. INV-2024-001"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Purchase Date</label>
                  <input
                    type="date"
                    {...register('purchaseDate')}
                    className="w-full border rounded-lg p-2"
                  />
                </div>
              </CardContent>
            </Card>

            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Line Items</h3>
              {itemFields.map((field, index) => (
                <div key={field.id} className="flex items-center gap-3 bg-white p-3 rounded-xl shadow-sm border border-slate-100">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold truncate">Variant ID: {field.variantId.split('-')[0]}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Qty</label>
                        <input
                            type="number"
                            {...register(`items.${index}.quantity`, { valueAsNumber: true })}
                            className="w-16 border rounded p-1 text-center font-bold"
                            min="1"
                        />
                    </div>
                    <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Price</label>
                        <input
                            type="number"
                            {...register(`items.${index}.purchasePrice`, { valueAsNumber: true })}
                            className="w-24 border rounded p-1 text-center font-bold"
                            min="0"
                        />
                    </div>
                    <button type="button" onClick={() => removeItem(index)} className="text-red-500 p-2 hover:bg-red-50 rounded-lg mt-4">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
              
              {itemFields.length === 0 && (
                <div className="text-center py-10 border-2 border-dashed rounded-xl bg-white/50">
                  <p className="text-slate-400 text-sm">No items added. Select products from the left.</p>
                </div>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
