import { pipeline, env } from '@xenova/transformers';

// Configure transformers to run in Node.js environment
env.allowLocalModels = false;
env.allowRemoteModels = true;

export class EmbeddingService {
  private model: any = null;
  private isInitialized = false;

  async initialize() {
    if (this.isInitialized) return;
    
    try {
      console.log('Initializing embedding model...');
      this.model = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
      this.isInitialized = true;
      console.log('Embedding model initialized successfully');
    } catch (error) {
      console.error('Failed to initialize embedding model:', error);
      throw error;
    }
  }

  async generateEmbedding(text: string): Promise<number[]> {
    if (!this.model) {
      await this.initialize();
    }

    try {
      // Clean and prepare text
      const cleanText = this.preprocessText(text);
      
      // Generate embeddings
      const result = await this.model!(cleanText, { pooling: 'mean', normalize: true });
      
      // Convert to array and ensure 384 dimensions
      const embedding = Array.from(result.data as number[]);
      
      // Ensure exactly 384 dimensions (pad or truncate if necessary)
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
      // Fallback to deterministic embedding based on text hash
      return this.generateDeterministicEmbedding(text);
    }
  }

  private preprocessText(text: string): string {
    // Clean and normalize text for better embeddings
    return text
      .replace(/\s+/g, ' ')  // Normalize whitespace
      .replace(/[^\w\s\-\.]/g, ' ')  // Remove special characters except basic punctuation
      .toLowerCase()
      .trim()
      .substring(0, 512);  // Limit to 512 characters for performance
  }

  private generateDeterministicEmbedding(text: string): number[] {
    // Generate a deterministic embedding based on text content
    // This is a fallback when the model fails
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
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash);
  }

  cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) {
      throw new Error('Vectors must have the same length');
    }
    
    const dotProduct = a.reduce((sum, val, i) => sum + val * b[i], 0);
    const magnitudeA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
    const magnitudeB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
    
    if (magnitudeA === 0 || magnitudeB === 0) {
      return 0;
    }
    
    return dotProduct / (magnitudeA * magnitudeB);
  }

  // Function to find most similar documents
  findMostSimilar(queryEmbedding: number[], documentEmbeddings: { id: string, embedding: number[], content: string }[], limit = 5): Array<{id: string, content: string, similarity: number}> {
    const similarities = documentEmbeddings.map(doc => ({
      id: doc.id,
      content: doc.content,
      similarity: this.cosineSimilarity(queryEmbedding, doc.embedding)
    }));

    return similarities
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, limit)
      .filter(doc => doc.similarity > 0.1); // Only return reasonably similar documents
  }
}

export const embeddingService = new EmbeddingService();
