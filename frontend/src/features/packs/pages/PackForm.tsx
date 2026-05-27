import { useState } from 'react';
import { packageService } from '../../../services/pack.service';
import { CreatePackageTemplateInput } from '../types';
import { Button } from '../../../shared/ui/button';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '../../../shared/ui/card';
import { Plus, Trash, ArrowLeft } from 'lucide-react';

export default function PackForm() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<CreatePackageTemplateInput>({
    name: '',
    packageType: 'SALES',
    description: '',
    breakdowns: [{ size: '', quantity: 1 }]
  });

  const handleAddSize = () => {
    setFormData({
      ...formData,
      breakdowns: [...formData.breakdowns, { size: '', quantity: 1 }]
    });
  };

  const handleRemoveSize = (index: number) => {
    const newBreakdowns = [...formData.breakdowns];
    newBreakdowns.splice(index, 1);
    setFormData({ ...formData, breakdowns: newBreakdowns });
  };

  const handleSizeChange = (index: number, field: 'size' | 'quantity', value: string | number) => {
    const newBreakdowns = [...formData.breakdowns];
    newBreakdowns[index] = { ...newBreakdowns[index], [field]: value };
    setFormData({ ...formData, breakdowns: newBreakdowns });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Filter out empty sizes
      const cleanedData = {
        ...formData,
        breakdowns: formData.breakdowns.filter(b => b.size.trim() !== '')
      };
      
      if (cleanedData.breakdowns.length === 0) {
        alert('Please add at least one valid size breakdown.');
        return;
      }

      await packageService.createTemplate(cleanedData);
      navigate('/packs');
    } catch (error) {
      console.error('Failed to create template', error);
      alert('Failed to create template');
    }
  };

  const totalPairs = formData.breakdowns.reduce((sum, b) => sum + (Number(b.quantity) || 0), 0);

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4 mb-6">
        <button onClick={() => navigate('/packs')} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
          <ArrowLeft className="w-5 h-5 text-slate-600" />
        </button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Create Package Template</h1>
          <p className="text-slate-500 text-sm">Define a standard assortment (e.g. 12 Pair Carton).</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardContent className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Template Name *</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Standard 6-10 Carton"
                  className="w-full px-3 py-2 border rounded-md"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Package Type</label>
                <select
                  className="w-full px-3 py-2 border rounded-md"
                  value={formData.packageType}
                  onChange={(e) => setFormData({ ...formData, packageType: e.target.value as 'PURCHASE' | 'SALES' })}
                >
                  <option value="SALES">Sales (Carton going out)</option>
                  <option value="PURCHASE">Purchase (Carton coming in)</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Description</label>
              <textarea
                placeholder="Optional description"
                className="w-full px-3 py-2 border rounded-md"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 space-y-6">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="text-lg font-semibold text-slate-800">Size Matrix</h3>
              <div className="px-3 py-1 bg-indigo-50 text-indigo-700 font-bold rounded-full text-sm">
                Total Pairs: {totalPairs}
              </div>
            </div>

            <div className="space-y-3">
              {formData.breakdowns.map((breakdown, index) => (
                <div key={index} className="flex items-center gap-4">
                  <div className="flex-1 space-y-1">
                    {index === 0 && <label className="text-xs font-semibold text-slate-500 uppercase">Size</label>}
                    <input
                      type="text"
                      placeholder="e.g. 6, 7, 8"
                      className="w-full px-3 py-2 border rounded-md uppercase font-mono"
                      value={breakdown.size}
                      onChange={(e) => handleSizeChange(index, 'size', e.target.value)}
                      required
                    />
                  </div>
                  <div className="flex-1 space-y-1">
                    {index === 0 && <label className="text-xs font-semibold text-slate-500 uppercase">Quantity (Pairs)</label>}
                    <input
                      type="number"
                      min="1"
                      className="w-full px-3 py-2 border rounded-md font-mono"
                      value={breakdown.quantity}
                      onChange={(e) => handleSizeChange(index, 'quantity', parseInt(e.target.value))}
                      required
                    />
                  </div>
                  <div className={`flex items-center justify-center ${index === 0 ? 'mt-5' : ''}`}>
                    <button
                      type="button"
                      onClick={() => handleRemoveSize(index)}
                      disabled={formData.breakdowns.length === 1}
                      className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded disabled:opacity-50"
                    >
                      <Trash className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <Button type="button" variant="outline" onClick={handleAddSize} className="w-full border-dashed gap-2">
              <Plus className="w-4 h-4" /> Add Size
            </Button>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => navigate('/packs')}>
            Cancel
          </Button>
          <Button type="submit">
            Save Template
          </Button>
        </div>
      </form>
    </div>
  );
}
