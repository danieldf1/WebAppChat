import { useState } from "react";
import { DocumentSidebar } from "@/components/documents/DocumentSidebar";
import { ChatInterface } from "@/components/chat/ChatInterface";

export function ChatPage() {
  const [currentChatId, setCurrentChatId] = useState<string>();

  const handleNewChat = () => {
    setCurrentChatId(undefined);
  };

  const handleChatSelect = (chatId: string) => {
    setCurrentChatId(chatId);
  };

  const handleChatCreated = (chatId: string) => {
    setCurrentChatId(chatId);
  };

  return (
    <div className="flex h-screen bg-background text-foreground">
      <DocumentSidebar
        onNewChat={handleNewChat}
        onChatSelect={handleChatSelect}
        currentChatId={currentChatId}
      />
      <ChatInterface
        chatId={currentChatId}
        onChatCreated={handleChatCreated}
      />
    </div>
  );
}
