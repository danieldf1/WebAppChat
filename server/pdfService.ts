// Type declaration for pdf-parse
declare module 'pdf-parse' {
  interface PDFData {
    text: string;
    numpages: number;
    info: any;
    metadata: any;
  }
  function pdfParse(data: Buffer): Promise<PDFData>;
  export = pdfParse;
}

import fs from 'fs';
import { pipeline, env } from '@xenova/transformers';

// Configure transformers for server environment
env.allowLocalModels = false;
env.allowRemoteModels = true;

export class PDFService {
  private embeddingModel: any = null;
  private isInitialized = false;

  async initialize() {
    if (this.isInitialized) return;
    
    try {
      console.log('Initializing PDF service with embedding model...');
      this.embeddingModel = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
      this.isInitialized = true;
      console.log('PDF service initialized successfully');
    } catch (error) {
      console.error('Failed to initialize PDF service:', error);
      // Continue without embeddings - will use fallback
    }
  }

  async extractTextFromPDF(filePath: string): Promise<string> {
    try {
      // Check if file exists first
      if (!fs.existsSync(filePath)) {
        throw new Error(`PDF file not found: ${filePath}`);
      }

      console.log(`Attempting to extract text from: ${filePath}`);
      
      // Try dynamic import with error handling
      let pdfParse: any;
      try {
        pdfParse = (await import('pdf-parse')).default;
      } catch (importError) {
        console.log('PDF parsing library not available, using filename as content');
        // Fallback: return filename and indicate it's a PDF
        const filename = filePath.split('/').pop() || 'unknown.pdf';
        return `PDF Document: ${filename}. This document has been uploaded and is available for reference. Content extraction is currently unavailable but the document can be referenced in conversations.`;
      }
      
      const dataBuffer = fs.readFileSync(filePath);
      const pdfData = await pdfParse(dataBuffer);
      
      // Clean and normalize the extracted text
      let cleanText = pdfData.text
        .replace(/\n+/g, ' ')  // Replace multiple newlines with single space
        .replace(/\s+/g, ' ')  // Normalize whitespace
        .trim();
      
      // Remove common PDF artifacts
      cleanText = cleanText
        .replace(/\f/g, ' ')  // Remove form feeds
        .replace(/[\x00-\x1F]/g, ' ')  // Remove control characters
        .replace(/\s+/g, ' ')  // Normalize whitespace again
        .trim();

      if (!cleanText || cleanText.length < 10) {
        // Fallback: return filename and indicate it's a PDF
        const filename = filePath.split('/').pop() || 'unknown.pdf';
        return `PDF Document: ${filename}. This document has been uploaded successfully. Content may require manual review for optimal processing.`;
      }

      console.log(`Successfully extracted ${cleanText.length} characters from PDF`);
      return cleanText;
    } catch (error: any) {
      console.error('Error extracting text from PDF:', error);
      
      // Fallback: return filename and error info
      const filename = filePath.split('/').pop() || 'unknown.pdf';
      return `PDF Document: ${filename}. Document uploaded but text extraction encountered issues: ${error.message || 'Unknown error'}. The document is still available for reference.`;
    }
  }

  async generateEmbedding(text: string): Promise<number[]> {
    if (!this.embeddingModel) {
      await this.initialize();
    }

    try {
      if (!this.embeddingModel) {
        // Fallback to deterministic embedding
        return this.generateDeterministicEmbedding(text);
      }

      // Preprocess text for embedding
      const cleanText = this.preprocessText(text);
      
      // Generate embeddings
      const result = await this.embeddingModel(cleanText, { pooling: 'mean', normalize: true });
      
      // Convert to array and ensure 384 dimensions
      const embedding = Array.from(result.data as number[]);
      
      // Ensure exactly 384 dimensions
      if (embedding.length !== 384) {
        if (embedding.length > 384) {
          return embedding.slice(0, 384);
        } else {
          return [...embedding, ...Array(384 - embedding.length).fill(0)];
        }
      }
      
      return embedding;
    } catch (error) {
      console.error('Error generating embedding:', error);
      return this.generateDeterministicEmbedding(text);
    }
  }

  private preprocessText(text: string): string {
    // Clean and normalize text for better embeddings
    return text
      .replace(/\s+/g, ' ')
      .replace(/[^\w\s\-\.]/g, ' ')
      .toLowerCase()
      .trim()
      .substring(0, 512);  // Limit to 512 characters for performance
  }

  private generateDeterministicEmbedding(text: string): number[] {
    // Generate a deterministic embedding based on text content
    const hash = this.simpleHash(text);
    const embedding = [];
    
    for (let i = 0; i < 384; i++) {
      const seed = hash + i;
      const value = Math.sin(seed) * 0.5;
      embedding.push(value);
    }
    
    return embedding;
  }

  private simpleHash(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash);
  }

  // Split text into chunks for better processing
  splitTextIntoChunks(text: string, maxChunkSize = 1000, overlap = 200): string[] {
    const words = text.split(' ');
    const chunks = [];
    
    for (let i = 0; i < words.length; i += maxChunkSize - overlap) {
      const chunk = words.slice(i, i + maxChunkSize).join(' ');
      if (chunk.trim().length > 0) {
        chunks.push(chunk.trim());
      }
    }
    
    return chunks.length > 0 ? chunks : [text];
  }

  // Enhanced text extraction with cybersecurity focus
  enhanceTextForCybersecurity(text: string): string {
    const cybersecurityKeywords = [
      'vulnerability', 'exploit', 'malware', 'security', 'hacking', 'penetration',
      'firewall', 'encryption', 'authentication', 'authorization', 'attack',
      'threat', 'risk', 'defense', 'protection', 'breach', 'incident',
      'forensics', 'audit', 'compliance', 'monitoring', 'detection'
    ];

    // Mark sections with cybersecurity keywords for better context
    let enhancedText = text;
    
    cybersecurityKeywords.forEach(keyword => {
      const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
      enhancedText = enhancedText.replace(regex, `SECURITY_TERM:${keyword}`);
    });

    return enhancedText;
  }
}

export const pdfService = new PDFService();