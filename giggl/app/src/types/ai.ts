// ai.ts: Models for AI chatbot contexts, messages, and automation telemetry
export interface WorkflowTelemetry {
  screen: string;
  payload?: Record<string, any>;
}

export interface AiMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  workflow?: WorkflowTelemetry;
}

export interface AiConversation {
  id: string;
  userId: string;
  agentType: 'planner' | 'growth' | 'support';
  title: string;
  messages: AiMessage[];
  createdAt: string;
}

export interface KnowledgeChunk {
  id: string;
  agentType: 'planner' | 'growth' | 'support';
  category: string;
  title: string;
  contentChunk: string;
  tags?: string[];
}
export type AgentType = 'planner' | 'growth' | 'support';
