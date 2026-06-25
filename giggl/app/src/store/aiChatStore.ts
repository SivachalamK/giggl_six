// aiChatStore.ts: Zustand chat state tracker handling messages, AI thinkers, and routing triggers
import { create } from "zustand";
import { AiConversation, AiMessage, AgentType } from "../types/ai";
import { askGigglAiAgent } from "../lib/ollama";

interface AiChatState {
  threads: Record<AgentType, AiConversation | null>;
  isThinking: Record<AgentType, boolean>;
  initiateThread: (agentType: AgentType, userId: string) => void;
  sendChatMessage: (agentType: AgentType, text: string) => Promise<any>;
}

export const useAiChatStore = create<AiChatState>((set, get) => ({
  threads: {
    planner: null,
    growth: null,
    support: null,
  },
  isThinking: {
    planner: false,
    growth: false,
    support: false,
  },
  initiateThread: (agentType, userId) => {
    const existing = get().threads[agentType];
    if (existing) return;

    const newThread: AiConversation = {
      id: `thread_${agentType}_${Math.random().toString(36).substring(7)}`,
      userId,
      agentType,
      title: `Giggl ${agentType.toUpperCase()} Assistant`,
      messages: [
        {
          id: `msg_welcome_${Date.now()}`,
          sender: 'ai',
          text: agentType === 'planner' 
            ? "Vannakkam! I am your Event Planner. Let's arrange catering, music, and decorators in Coimbatore."
            : agentType === 'growth'
            ? "Hello seller! I'm your Growth Advisor. Ready to optimize your listings and boost video views?"
            : "Welcome to Giggl Support. Need help with Razorpay payments or booking refunds?",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        }
      ],
      createdAt: new Date().toISOString(),
    };

    set((state) => ({
      threads: { ...state.threads, [agentType]: newThread },
    }));
  },
  sendChatMessage: async (agentType, text) => {
    const thread = get().threads[agentType];
    if (!thread) return null;

    const userMessage: AiMessage = {
      id: `msg_user_${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    // Append user message immediately
    set((state) => {
      const updatedThread = { ...thread, messages: [...thread.messages, userMessage] };
      return {
        threads: { ...state.threads, [agentType]: updatedThread },
        isThinking: { ...state.isThinking, [agentType]: true },
      };
    });

    try {
      // Fetch AI response
      const aiResponse = await askGigglAiAgent({ agentType, message: text });
      
      const aiMessage: AiMessage = {
        id: `msg_ai_${Date.now()}`,
        sender: 'ai',
        text: aiResponse.replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        workflow: aiResponse.workflowTelemetry,
      };

      set((state) => {
        const currentThread = state.threads[agentType]!;
        return {
          threads: {
            ...state.threads,
            [agentType]: { ...currentThread, messages: [...currentThread.messages, aiMessage] },
          },
          isThinking: { ...state.isThinking, [agentType]: false },
        };
      });

      return aiResponse.workflowTelemetry;

    } catch (error) {
      console.error("AI stream execution error:", error);
      set((state) => ({
        isThinking: { ...state.isThinking, [agentType]: false },
      }));
      return null;
    }
  },
}));
export default useAiChatStore;
