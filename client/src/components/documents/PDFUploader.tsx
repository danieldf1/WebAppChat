import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { UploadProgress } from "@/types/document";

interface PDFUploaderProps {
  userId: string;
  onUploadComplete: () => void;
}

export function PDFUploader({ userId, onUploadComplete }: PDFUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<UploadProgress[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files).filter(
      file => file.type === 'application/pdf'
    );
    
    if (files.length > 0) {
      handleFileUpload(files);
    } else {
      toast({
        title: "Invalid files",
        description: "Please only upload PDF files.",
        variant: "destructive",
      });
    }
  };

  const handleFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      handleFileUpload(files);
    }
  };

  const handleFileUpload = async (files: File[]) => {
    setUploading(true);
    const progress: UploadProgress[] = files.map(file => ({
      filename: file.name,
      progress: 0,
      status: 'uploading'
    }));
    setUploadProgress(progress);

    try {
      const formData = new FormData();
      formData.append('userId', userId);
      formData.append('category', 'General');
      
      files.forEach(file => {
        formData.append('files', file);
      });

      // Simulate upload progress
      for (let i = 0; i <= 100; i += 10) {
        setUploadProgress(prev => 
          prev.map(p => ({ ...p, progress: i }))
        );
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      const response = await fetch('/api/documents/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      setUploadProgress(prev => 
        prev.map(p => ({ ...p, status: 'complete' as const }))
      );

      toast({
        title: "Upload successful",
        description: `${files.length} document(s) uploaded and processed.`,
      });

      onUploadComplete();
    } catch (error) {
      setUploadProgress(prev => 
        prev.map(p => ({ ...p, status: 'error' as const }))
      );
      
      toast({
        title: "Upload failed",
        description: "Failed to upload documents. Please try again.",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
      setTimeout(() => setUploadProgress([]), 2000);
    }
  };

  if (uploading) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-card border border-border rounded-xl p-6 max-w-md w-full mx-4">
          <div className="text-center">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-cloud-upload-alt text-primary text-2xl"></i>
            </div>
            <h3 className="text-lg font-semibold mb-2">Uploading Documents</h3>
            <p className="text-muted-foreground text-sm mb-4">Processing and indexing your PDFs...</p>
            
            <div className="space-y-3 text-left">
              {uploadProgress.map((file, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center space-x-2">
                      <i className="fas fa-file-pdf text-chart-4"></i>
                      <span>{file.filename}</span>
                    </span>
                    {file.status === 'complete' ? (
                      <i className="fas fa-check text-chart-2"></i>
                    ) : file.status === 'error' ? (
                      <i className="fas fa-times text-destructive"></i>
                    ) : (
                      <i className="fas fa-spinner fa-spin text-primary"></i>
                    )}
                  </div>
                  <Progress value={file.progress} className="h-2" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`upload-zone p-4 rounded-lg text-center cursor-pointer transition-all ${
        isDragging ? 'border-primary bg-primary/5' : 'border-border'
      }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={handleFileSelect}
      data-testid="upload-zone"
    >
      <i className="fas fa-cloud-upload-alt text-2xl text-muted-foreground mb-2"></i>
      <p className="text-sm text-muted-foreground">
        Drop PDFs here or click to upload
      </p>
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        accept=".pdf"
        multiple
        onChange={handleFileInputChange}
        data-testid="file-input"
      />
    </div>
  );
}
