import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { MessageBubble } from "./MessageBubble";
import { ChatMessage } from "@/types/chat";
import { authService } from "@/lib/supabase";
import { useToast } from "@/hooks/use-toast";

interface ChatInterfaceProps {
  chatId?: string;
  onChatCreated: (chatId: string) => void;
}

export function ChatInterface({ chatId, onChatCreated }: ChatInterfaceProps) {
  const [message, setMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [user] = useState(() => authService.getCurrentUser());
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: messages = [], isLoading: messagesLoading } = useQuery({
    queryKey: ['/api/messages', chatId],
    enabled: !!chatId,
  });

  const { data: documents = [] } = useQuery({
    queryKey: ['/api/documents', user?.id],
    enabled: !!user?.id,
  });

  const createChatMutation = useMutation({
    mutationFn: async (title: string) => {
      const response = await fetch('/api/chats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user?.id, title }),
      });
      
      if (!response.ok) throw new Error('Failed to create chat');
      return response.json();
    },
    onSuccess: (chat) => {
      queryClient.invalidateQueries({ queryKey: ['/api/chats', user?.id] });
      onChatCreated(chat.id);
    },
  });

  const sendMessageMutation = useMutation({
    mutationFn: async ({ content, currentChatId }: { content: string; currentChatId: string }) => {
      // First, save the user message
      await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chatId: currentChatId,
          userId: user?.id,
          content,
          isUserMessage: true,
        }),
      });

      // Then, perform search and get AI response
      const response = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: content,
          userId: user?.id,
          chatId: currentChatId,
        }),
      });

      if (!response.ok) throw new Error('Search failed');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/messages', chatId] });
      setIsTyping(false);
    },
    onError: (error) => {
      setIsTyping(false);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to send message",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || !user) return;

    const content = message.trim();
    setMessage("");
    setIsTyping(true);

    try {
      let currentChatId = chatId;
      
      // Create a new chat if we don't have one
      if (!currentChatId) {
        const chat = await createChatMutation.mutateAsync(content.slice(0, 50));
        currentChatId = chat.id;
      }

      await sendMessageMutation.mutateAsync({ content, currentChatId });
    } catch (error) {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value);
    
    // Auto-resize textarea
    const textarea = e.target;
    textarea.style.height = 'auto';
    textarea.style.height = textarea.scrollHeight + 'px';
  };

  const clearChat = () => {
    if (chatId) {
      queryClient.setQueryData(['/api/messages', chatId], []);
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  return (
    <div className="flex-1 flex flex-col">
      {/* Chat Header */}
      <div className="border-b border-border p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold">AI Assistant</h2>
            <p className="text-sm text-muted-foreground">Search through your documents and the web</p>
          </div>
          <div className="flex items-center space-x-3">
            <button 
              className="p-2 hover:bg-accent rounded-lg transition-colors" 
              title="Search Settings"
              data-testid="button-settings"
            >
              <i className="fas fa-cog text-muted-foreground"></i>
            </button>
            <button 
              onClick={clearChat}
              className="p-2 hover:bg-accent rounded-lg transition-colors" 
              title="Clear Chat"
              data-testid="button-clear-chat"
            >
              <i className="fas fa-trash text-muted-foreground"></i>
            </button>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto scroll-area p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Welcome Message */}
          {(!chatId || messages.length === 0) && !isTyping && (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-robot text-primary text-2xl"></i>
              </div>
              <h3 className="text-xl font-semibold mb-2">Welcome to AI DocChat</h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                I can help you search through your uploaded documents and find information from the web. 
                {documents.length === 0 ? " Upload some PDFs to get started!" : " Ask me anything!"}
              </p>
            </div>
          )}

          {/* Messages */}
          {messagesLoading ? (
            <div className="text-center">
              <i className="fas fa-spinner fa-spin text-muted-foreground"></i>
              <p className="text-sm text-muted-foreground mt-2">Loading messages...</p>
            </div>
          ) : (
            messages.map((msg: ChatMessage) => (
              <MessageBubble key={msg.id} message={msg} />
            ))
          )}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex justify-start">
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                  <i className="fas fa-robot text-primary-foreground text-sm"></i>
                </div>
                <div className="chat-message-bot px-6 py-4 rounded-2xl rounded-bl-md">
                  <div className="flex items-center space-x-2">
                    <div className="typing-indicator w-2 h-2 bg-muted-foreground rounded-full"></div>
                    <div className="typing-indicator w-2 h-2 bg-muted-foreground rounded-full" style={{animationDelay: '0.2s'}}></div>
                    <div className="typing-indicator w-2 h-2 bg-muted-foreground rounded-full" style={{animationDelay: '0.4s'}}></div>
                    <span className="text-sm text-muted-foreground ml-2">Searching...</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Message Input */}
      <div className="border-t border-border p-6">
        <div className="max-w-4xl mx-auto">
          <form onSubmit={handleSubmit} className="relative">
            <div className="flex items-end space-x-4">
              <div className="flex-1 relative">
                <Textarea
                  ref={textareaRef}
                  value={message}
                  onChange={handleTextareaChange}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask me anything about your documents or search the web..."
                  className="min-h-[44px] max-h-32 resize-none pr-12"
                  data-testid="input-message"
                />
                
                <Button
                  type="submit"
                  size="sm"
                  disabled={!message.trim() || sendMessageMutation.isPending}
                  className="absolute right-2 bottom-2 h-8 w-8 p-0"
                  data-testid="button-send"
                >
                  <i className="fas fa-paper-plane text-sm"></i>
                </Button>
              </div>
            </div>
            
            {/* Quick Actions */}
            <div className="flex items-center justify-between mt-3 text-xs text-muted-foreground">
              <div className="flex items-center space-x-4">
                <span>
                  <i className="fas fa-file-pdf mr-1"></i>
                  <span>{documents.length} documents</span> available
                </span>
                <span>
                  <i className="fas fa-globe mr-1"></i>
                  Web search enabled
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <kbd className="px-2 py-1 bg-muted text-muted-foreground rounded text-xs">Enter</kbd>
                <span>to send</span>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
