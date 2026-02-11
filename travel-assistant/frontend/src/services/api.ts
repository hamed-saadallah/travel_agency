import axios from 'axios';
import type { 
  Agent, 
  Conversation, 
  ChatResponse, 
  CreateAgentDto, 
  AvailableTool,
  Message 
} from '../types';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Agent APIs
export const agentApi = {
  getAll: async (): Promise<Agent[]> => {
    const response = await api.get('/agents');
    return response.data;
  },

  getActive: async (): Promise<Agent[]> => {
    const response = await api.get('/agents/active');
    return response.data;
  },

  getOrchestrator: async (): Promise<Agent | null> => {
    const response = await api.get('/agents/orchestrator');
    return response.data;
  },

  getSpecialists: async (): Promise<Agent[]> => {
    const response = await api.get('/agents/specialists');
    return response.data;
  },

  getById: async (id: string): Promise<Agent> => {
    const response = await api.get(`/agents/${id}`);
    return response.data;
  },

  create: async (data: CreateAgentDto): Promise<Agent> => {
    const response = await api.post('/agents', data);
    return response.data;
  },

  update: async (id: string, data: Partial<CreateAgentDto>): Promise<Agent> => {
    const response = await api.patch(`/agents/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/agents/${id}`);
  },

  toggleActive: async (id: string): Promise<Agent> => {
    const response = await api.patch(`/agents/${id}/toggle-active`);
    return response.data;
  },
};

// Conversation APIs
export const conversationApi = {
  getAll: async (userId?: string): Promise<Conversation[]> => {
    const params = userId ? { userId } : {};
    const response = await api.get('/conversations', { params });
    return response.data;
  },

  getRecent: async (limit?: number): Promise<Conversation[]> => {
    const params = limit ? { limit } : {};
    const response = await api.get('/conversations/recent', { params });
    return response.data;
  },

  getById: async (id: string): Promise<Conversation> => {
    const response = await api.get(`/conversations/${id}`);
    return response.data;
  },

  getMessages: async (id: string): Promise<Message[]> => {
    const response = await api.get(`/conversations/${id}/messages`);
    return response.data;
  },

  updateTitle: async (id: string, title: string): Promise<Conversation> => {
    const response = await api.patch(`/conversations/${id}/title`, { title });
    return response.data;
  },

  archive: async (id: string): Promise<Conversation> => {
    const response = await api.patch(`/conversations/${id}/archive`);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/conversations/${id}`);
  },
};

// Chat APIs
export const chatApi = {
  startConversation: async (userId?: string): Promise<{ conversationId: string }> => {
    const response = await api.post('/chat/start', { userId });
    return response.data;
  },

  sendMessage: async (
    conversationId: string, 
    message: string, 
    context?: Record<string, unknown>
  ): Promise<ChatResponse> => {
    const response = await api.post(`/chat/${conversationId}/message`, {
      message,
      context,
    });
    return response.data;
  },
};

// Tools APIs
export const toolsApi = {
  getAvailable: async (): Promise<{ tools: AvailableTool[] }> => {
    const response = await api.get('/tools');
    return response.data;
  },

  getTypes: async (): Promise<{ types: string[] }> => {
    const response = await api.get('/tools/types');
    return response.data;
  },
};

export default api;
