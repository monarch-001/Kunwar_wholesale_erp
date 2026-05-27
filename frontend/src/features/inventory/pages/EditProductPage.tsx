import React, { useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { inventoryService } from '../../../services/inventory.service';
import { CreateProductInput } from '../types';
import { useNavigate, useParams } from 'react-router-dom';
import { Trash2, PlusCircle, ArrowLeft, Loader2 } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';

const EditProductPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', id],
    queryFn: () => inventoryService.getProductById(id!),
    enabled: !!id,
  });

  const { register, control, handleSubmit, reset, formState: { isSubmitting } } = useForm<CreateProductInput>();

  const { fields, append, remove } = useFieldArray({
    control,
    name: "variants"
  });

  useEffect(() => {
    if (product) {
      reset({
        name: product.name,
        code: product.code,
        brand: product.brand,
        category: product.category,
        description: product.description,
        variants: product.variants.map(v => ({
          id: v.id,
          size: v.size,
          color: v.color || '',
          sku: v.sku || '',
          barcode: v.barcode || '',
          mrp: Number(v.mrp) || 0,
          sellingPrice: Number(v.sellingPrice),
          avgPurchasePrice: Number(v.avgPurchasePrice)
        }))
      });
    }
  }, [product, reset]);

  const onSubmit = async (data: CreateProductInput) => {
    try {
      await inventoryService.updateProduct(id!, data);
      alert('Product updated successfully');
      navigate(`/inventory/${id}`);
    } catch (error) {
      alert('Failed to update product');
    }
  };

  if (isLoading) return <div className="p-8 flex justify-center"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-full">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-3xl font-black tracking-tight text-slate-900">Edit Product</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 bg-white p-8 rounded-[32px] border-2 border-slate-100 shadow-sm">
        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-widest text-slate-400">Product Name</label>
            <input
              {...register('name', { required: true })}
              className="w-full border-2 border-slate-100 p-3 rounded-2xl focus:border-black outline-none transition-all font-bold"
              placeholder="e.g. Air Max Alpha 5"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-widest text-slate-400">Article / Code</label>
            <input
              {...register('code')}
              className="w-full border-2 border-slate-100 p-3 rounded-2xl focus:border-black outline-none transition-all font-bold"
              placeholder="e.g. ART-1234"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-widest text-slate-400">Brand</label>
            <input
              {...register('brand')}
              className="w-full border-2 border-slate-100 p-3 rounded-2xl focus:border-black outline-none transition-all font-bold"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-widest text-slate-400">Category</label>
            <input
              {...register('category')}
              className="w-full border-2 border-slate-100 p-3 rounded-2xl focus:border-black outline-none transition-all font-bold"
            />
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-black">Variants (Sizes & Prices)</h2>
            <button
              type="button"
              onClick={() => append({ size: '', sellingPrice: 0, avgPurchasePrice: 0, mrp: 0 })}
              className="text-indigo-600 font-bold flex items-center gap-1 hover:underline"
            >
              <PlusCircle className="w-4 h-4" /> Add Size
            </button>
          </div>

          <div className="space-y-4">
            {fields.map((field, index) => (
              <div key={field.id} className="p-6 bg-slate-50 rounded-2xl border border-slate-100 relative group">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase">Size</label>
                    <input {...register(`variants.${index}.size`)} className="w-full p-2 border rounded-xl font-bold" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase">MRP</label>
                    <input type="number" {...register(`variants.${index}.mrp`, { valueAsNumber: true })} className="w-full p-2 border rounded-xl font-bold" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase">Selling Price</label>
                    <input type="number" {...register(`variants.${index}.sellingPrice`, { valueAsNumber: true })} className="w-full p-2 border rounded-xl font-bold" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase">Purchase Price</label>
                    <input type="number" {...register(`variants.${index}.avgPurchasePrice`, { valueAsNumber: true })} className="w-full p-2 border rounded-xl font-bold" />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => remove(index)}
                  className="absolute -top-2 -right-2 bg-white border shadow-sm p-1.5 rounded-full text-red-500 hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-4 pt-8">
          <button type="button" onClick={() => navigate(-1)} className="px-8 py-3 border-2 border-slate-100 rounded-2xl font-black hover:bg-slate-50">Cancel</button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-10 py-3 bg-black text-white rounded-2xl font-black hover:bg-gray-800 disabled:opacity-50 active:scale-95 transition-all"
          >
            {isSubmitting ? 'Saving Changes...' : 'Update Product'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditProductPage;
