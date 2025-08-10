


import React from 'react';

const ChatHistory = ({ conversations, onClose, onSelectConversation, currentConversationId }) => {
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatRelativeTime = (dateString) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInMinutes = Math.floor((now - date) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    if (diffInMinutes < 10080) return `${Math.floor(diffInMinutes / 1440)}d ago`;
    return formatDate(dateString);
  };

  const handleConversationClick = (conversation) => {
    onSelectConversation(conversation);
  };

  return (
    <div className="chat-history-overlay">
      <div className="chat-history-modal">
        <div className="history-header">
          <h2>📜 Your Conversations</h2>
          <button onClick={onClose} className="close-button">×</button>
        </div>
        
        <div className="history-content">
          {conversations.length === 0 ? (
            <div className="no-history">
              <p>No previous conversations found.</p>
              <p>Start a new conversation to begin your spiritual journey!</p>
            </div>
          ) : (
            <div className="conversations-list">
              {conversations.map((conversation) => (
                <div 
                  key={conversation.id} 
                  className={`conversation-item ${
                    currentConversationId === conversation.id ? 'active' : ''
                  }`}
                  onClick={() => handleConversationClick(conversation)}
                  title="Click to open this conversation"
                >
                  <div className="conversation-header">
                    <h4 className="conversation-title">
                      {conversation.title}
                    </h4>
                    <span className="message-count">
                      {conversation.message_count / 2} exchanges
                    </span>
                  </div>
                  
                  <div className="conversation-preview">
                    {conversation.last_message}
                  </div>
                  
                  <div className="conversation-meta">
                    <span className="conversation-time">
                      {formatRelativeTime(conversation.updated_at)}
                    </span>
                    {currentConversationId === conversation.id && (
                      <span className="current-indicator">
                        🔄 Current
                      </span>
                    )}
                  </div>
                  
                  <div className="click-hint">
                    💬 Click to continue this conversation
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        <div className="history-footer">
          <p className="history-tip">
            💡 Tip: Click on any conversation to continue where you left off
          </p>
        </div>
      </div>
    </div>
  );
};

export default ChatHistory;