import { Request, Response } from 'express';
import { OcrService } from './ocr.service.js';

const ocrService = new OcrService();

export const uploadInvoice = async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const result = await ocrService.processInvoice(req.file.path);
    res.status(200).json(result);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'OCR processing failed' });
  }
};

export const uploadLabel = async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const result = await ocrService.processLabel(req.file.path);
    res.status(200).json(result);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Label processing failed' });
  }
};
