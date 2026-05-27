import React from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { inventoryService } from '../../../services/inventory.service';
import { CreateProductInput } from '../types';
import { useNavigate, useLocation } from 'react-router-dom';
import { Trash2, PlusCircle, ArrowLeft, FileText } from 'lucide-react';

const CreateProductPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const prefill = location.state?.prefill;
  const rawText = location.state?.rawText;

  const { register, control, handleSubmit, formState: { isSubmitting } } = useForm<CreateProductInput>({
    defaultValues: {
      name: prefill?.name || '',
      code: prefill?.code || '',
      brand: prefill?.brand || '',
      category: prefill?.category || '',
      variants: [{ 
        size: prefill?.size || '', 
        color: prefill?.color || '',
        mrp: prefill?.mrp || 0,
        sellingPrice: 0, 
        avgPurchasePrice: 0 
      }]
    }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "variants"
  });

  const onSubmit = async (data: CreateProductInput) => {
    try {
      await inventoryService.createProduct(data);
      navigate('/inventory');
    } catch (error: any) {
      alert('Failed to create product');
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <button onClick={() => navigate(-1)} className="flex items-center text-sm text-gray-500 mb-6 hover:text-black">
        <ArrowLeft className="w-4 h-4 mr-1" /> Back
      </button>

      <h1 className="text-2xl font-bold mb-8">Add New Product</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        <div className="bg-white p-6 rounded-xl border shadow-sm grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="col-span-full">
            <label className="block text-sm font-medium mb-1">Product Name *</label>
            <input {...register('name', { required: true })} className="w-full border p-2 rounded-md" placeholder="e.g. Nike Air Max" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Product Code</label>
            <input {...register('code')} className="w-full border p-2 rounded-md" placeholder="e.g. NAM-001" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Brand</label>
            <input {...register('brand')} className="w-full border p-2 rounded-md" placeholder="e.g. Nike" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Category</label>
            <input {...register('category')} className="w-full border p-2 rounded-md" placeholder="e.g. Sneakers" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">Variants (Sizes & Pricing)</h2>
            <button
              type="button"
              onClick={() => append({ size: '', sellingPrice: 0, avgPurchasePrice: 0 })}
              className="text-sm flex items-center gap-1 text-blue-600 hover:text-blue-700"
            >
              <PlusCircle className="w-4 h-4" /> Add Variant
            </button>
          </div>

          <div className="space-y-4">
            {fields.map((field, index) => (
              <div key={field.id} className="flex gap-4 items-end border-b pb-4 last:border-0">
                <div className="flex-1">
                  <label className="block text-xs font-medium mb-1">Size</label>
                  <input {...register(`variants.${index}.size`)} className="w-full border p-2 rounded-md text-sm" placeholder="e.g. 8" />
                </div>
                <div className="flex-1">
                  <label className="block text-xs font-medium mb-1">Color</label>
                  <input {...register(`variants.${index}.color`)} className="w-full border p-2 rounded-md text-sm" placeholder="e.g. Black" />
                </div>
                <div className="flex-1">
                  <label className="block text-xs font-medium mb-1">MRP</label>
                  <input type="number" {...register(`variants.${index}.mrp`, { valueAsNumber: true })} className="w-full border p-2 rounded-md text-sm" placeholder="MRP" />
                </div>
                <div className="flex-1">
                  <label className="block text-xs font-medium mb-1">Purch. Price</label>
                  <input type="number" {...register(`variants.${index}.avgPurchasePrice`, { valueAsNumber: true })} className="w-full border p-2 rounded-md text-sm" />
                </div>
                <div className="flex-1">
                  <label className="block text-xs font-medium mb-1">Sell. Price</label>
                  <input type="number" {...register(`variants.${index}.sellingPrice`, { valueAsNumber: true })} className="w-full border p-2 rounded-md text-sm" />
                </div>
                <button type="button" onClick={() => remove(index)} className="text-red-500 p-2 hover:bg-red-50 rounded-md">
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-4">
          <button type="button" onClick={() => navigate(-1)} className="px-6 py-2 border rounded-md">Cancel</button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2 bg-black text-white rounded-md hover:bg-gray-800 disabled:opacity-50"
          >
            {isSubmitting ? 'Saving...' : 'Create Product'}
          </button>
        </div>
      </form>

      {rawText && (
        <div className="mt-12 p-6 bg-slate-50 border rounded-xl">
          <div className="flex items-center gap-2 mb-4 text-slate-500">
            <FileText className="w-5 h-5" />
            <h3 className="text-sm font-black uppercase tracking-widest">OCR Reference Data</h3>
          </div>
          <p className="text-xs text-slate-400 mb-4 font-medium italic">
            The text below was extracted from your scan. Use it to verify details or copy/paste into the form.
          </p>
          <div className="p-4 bg-white border rounded-lg text-sm font-mono text-slate-600 whitespace-pre-wrap leading-relaxed shadow-sm">
            {rawText}
          </div>
        </div>
      )}
    </div>
  );
};

export default CreateProductPage;
