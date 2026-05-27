import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Search, Package, AlertCircle, ArrowLeft, Loader2, Plus } from 'lucide-react';
import api from '../../../services/api';
import { Button } from '../../../shared/ui/button';
import { Card, CardContent } from '../../../shared/ui/card';

interface ParsedFields {
  name?: string;
  code?: string;
  size?: string;
  brand?: string;
  color?: string;
  category?: string;
  mrp?: number;
}

interface OCRResult {
  rawText: string;
  parsedFields: ParsedFields;
  source: 'gemini' | 'fallback';
}

interface ProductMatch {
  id: string;
  name: string;
  code: string;
  brand: string;
}

export default function LabelScannerPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [ocrResult, setOcrResult] = useState<OCRResult | null>(null);
  const [matches, setMatches] = useState<ProductMatch[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleCapture = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    setError(null);
    setOcrResult(null);
    setMatches([]);

    const formData = new FormData();
    formData.append('label', file);

    try {
      // 1. Upload and OCR
      const response = await api.post<OCRResult>('/ocr/label', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      
      const result = response.data;
      setOcrResult(result);

      // 2. Fuzzy Search if code found
      if (result.parsedFields.code) {
        const searchResponse = await api.get('/inventory/products', {
          params: { search: result.parsedFields.code }
        });
        setMatches(searchResponse.data.products || []);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to process label. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCreateNew = () => {
    if (!ocrResult) return;
    navigate('/inventory/new', { 
      state: { 
        prefill: ocrResult.parsedFields,
        rawText: ocrResult.rawText 
      } 
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-md mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-white rounded-full transition-colors">
            <ArrowLeft className="w-5 h-5 text-slate-600" />
          </button>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Label Scanner</h1>
        </div>

        {/* Action Card */}
        {!ocrResult && !isProcessing && (
          <Card className="border-2 border-dashed border-slate-200 bg-white/50">
            <CardContent className="p-12 flex flex-col items-center text-center space-y-4">
              <div className="p-4 bg-indigo-50 rounded-full text-indigo-600">
                <Camera className="w-12 h-12" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Scan Product Label</h2>
                <p className="text-sm text-slate-500 mt-1">Take a clear photo of the shoe box label or tag.</p>
              </div>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                ref={fileInputRef}
                onChange={handleCapture}
              />
              <Button 
                onClick={() => fileInputRef.current?.click()}
                className="w-full bg-indigo-600 hover:bg-indigo-700 h-12 text-lg"
              >
                Open Camera
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Processing State */}
        {isProcessing && (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <Loader2 className="w-12 h-12 text-indigo-600 animate-spin" />
            <p className="font-bold text-slate-900">Analyzing Label...</p>
            <p className="text-xs text-slate-400 uppercase tracking-widest font-black">Using OCR Engine</p>
          </div>
        )}

        {/* Results Screen */}
        {ocrResult && !isProcessing && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-2xl flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-500 rounded-lg text-white">
                  <Search className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-black text-emerald-600 uppercase">Detection Complete</p>
                  <p className="text-sm font-bold text-emerald-900">
                    {ocrResult.parsedFields.name || ocrResult.parsedFields.code || 'Scan Successful'}
                  </p>
                </div>
              </div>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${ocrResult.source === 'gemini' ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-500'}`}>
                {ocrResult.source === 'gemini' ? 'AI-Powered' : 'Basic Scan'}
              </span>
            </div>

            {/* Extracted Details Grid */}
            <div className="grid grid-cols-2 gap-3">
               {[
                 { label: 'Brand', value: ocrResult.parsedFields.brand },
                 { label: 'Article', value: ocrResult.parsedFields.code },
                 { label: 'Size', value: ocrResult.parsedFields.size },
                 { label: 'Color', value: ocrResult.parsedFields.color },
                 { label: 'Category', value: ocrResult.parsedFields.category },
                 { label: 'MRP', value: ocrResult.parsedFields.mrp ? `₹${ocrResult.parsedFields.mrp}` : null },
               ].map((field, i) => field.value && (
                 <div key={i} className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{field.label}</p>
                    <p className="text-sm font-bold text-slate-900">{field.value}</p>
                 </div>
               ))}
            </div>

            {/* Matches Section */}
            <div className="space-y-3">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Inventory Matches</h3>
              {matches.length > 0 ? (
                <div className="space-y-2">
                  {matches.map((product) => (
                    <button
                      key={product.id}
                      onClick={() => navigate(`/inventory`)} // Navigate to inventory for now, could go to details
                      className="w-full p-4 bg-white border border-slate-100 rounded-2xl flex items-center gap-4 hover:border-indigo-500 hover:shadow-md transition-all text-left group"
                    >
                      <div className="p-2 bg-slate-50 rounded-lg group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                        <Package className="w-6 h-6" />
                      </div>
                      <div className="flex-1">
                        <p className="font-black text-slate-900 leading-tight">{product.name}</p>
                        <p className="text-xs text-slate-500 font-bold uppercase tracking-tighter mt-0.5">
                          {product.brand} | {product.code}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="p-8 bg-slate-100/50 rounded-2xl text-center border-2 border-dashed border-slate-200">
                  <p className="text-sm text-slate-500 font-medium italic">No existing products matched this label.</p>
                </div>
              )}
            </div>

            {/* Creation Section */}
            <div className="space-y-3 pt-4">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Actions</h3>
              <Button 
                onClick={handleCreateNew}
                variant="outline"
                className="w-full h-auto p-4 flex items-center justify-between border-2 border-slate-200 hover:border-indigo-500 hover:bg-indigo-50 group transition-all rounded-2xl"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-slate-100 rounded-lg group-hover:bg-white transition-colors">
                    <Plus className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <p className="font-black text-slate-900">Create New Product</p>
                    <p className="text-xs text-slate-500 font-medium">Auto-fill form with scanned data</p>
                  </div>
                </div>
              </Button>
              
              <Button 
                variant="ghost" 
                onClick={() => setOcrResult(null)}
                className="w-full text-slate-500 font-bold"
              >
                Try Scanning Again
              </Button>
            </div>

            {/* Raw Text Fallback */}
            <details className="mt-8">
              <summary className="text-[10px] font-black text-slate-400 uppercase tracking-widest cursor-pointer hover:text-slate-600 transition-colors">
                View Raw OCR Text
              </summary>
              <div className="mt-2 p-4 bg-slate-100 rounded-xl text-xs font-mono text-slate-600 whitespace-pre-wrap leading-relaxed">
                {ocrResult.rawText}
              </div>
            </details>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-100 p-4 rounded-2xl flex items-center gap-3 text-red-600">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <p className="text-sm font-bold">{error}</p>
          </div>
        )}
      </div>
    </div>
  );
}
