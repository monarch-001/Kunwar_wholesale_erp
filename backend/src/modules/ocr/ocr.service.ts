import { createWorker } from 'tesseract.js';
import fs from 'fs';
import { GoogleGenerativeAI } from '@google/generative-ai';

export class OcrService {
  private genAI: GoogleGenerativeAI;

  constructor() {
    this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
  }

  async processInvoice(filePath: string) {
    const worker = await createWorker('eng');
    const { data: { text } } = await worker.recognize(filePath);
    await worker.terminate();

    // Clean up temporary file
    fs.unlinkSync(filePath);

    // Basic heuristic parsing logic
    // In a real-world scenario, you would use a more sophisticated LLM-based parser
    // or a specialized OCR service like Google Document AI.
    return this.parseText(text);
  }

  async processLabel(filePath: string) {
    const worker = await createWorker('eng');
    const { data: { text } } = await worker.recognize(filePath);
    await worker.terminate();

    // Clean up temporary file
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    return this.parseLabelText(text);
  }

  private parseText(text: string) {
    const lines = text.split('\n');
    const items: any[] = [];

    // Simple pattern matching for product-like lines (e.g., "Item Name 10pcs 100.00")
    // This is very basic and would need training/fine-tuning for specific invoice formats
    lines.forEach(line => {
      const parts = line.split(/\s+/);
      if (parts.length >= 3) {
        // Look for numbers that might be quantities
        const quantity = parts.find(p => /^\d+$/.test(p));
        const price = parts.find(p => /^\d+(\.\d{2})?$/.test(p));
        
        if (quantity && price) {
          items.push({
            name: line.replace(quantity, '').replace(price, '').trim(),
            quantity: parseInt(quantity),
            price: parseFloat(price)
          });
        }
      }
    });

    return {
      rawText: text,
      extractedItems: items,
      confidence: items.length > 0 ? 0.7 : 0.1
    };
  }

  private async parseLabelText(text: string) {
    console.log('--- OCR Parsing Request Received ---');
    console.log('API Key Present:', !!process.env.GEMINI_API_KEY);
    
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
      console.warn('CRITICAL: GEMINI_API_KEY is missing or is still a placeholder.');
      return this.fallbackParseLabelText(text);
    }

    try {
      console.log('Initializing Gemini 2.5 Flash...');
      const model = this.genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
      
      const prompt = `
        You are an expert product label parser for a footwear ERP system. 
        Given the following raw OCR text from a product label, extract the details into a valid JSON object.
        
        Fields to extract:
        - name: The full name of the product (e.g., "Air Max Alpha 5").
        - code: The article or style code (e.g., "NAM-001", "ART 1234", "22G-13345").
        - brand: The brand name (e.g., "Nike", "Campus").
        - category: The category (e.g., "Sneakers", "Formal Shoes").
        - size: The specific size mentioned on this label (e.g., "7").
        - color: The color mentioned on the label (e.g., "WHT/L.GRY").
        - mrp: The Maximum Retail Price as a number (e.g., 1349.00).

        Rules:
        1. If a field is not found, use an empty string or null for mrp.
        2. Clean up common OCR errors (e.g., "N1ke" -> "Nike").
        3. Be very precise with the 'code' (Article No).
        4. Only return the JSON object, no other text.

        Raw OCR Text:
        """
        ${text}
        """
      `;

      console.log('Sending request to Google AI...');
      const result = await model.generateContent(prompt);
      const response = await result.response;
      let aiText = response.text().trim();
      console.log('Response received from Google AI.');
      
      // Remove markdown code blocks if present
      if (aiText.startsWith('```')) {
        aiText = aiText.replace(/```json|```/g, '').trim();
      }

      const parsedData = JSON.parse(aiText);

      console.log('--- OCR Gemini Parsing Successful ---');
      console.log('Extracted Data:', parsedData);

      return {
        rawText: text,
        parsedFields: parsedData,
        source: 'gemini'
      };
    } catch (error: any) {
      console.error('--- Gemini Connection/Parsing Failed ---');
      console.error('Error Name:', error.name);
      console.error('Error Message:', error.message);
      if (error.status) console.error('HTTP Status:', error.status);
      if (error.statusText) console.error('Status Text:', error.statusText);
      return this.fallbackParseLabelText(text);
    }
  }

  private fallbackParseLabelText(text: string) {
    const lines = text.split('\n');
    let code = '';
    let size = '';
    let brand = '';

    // Regex for Code/Article
    const codeRegex = /(?:ART|CODE|STYLE|MODEL|REF)[:.\s-]*([A-Z0-9-]+)/i;
    
    // Regex for Size
    const sizeRegex = /(?:SIZE|UK|US|EU)[:.\s-]*(\d+(?:\.\d)?)/i;

    lines.forEach(line => {
      const trimmedLine = line.trim();
      
      if (!code) {
        const codeMatch = trimmedLine.match(codeRegex);
        if (codeMatch) code = codeMatch[1];
      }
      
      if (!size) {
        const sizeMatch = trimmedLine.match(sizeRegex);
        if (sizeMatch) size = sizeMatch[1];
      }
    });

    if (!code) {
      const genericCodeRegex = /\b[A-Z]{1,4}[0-9]{2,6}(?:-[A-Z0-9]+)?\b/;
      const genericMatch = text.match(genericCodeRegex);
      if (genericMatch) code = genericMatch[0];
    }

    return {
      rawText: text,
      parsedFields: {
        code,
        size,
        brand,
        name: '',
        color: '',
        mrp: null
      },
      source: 'fallback'
    };
  }
}
