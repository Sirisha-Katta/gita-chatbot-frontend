


import React, { useState, useEffect, useRef } from 'react';
import { sendMessage, getConversations, getConversationDetail } from '../services/api';
import Message from './Message';
import ChatHistory from './ChatHistory';

const ChatInterface = ({ user, token, onLogout }) => {
  const [messages, setMessages] = useState([]);
  const [currentMessage, setCurrentMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [conversations, setConversations] = useState([]);
  const [currentConversationId, setCurrentConversationId] = useState(null);
  const [currentConversationTitle, setCurrentConversationTitle] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (showHistory) {
      fetchConversations();
    }
  }, [showHistory]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchConversations = async () => {
    try {
      const conversationList = await getConversations(token);
      setConversations(conversationList);
    } catch (error) {
      console.error('Error fetching conversations:', error);
    }
  };

  const loadConversation = async (conversationId) => {
    try {
      const conversationDetail = await getConversationDetail(conversationId, token);
      
      // Convert messages to the format expected by Message component
      const formattedMessages = conversationDetail.messages.map(msg => ({
        id: msg.id,
        type: msg.type,
        content: msg.content,
        timestamp: new Date(msg.created_at),
        verse_reference: msg.verse_reference,
        chapter: msg.chapter,
        verse_number: msg.verse_number
      }));

      setMessages(formattedMessages);
      setCurrentConversationId(conversationId);
      setCurrentConversationTitle(conversationDetail.title);
      setShowHistory(false);
    } catch (error) {
      console.error('Error loading conversation:', error);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!currentMessage.trim()) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: currentMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    const messageToSend = currentMessage;
    setCurrentMessage('');
    setLoading(true);

    try {
      const response = await sendMessage(messageToSend, token, currentConversationId);
      
      const botMessage = {
        id: Date.now() + 1,
        type: 'bot',
        content: response.response,
        verse_reference: response.verse_reference,
        sanskrit_verse: response.sanskrit_verse,
        english_translation: response.english_translation,
        chapter: response.chapter,
        verse_number: response.verse_number,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, botMessage]);
      
      // Update current conversation ID if this was a new conversation
      if (!currentConversationId) {
        setCurrentConversationId(response.conversation_id);
        // Generate title from first message
        const title = messageToSend.length > 50 ? messageToSend.substring(0, 50) + "..." : messageToSend;
        setCurrentConversationTitle(title);
      }
      
    } catch (error) {
      const errorMessage = {
        id: Date.now() + 1,
        type: 'error',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const startNewChat = () => {
    setMessages([]);
    setCurrentConversationId(null);
    setCurrentConversationTitle('');
    setShowHistory(false);
  };

  const toggleHistory = () => {
    setShowHistory(!showHistory);
  };

  const handleSelectConversation = (conversation) => {
    loadConversation(conversation.id);
  };

  return (
    <div className="chat-container">
      <div className="chat-header">
        <div className="header-left">
          <h1>🕉️ Bhagavad Gita Wisdom</h1>
          <p>Welcome, {user.name}</p>
          {currentConversationTitle && (
            <p className="current-chat-info">
              📖 {currentConversationTitle}
            </p>
          )}
        </div>
        <div className="header-actions">
          <button 
            onClick={toggleHistory}
            className="history-button"
          >
            📜 {showHistory ? 'Hide Conversations' : 'Show Conversations'}
            {conversations.length > 0 && ` (${conversations.length})`}
          </button>
          <button onClick={startNewChat} className="new-chat-button">
            ➕ New Chat
          </button>
          <button onClick={onLogout} className="logout-button">
            🚪 Logout
          </button>
        </div>
      </div>

      <div className="chat-content">
        {showHistory && (
          <ChatHistory 
            conversations={conversations} 
            onClose={() => setShowHistory(false)}
            onSelectConversation={handleSelectConversation}
            currentConversationId={currentConversationId}
          />
        )}

        <div className="messages-container">
          {messages.length === 0 && (
            <div className="welcome-message">
              <h2>🙏 Namaste! Welcome to the Bhagavad Gita Chatbot</h2>
              <p>Ask me anything about life, dharma, karma, or seek guidance from the eternal teachings of Lord Krishna.</p>
              
              {!currentConversationId && (
                <div className="sample-questions">
                  <h3>Sample Questions:</h3>
                  <ul>
                    <li>"What should I do when facing a difficult decision?"</li>
                    <li>"How can I find inner peace?"</li>
                    <li>"What is the meaning of dharma?"</li>
                    <li>"How do I overcome fear and anxiety?"</li>
                  </ul>
                </div>
              )}

              {conversations.length > 0 && (
                <div className="quick-history-access">
                  <h3>Your Previous Conversations:</h3>
                  <button onClick={toggleHistory} className="view-history-btn">
                    📜 View All Conversations ({conversations.length})
                  </button>
                </div>
              )}
            </div>
          )}

          {messages.map((message) => (
            <Message key={message.id} message={message} />
          ))}

          {loading && (
            <div className="loading-message">
              <div className="loading-spinner"></div>
              <p>🔍 Finding relevant verse...</p>
              <p className="loading-sub">📝 Generating wisdom...</p>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={handleSendMessage} className="message-input-form">
          <div className="input-container">
            <input
              type="text"
              value={currentMessage}
              onChange={(e) => setCurrentMessage(e.target.value)}
              placeholder={
                currentConversationId 
                  ? "Continue your conversation..." 
                  : "Ask for guidance from the Bhagavad Gita..."
              }
              disabled={loading}
              className="message-input"
            />
            <button type="submit" disabled={loading || !currentMessage.trim()}>
              {currentConversationId ? 'Continue' : 'Send'}
            </button>
          </div>
          {currentConversationId && (
            <div className="conversation-info">
              💬 Continuing conversation • <button type="button" onClick={startNewChat} className="link-button">Start new chat</button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default ChatInterface;