import { ChatMessage, WebSearchResult } from "@/types/chat";

interface MessageBubbleProps {
  message: ChatMessage;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const formatTime = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(date);
  };

  const getSourceBadge = () => {
    if (!message.source) return null;

    if (message.source === 'pdf') {
      let filename = 'PDF Document';
      try {
        const details = message.sourceDetails ? JSON.parse(message.sourceDetails) : {};
        filename = details.filename || filename;
      } catch (e) {
        // Ignore parsing errors
      }

      return (
        <span className="source-badge-pdf text-white text-xs px-3 py-1 rounded-full flex items-center space-x-1">
          <i className="fas fa-file-pdf"></i>
          <span>{filename}</span>
        </span>
      );
    }

    if (message.source === 'web') {
      return (
        <span className="source-badge-web text-white text-xs px-3 py-1 rounded-full flex items-center space-x-1">
          <i className="fas fa-globe"></i>
          <span>Web Search</span>
        </span>
      );
    }

    return null;
  };

  const renderWebResults = () => {
    if (message.source !== 'web' || !message.sourceDetails) return null;

    try {
      const details = JSON.parse(message.sourceDetails);
      const results: WebSearchResult[] = details.results || [];

      if (results.length === 0) return null;

      return (
        <div className="space-y-3 mt-4">
          {results.map((result, index) => (
            <div key={index} className="border border-border rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <img 
                  src={result.favicon || "https://images.unsplash.com/photo-1555421689-491a97ff2040?w=32&h=32"} 
                  alt="Website favicon" 
                  className="w-8 h-8 rounded"
                  onError={(e) => {
                    e.currentTarget.src = "https://images.unsplash.com/photo-1555421689-491a97ff2040?w=32&h=32";
                  }}
                />
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-sm truncate">{result.title}</h4>
                  <p className="text-xs text-muted-foreground mb-2">{result.url}</p>
                  <p className="text-sm text-muted-foreground">{result.snippet}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      );
    } catch (error) {
      return null;
    }
  };

  if (message.isUserMessage) {
    return (
      <div className="flex justify-end">
        <div className="max-w-3xl">
          <div className="chat-message-user text-white px-6 py-4 rounded-2xl rounded-br-md shadow-sm">
            <p>{message.content}</p>
          </div>
          <div className="flex justify-end mt-2">
            <span className="text-xs text-muted-foreground">
              {message.createdAt ? formatTime(new Date(message.createdAt)) : 'Just now'}
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-start">
      <div className="max-w-3xl">
        <div className="flex items-start space-x-3">
          <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center mt-1">
            <i className="fas fa-robot text-primary-foreground text-sm"></i>
          </div>
          <div className="flex-1">
            <div className="chat-message-bot px-6 py-4 rounded-2xl rounded-bl-md">
              {/* Source Badge */}
              {getSourceBadge() && (
                <div className="flex items-center space-x-2 mb-3">
                  {getSourceBadge()}
                </div>
              )}
              
              <div className="prose prose-sm max-w-none text-foreground">
                <p>{message.content}</p>
                {renderWebResults()}
              </div>

              {/* Confidence Score */}
              {message.confidence !== undefined && (
                <div className="mt-3 flex items-center space-x-2">
                  <span className="text-xs text-muted-foreground">Confidence:</span>
                  <div className="flex-1 bg-muted rounded-full h-1.5 max-w-20">
                    <div 
                      className="bg-primary h-1.5 rounded-full" 
                      style={{ width: `${message.confidence}%` }}
                    ></div>
                  </div>
                  <span className="text-xs text-muted-foreground">{message.confidence}%</span>
                </div>
              )}
            </div>
            <div className="flex justify-start mt-2 ml-11">
              <span className="text-xs text-muted-foreground">
                {message.createdAt ? formatTime(new Date(message.createdAt)) : 'Just now'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
