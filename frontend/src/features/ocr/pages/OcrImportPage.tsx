import React, { useState } from 'react';
import { ocrService } from '../../../services/ocr.service';
import { Upload, FileText, CheckCircle, AlertCircle, Loader2, ArrowRight } from 'lucide-react';

const OcrImportPage: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setIsProcessing(true);
    try {
      const data = await ocrService.uploadInvoice(file);
      setResult(data);
    } catch (error) {
      alert('OCR Processing failed');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <FileText className="w-6 h-6" />
          OCR Invoice Import
        </h1>
        <p className="text-gray-500 text-sm">Upload a supplier invoice to automatically extract products and quantities.</p>
      </div>

      {!result ? (
        <div className="bg-white border-2 border-dashed rounded-2xl p-20 flex flex-col items-center justify-center text-center">
          <div className="p-4 bg-gray-50 rounded-full mb-4">
            <Upload className="w-8 h-8 text-gray-400" />
          </div>
          <h2 className="font-bold mb-2">Select Invoice Image or PDF</h2>
          <p className="text-sm text-gray-400 mb-6 max-w-xs">Supports JPG, PNG, and PDF formats. High quality scans work best.</p>
          
          <input 
            type="file" 
            id="invoice-upload" 
            className="hidden" 
            onChange={handleFileChange}
            accept="image/*,.pdf"
          />
          
          {file ? (
            <div className="flex flex-col items-center">
              <p className="text-sm font-bold mb-4">{file.name}</p>
              <button
                onClick={handleUpload}
                disabled={isProcessing}
                className="bg-black text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-gray-800 disabled:opacity-50"
              >
                {isProcessing ? (
                  <><Loader2 className="w-5 h-5 animate-spin" /> Processing...</>
                ) : (
                  'Start OCR Extraction'
                )}
              </button>
            </div>
          ) : (
            <label 
              htmlFor="invoice-upload"
              className="bg-black text-white px-8 py-3 rounded-xl font-bold cursor-pointer hover:bg-gray-800 transition-all"
            >
              Choose File
            </label>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="bg-green-50 border border-green-100 p-4 rounded-xl flex items-center gap-3 text-green-700">
            <CheckCircle className="w-5 h-5" />
            <p className="text-sm font-medium">Extraction complete! Please review the results below.</p>
          </div>

          <div className="bg-white border rounded-xl overflow-hidden shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b">
                  <th className="p-4 text-xs font-bold uppercase text-gray-400">Extracted Item</th>
                  <th className="p-4 text-xs font-bold uppercase text-gray-400">Qty</th>
                  <th className="p-4 text-xs font-bold uppercase text-gray-400">Price</th>
                  <th className="p-4 text-xs font-bold uppercase text-gray-400 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {result.extractedItems.map((item: any, i: number) => (
                  <tr key={i}>
                    <td className="p-4 text-sm font-medium">{item.name}</td>
                    <td className="p-4 text-sm">{item.quantity}</td>
                    <td className="p-4 text-sm">₹{item.price.toFixed(2)}</td>
                    <td className="p-4 text-right">
                      <span className="text-[10px] bg-orange-50 text-orange-600 px-2 py-1 rounded border border-orange-100 font-bold">
                        REVIEW REQUIRED
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-between items-center bg-gray-50 p-6 rounded-xl border border-dashed">
            <div className="flex items-center gap-2 text-gray-500">
              <AlertCircle className="w-5 h-5" />
              <p className="text-xs italic">Confidence score: {(result.confidence * 100).toFixed(0)}%. Always verify data before importing.</p>
            </div>
            <div className="flex gap-4">
              <button 
                onClick={() => setResult(null)}
                className="px-6 py-2 border rounded-xl font-bold hover:bg-white"
              >
                Reset
              </button>
              <button 
                className="bg-black text-white px-8 py-2 rounded-xl font-bold flex items-center gap-2 hover:bg-gray-800"
              >
                Proceed to Purchase Form <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OcrImportPage;
