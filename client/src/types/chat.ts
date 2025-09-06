export interface ChatMessage {
  id: string;
  chatId: string;
  userId: string;
  content: string;
  isUserMessage: boolean;
  source?: string;
  sourceDetails?: string;
  confidence?: number;
  createdAt?: Date;
}

export interface Chat {
  id: string;
  userId: string;
  title: string;
  createdAt?: Date;
}

export interface WebSearchResult {
  title: string;
  url: string;
  snippet: string;
  favicon?: string;
}
