import { useState, useEffect } from 'react';
import { packageService } from '../../../services/pack.service';
import { PackageTemplate } from '../types';
import { Button } from '../../../shared/ui/button';
import { Plus, Trash, Box, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardContent } from '../../../shared/ui/card';

export default function PacksList() {
  const [templates, setTemplates] = useState<PackageTemplate[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      const data = await packageService.getTemplates();
      setTemplates(data);
    } catch (error) {
      console.error('Failed to fetch packages', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this package template?')) {
      try {
        await packageService.deleteTemplate(id);
        fetchTemplates();
      } catch (error) {
        console.error('Failed to delete package', error);
      }
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Package Templates</h1>
          <p className="text-slate-500 text-sm">Manage assortments and cartons for quick billing and purchasing.</p>
        </div>
        <Button onClick={() => navigate('/packs/new')} className="gap-2">
          <Plus className="w-4 h-4" />
          Create Template
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {templates.map((template) => (
          <Card key={template.id} className="overflow-hidden hover:shadow-md transition-shadow">
            <CardHeader className="bg-slate-50 border-b pb-4">
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Box className="w-5 h-5 text-indigo-500" />
                    {template.name}
                  </CardTitle>
                  <div className="flex gap-2 text-xs">
                    <span className={`px-2 py-0.5 rounded-full font-semibold ${template.packageType === 'PURCHASE' ? 'bg-blue-100 text-blue-700' : 'bg-emerald-100 text-emerald-700'}`}>
                      {template.packageType}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 font-medium">
                      {template.totalPairs} Pairs
                    </span>
                  </div>
                </div>
                <button onClick={() => handleDelete(template.id)} className="text-slate-400 hover:text-red-500 transition-colors">
                  <Trash className="w-4 h-4" />
                </button>
              </div>
            </CardHeader>
            <CardContent className="p-4">
              {template.description && (
                <p className="text-sm text-slate-600 mb-4 flex items-start gap-2">
                  <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                  {template.description}
                </p>
              )}
              
              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Size Matrix Breakdown</p>
                <div className="flex flex-wrap gap-2">
                  {template.breakdowns.map((b) => (
                    <div key={b.size} className="flex flex-col items-center border rounded bg-white">
                      <span className="px-3 py-1 bg-slate-100 text-xs font-bold text-slate-700 border-b w-full text-center">{b.size}</span>
                      <span className="px-3 py-1 text-sm font-semibold text-indigo-600">{b.quantity}</span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      
      {templates.length === 0 && (
        <div className="text-center py-12 bg-white rounded-lg border border-dashed border-slate-300">
          <Box className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-lg font-medium text-slate-900">No Templates Found</h3>
          <p className="text-slate-500 text-sm mt-1">Create your first package template to speed up data entry.</p>
        </div>
      )}
    </div>
  );
}
