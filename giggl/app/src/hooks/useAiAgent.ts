// useAiAgent.ts: Custom React hook encapsulating message triggers and processing states
import { useEffect } from "react";
import { useAiChatStore } from "../store/aiChatStore";
import { AgentType } from "../types/ai";

export function useAiAgent(agentType: AgentType, userId: string) {
  const { threads, isThinking, initiateThread, sendChatMessage } = useAiChatStore();

  useEffect(() => {
    if (userId) {
      initiateThread(agentType, userId);
    }
  }, [agentType, userId]);

  const activeThread = threads[agentType];
  const thinking = isThinking[agentType];

  return {
    messages: activeThread ? activeThread.messages : [],
    isThinking: thinking,
    sendMessage: (text: string) => sendChatMessage(agentType, text),
  };
}
export default useAiAgent;
