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
      // Check if it's a cybersecurity role search
      let badgeText = "Web Search";
      try {
        const details = JSON.parse(message.sourceDetails || '{}');
        if (details.cybersecurityRole) {
          badgeText = "Cybersecurity Intelligence";
        }
      } catch (e) {
        // Ignore parsing errors
      }
      
      return (
        <span className="source-badge-web text-white text-xs px-3 py-1 rounded-full flex items-center space-x-1">
          <i className="fas fa-shield-alt"></i>
          <span>{badgeText}</span>
        </span>
      );
    }

    if (message.source === 'ai_role') {
      return (
        <span className="source-badge-ai-role bg-purple-600 text-white text-xs px-3 py-1 rounded-full flex items-center space-x-1">
          <i className="fas fa-brain"></i>
          <span>Cybersecurity Expert</span>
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
      const isCybersecurityRole = details.cybersecurityRole || false;
      const searchQuery = details.searchQuery || '';

      if (results.length === 0) return null;

      return (
        <div className="space-y-3 mt-4">
          {isCybersecurityRole && (
            <div className="bg-slate-100 dark:bg-slate-800 border-l-4 border-blue-500 p-3 rounded">
              <div className="flex items-center space-x-2 mb-2">
                <i className="fas fa-search text-blue-500"></i>
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Búsqueda especializada en ciberseguridad
                </span>
              </div>
              {searchQuery && (
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Query optimizada: "{searchQuery}"
                </p>
              )}
            </div>
          )}
          
          <div className="grid gap-3">
            {results.map((result, index) => (
              <div key={index} className="border border-border rounded-lg p-4 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0">
                    <img 
                      src={result.favicon || "https://images.unsplash.com/photo-1555421689-491a97ff2040?w=32&h=32"} 
                      alt="Website favicon" 
                      className="w-8 h-8 rounded border"
                      onError={(e) => {
                        e.currentTarget.src = "https://images.unsplash.com/photo-1555421689-491a97ff2040?w=32&h=32";
                      }}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <a 
                      href={result.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="group"
                    >
                      <h4 className="font-medium text-sm text-foreground group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2">
                        {result.title}
                      </h4>
                    </a>
                    <p className="text-xs text-green-600 dark:text-green-400 mb-2 truncate">
                      {result.url}
                    </p>
                    <p className="text-sm text-muted-foreground line-clamp-3">
                      {result.snippet}
                    </p>
                    {isCybersecurityRole && (
                      <div className="flex items-center space-x-2 mt-2">
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                          <i className="fas fa-shield-alt mr-1"></i>
                          Fuente verificada
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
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
