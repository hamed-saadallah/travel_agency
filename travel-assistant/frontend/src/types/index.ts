export interface Agent {
  id: string;
  name: string;
  description: string;
  systemPrompt: string;
  type: 'orchestrator' | 'specialist';
  llmProvider: 'openai' | 'anthropic' | 'google' | 'ollama';
  llmModel: string;
  temperature: number;
  maxTokens: number;
  isActive: boolean;
  priority: number;
  metadata?: Record<string, unknown>;
  tools: AgentTool[];
  createdAt: string;
  updatedAt: string;
}

export interface AgentTool {
  id: string;
  name: string;
  description: string;
  toolType: string;
  parameters?: Record<string, unknown>;
  configuration?: Record<string, unknown>;
  isActive: boolean;
  agentId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system' | 'tool';
  content: string;
  agentId?: string;
  agentName?: string;
  toolCalls?: ToolCall[];
  toolResults?: ToolResult[];
  metadata?: Record<string, unknown>;
  conversationId: string;
  createdAt: string;
}

export interface ToolCall {
  tool: string;
  input: Record<string, unknown>;
  output: string;
}

export interface ToolResult {
  tool: string;
  result: unknown;
}

export interface Conversation {
  id: string;
  title: string;
  userId?: string;
  status: 'active' | 'completed' | 'archived';
  context?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
  messages: Message[];
  createdAt: string;
  updatedAt: string;
}

export interface ChatResponse {
  conversationId: string;
  response: string;
  agentName: string;
  agentId: string;
  toolCalls?: ToolCall[];
  delegations?: Array<{ agentName: string; response: string }>;
}

export interface CreateAgentDto {
  name: string;
  description: string;
  systemPrompt: string;
  type?: 'orchestrator' | 'specialist';
  llmProvider?: 'openai' | 'anthropic' | 'google' | 'ollama';
  llmModel?: string;
  temperature?: number;
  maxTokens?: number;
  isActive?: boolean;
  priority?: number;
  metadata?: Record<string, unknown>;
  tools?: CreateAgentToolDto[];
}

export interface CreateAgentToolDto {
  name: string;
  description: string;
  toolType: string;
  parameters?: Record<string, unknown>;
  configuration?: Record<string, unknown>;
}

export interface AvailableTool {
  name: string;
  description: string;
}
