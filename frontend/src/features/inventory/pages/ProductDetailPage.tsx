import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { inventoryService } from '../../../services/inventory.service';
import { ArrowLeft, Package, Edit, Trash2, IndianRupee, Tag, Info, Plus, Minus } from 'lucide-react';
import { Button } from '../../../shared/ui/button';
import { Card, CardContent } from '../../../shared/ui/card';
import React from 'react';

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [adjustingId, setAdjustingId] = React.useState<string | null>(null);
  const [adjustQty, setAdjustQty] = React.useState(1);

  const { data: product, isLoading, error } = useQuery({
    queryKey: ['product', id],
    queryFn: () => inventoryService.getProductById(id!),
    enabled: !!id,
  });

  const adjustMutation = useMutation({
    mutationFn: inventoryService.adjustStock,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['product', id] });
      setAdjustingId(null);
      setAdjustQty(1);
    }
  });

  const handleAdjust = async (variantId: string, type: 'IN' | 'OUT') => {
    adjustMutation.mutate({
      variantId,
      quantity: type === 'IN' ? adjustQty : -adjustQty,
      type: 'ADJUSTMENT'
    });
  };

  const handleDelete = async () => {
    if (!id || !window.confirm('Are you sure you want to delete this product? This action cannot be undone.')) return;
    try {
      await inventoryService.deleteProduct(id);
      alert('Product deleted successfully');
      navigate('/inventory');
    } catch (err) {
      alert('Failed to delete product');
    }
  };

  if (isLoading) return <div className="p-8 font-black animate-pulse text-2xl tracking-tighter">Loading product details...</div>;
  if (error || !product) return <div className="p-8 text-red-500 font-bold">Product not found.</div>;

  return (
    <div className="p-8 bg-gray-50/50 min-h-screen">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <button onClick={() => navigate(-1)} className="flex items-center text-sm font-black uppercase tracking-widest text-slate-400 hover:text-black transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Inventory
          </button>
          <div className="flex gap-3">
            <Button 
              variant="outline" 
              className="bg-white border-2"
              onClick={() => navigate(`/inventory/${id}/edit`)}
            >
              <Edit className="w-4 h-4 mr-2" /> EDIT
            </Button>
            <Button 
              variant="danger"
              onClick={handleDelete}
            >
              <Trash2 className="w-4 h-4 mr-2" /> DELETE
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Info */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white p-8 rounded-[32px] border-2 border-slate-100 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <Tag className="w-4 h-4 text-indigo-500" />
                <span className="text-xs font-black uppercase tracking-widest text-indigo-500">{product.category}</span>
              </div>
              <h1 className="text-4xl font-black tracking-tighter text-slate-900 mb-2">{product.name}</h1>
              <p className="text-lg text-slate-500 font-bold mb-6">{product.brand} | {product.code}</p>
              
              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                <div className="flex items-start gap-3">
                  <Info className="w-5 h-5 text-slate-400 mt-1" />
                  <div>
                    <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Description</p>
                    <p className="text-slate-600 font-medium leading-relaxed">{product.description || 'No description provided for this product.'}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Variants Table */}
            <div className="bg-white p-8 rounded-[32px] border-2 border-slate-100 shadow-sm">
              <h2 className="text-xl font-black tracking-tight mb-6 flex items-center gap-3">
                <Package className="w-6 h-6 text-slate-900" />
                Inventory Variants
              </h2>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b-2 border-slate-50">
                      <th className="pb-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Size/Color</th>
                      <th className="pb-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">SKU/Barcode</th>
                      <th className="pb-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Pricing</th>
                      <th className="pb-4 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">Stock</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {product.variants.map((v: any) => (
                      <tr key={v.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-6">
                          <p className="font-black text-slate-900">Size {v.size}</p>
                          <p className="text-xs font-bold text-slate-400 uppercase">{v.color || 'Standard'}</p>
                        </td>
                        <td className="py-6">
                          <p className="text-sm font-bold text-slate-600 font-mono">{v.sku || 'N/A'}</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase mt-1">{v.barcode || 'NO BARCODE'}</p>
                        </td>
                        <td className="py-6">
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-1 text-slate-900 font-black text-sm">
                              <IndianRupee className="w-3 h-3" /> {v.sellingPrice}
                              <span className="text-[10px] bg-emerald-50 text-emerald-600 px-1.5 py-0.5 rounded ml-2">SELL</span>
                            </div>
                            {v.mrp && (
                              <div className="flex items-center gap-1 text-slate-400 font-bold text-xs line-through">
                                <IndianRupee className="w-2 h-2" /> {v.mrp}
                                <span className="text-[8px] uppercase ml-1">MRP</span>
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="py-6 text-right">
                          <div className="flex flex-col items-end gap-2">
                            <span className={`inline-flex px-3 py-1 rounded-full text-xs font-black uppercase ${v.currentStock > 0 ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                              {v.currentStock} IN STOCK
                            </span>
                            <div className="flex items-center gap-1">
                               {adjustingId === v.id ? (
                                 <div className="flex items-center bg-slate-100 rounded-lg p-1 animate-in fade-in zoom-in duration-200">
                                    <input 
                                      type="number" 
                                      value={adjustQty} 
                                      onChange={(e) => setAdjustQty(Math.max(1, parseInt(e.target.value) || 1))}
                                      className="w-12 bg-transparent text-center font-black text-sm outline-none"
                                    />
                                    <button 
                                      onClick={() => handleAdjust(v.id, 'IN')}
                                      disabled={adjustMutation.isPending}
                                      className="p-1 bg-green-500 text-white rounded-md hover:bg-green-600 disabled:opacity-50"
                                    >
                                      <Plus className="w-3 h-3" />
                                    </button>
                                    <button 
                                      onClick={() => handleAdjust(v.id, 'OUT')}
                                      disabled={adjustMutation.isPending}
                                      className="p-1 bg-red-500 text-white rounded-md hover:bg-red-600 ml-1 disabled:opacity-50"
                                    >
                                      <Minus className="w-3 h-3" />
                                    </button>
                                 </div>
                               ) : (
                                 <button 
                                   onClick={() => setAdjustingId(v.id)}
                                   className="text-[10px] font-black text-indigo-600 hover:underline uppercase tracking-widest"
                                 >
                                   Quick Adjust
                                 </button>
                               )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Sidebar Stats */}
          <div className="space-y-8">
             <Card className="bg-black text-white border-none rounded-[32px] overflow-hidden">
                <CardContent className="p-8">
                   <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Total Inventory Value</p>
                   <div className="flex items-center gap-2 text-3xl font-black tracking-tighter">
                      <IndianRupee className="w-6 h-6" />
                      {(product.variants.reduce((acc: number, v: any) => acc + (v.currentStock * v.avgPurchasePrice), 0)).toLocaleString()}
                   </div>
                   <p className="text-[10px] text-gray-500 font-bold mt-4 uppercase">Based on average purchase price</p>
                </CardContent>
             </Card>

             <Card className="bg-white border-2 border-slate-100 rounded-[32px] shadow-sm">
                <CardContent className="p-8">
                   <h3 className="font-black text-slate-900 mb-6 uppercase tracking-widest text-xs">Stock Summary</h3>
                   <div className="space-y-6">
                      <div className="flex justify-between items-end">
                         <span className="text-sm font-bold text-slate-500 uppercase tracking-tighter">Total Pairs</span>
                         <span className="text-2xl font-black text-slate-900 leading-none">
                            {product.variants.reduce((acc: number, v: any) => acc + v.currentStock, 0)}
                         </span>
                      </div>
                      <div className="flex justify-between items-end">
                         <span className="text-sm font-bold text-slate-500 uppercase tracking-tighter">Unique Variants</span>
                         <span className="text-2xl font-black text-slate-900 leading-none">{product.variants.length}</span>
                      </div>
                   </div>
                </CardContent>
             </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
