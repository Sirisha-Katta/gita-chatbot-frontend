

import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

export const loginUser = async (email, password) => {
  const response = await api.post('/login', { email, password });
  return response.data;
};

export const getDemoUsers = async () => {
  const response = await api.get('/users');
  return response.data;
};

// Updated sendMessage to support conversations
export const sendMessage = async (message, token, conversationId = null) => {
  const requestBody = { message };
  
  // Include conversation_id if continuing an existing conversation
  if (conversationId) {
    requestBody.conversation_id = conversationId;
  }

  const response = await api.post('/chat', requestBody, {
    headers: { 
      Authorization: `Bearer ${token}` 
    }
  });
  return response.data;
};

// Get list of conversations (replaces getChatHistory)
export const getConversations = async (token) => {
  const response = await api.get('/conversations', {
    headers: { 
      Authorization: `Bearer ${token}` 
    }
  });
  return response.data;
};

// Get detailed conversation with all messages
export const getConversationDetail = async (conversationId, token) => {
  const response = await api.get(`/conversations/${conversationId}`, {
    headers: { 
      Authorization: `Bearer ${token}` 
    }
  });
  return response.data;
};

// Delete a conversation
export const deleteConversation = async (conversationId, token) => {
  const response = await api.delete(`/conversations/${conversationId}`, {
    headers: { 
      Authorization: `Bearer ${token}` 
    }
  });
  return response.data;
};

// Keep old function for backward compatibility
export const getChatHistory = async (token) => {
  return getConversations(token);
};