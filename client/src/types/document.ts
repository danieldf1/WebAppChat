export interface Document {
  id: string;
  userId: string;
  filename: string;
  category: string;
  extractedText: string;
  filePath: string;
  createdAt?: Date;
}

export interface UploadProgress {
  filename: string;
  progress: number;
  status: 'uploading' | 'processing' | 'complete' | 'error';
}
