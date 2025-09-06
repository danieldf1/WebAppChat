import { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { PDFUploader } from "./PDFUploader";
import { Document } from "@/types/document";
import { Chat } from "@/types/chat";
import { authService } from "@/lib/supabase";

interface DocumentSidebarProps {
  onNewChat: () => void;
  onChatSelect: (chatId: string) => void;
  currentChatId?: string;
}

export function DocumentSidebar({ onNewChat, onChatSelect, currentChatId }: DocumentSidebarProps) {
  const [user] = useState(() => authService.getCurrentUser());
  const queryClient = useQueryClient();

  const { data: documents = [], isLoading: documentsLoading } = useQuery({
    queryKey: ['/api/documents', user?.id],
    enabled: !!user?.id,
  });

  const { data: chats = [], isLoading: chatsLoading } = useQuery({
    queryKey: ['/api/chats', user?.id],
    enabled: !!user?.id,
  });

  const handleUploadComplete = () => {
    queryClient.invalidateQueries({ queryKey: ['/api/documents', user?.id] });
  };

  const handleLogout = () => {
    authService.logout();
    window.location.reload();
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      'Research': 'bg-chart-4',
      'Development': 'bg-chart-2',
      'Business': 'bg-chart-3',
      'General': 'bg-chart-1'
    };
    return colors[category as keyof typeof colors] || 'bg-chart-1';
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    
    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours} hours ago`;
    return `${Math.floor(hours / 24)} days ago`;
  };

  return (
    <div className="w-80 bg-card border-r border-border flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-border">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <i className="fas fa-brain text-primary-foreground text-sm"></i>
            </div>
            <h1 className="text-xl font-semibold">AI DocChat</h1>
          </div>
          
          {/* User Profile */}
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
              <i className="fas fa-user text-primary text-sm"></i>
            </div>
            <button 
              onClick={handleLogout}
              className="text-muted-foreground hover:text-foreground"
              title="Logout"
              data-testid="button-logout"
            >
              <i className="fas fa-sign-out-alt text-sm"></i>
            </button>
          </div>
        </div>
        
        {/* New Chat Button */}
        <Button 
          onClick={onNewChat}
          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
          data-testid="button-new-chat"
        >
          <i className="fas fa-plus mr-2"></i>
          New Chat
        </Button>
      </div>
      
      {/* Documents Section */}
      <div className="flex-1 overflow-hidden flex flex-col">
        <div className="p-4 border-b border-border">
          <h2 className="text-sm font-medium text-muted-foreground mb-3">Documents</h2>
          
          {user && <PDFUploader userId={user.id} onUploadComplete={handleUploadComplete} />}
        </div>
        
        {/* Document List */}
        <div className="flex-1 overflow-y-auto scroll-area p-4">
          {documentsLoading ? (
            <div className="text-center text-muted-foreground">
              <i className="fas fa-spinner fa-spin"></i>
              <p className="text-sm mt-2">Loading documents...</p>
            </div>
          ) : documents.length === 0 ? (
            <div className="text-center text-muted-foreground">
              <i className="fas fa-file-pdf text-2xl mb-2"></i>
              <p className="text-sm">No documents uploaded yet</p>
            </div>
          ) : (
            <div className="space-y-2">
              {documents.map((document: Document) => (
                <div 
                  key={document.id}
                  className="sidebar-item p-3 rounded-lg cursor-pointer transition-colors hover:bg-accent"
                  data-testid={`document-${document.id}`}
                >
                  <div className="flex items-center space-x-3">
                    <div className={`w-8 h-8 ${getCategoryColor(document.category)} rounded flex items-center justify-center`}>
                      <i className="fas fa-file-pdf text-white text-xs"></i>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{document.filename}</p>
                      <p className="text-xs text-muted-foreground">{document.category}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        {/* Chat History */}
        <div className="border-t border-border p-4">
          <h3 className="text-sm font-medium text-muted-foreground mb-3">Recent Chats</h3>
          
          {chatsLoading ? (
            <div className="text-center text-muted-foreground">
              <i className="fas fa-spinner fa-spin text-sm"></i>
            </div>
          ) : chats.length === 0 ? (
            <div className="text-center text-muted-foreground">
              <p className="text-xs">No recent chats</p>
            </div>
          ) : (
            <div className="space-y-2">
              {chats.slice(0, 5).map((chat: Chat) => (
                <div 
                  key={chat.id}
                  className={`sidebar-item p-2 rounded-lg cursor-pointer transition-colors text-sm hover:bg-accent ${
                    currentChatId === chat.id ? 'bg-accent' : ''
                  }`}
                  onClick={() => onChatSelect(chat.id)}
                  data-testid={`chat-${chat.id}`}
                >
                  <p className="truncate">{chat.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {chat.createdAt ? formatTimeAgo(new Date(chat.createdAt)) : 'Recently'}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
