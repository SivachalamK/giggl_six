// ChatBubble.tsx: Elegant chat bubbles for multi-agent support, planner, and growth channels
import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Sparkles, ArrowUpRight } from "lucide-react-native";

interface ChatBubbleProps {
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  workflow?: {
    screen: string;
    payload?: Record<string, any>;
  };
  onTriggerWorkflow?: (screen: string, payload?: Record<string, any>) => void;
}

export function ChatBubble({ sender, text, timestamp, workflow, onTriggerWorkflow }: ChatBubbleProps) {
  const isUser = sender === 'user';

  return (
    <View style={[styles.wrapper, isUser ? styles.userAlign : styles.aiAlign]}>
      <View style={[styles.bubble, isUser ? styles.userBubble : styles.aiBubble]}>
        {!isUser ? (
          <View style={styles.agentHeader}>
            <Sparkles size={10} color="#FF6321" />
            <Text style={styles.agentTitle}>GIGGL CO-PILOT</Text>
          </View>
        ) : null}
        
        <Text style={[styles.message, isUser ? styles.userText : styles.aiText]}>{text}</Text>
        <Text style={styles.time}>{timestamp}</Text>

        {/* Dynamic Navigation Action workflow wrapper */}
        {workflow && onTriggerWorkflow ? (
          <TouchableOpacity 
            style={styles.workflowButton}
            onPress={() => onTriggerWorkflow(workflow.screen, workflow.payload)}
          >
            <Text style={styles.workflowText}>NAVIGATE TO: {workflow.screen.replace("Screen", "")}</Text>
            <ArrowUpRight size={10} color="#fff" />
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginVertical: 4,
    width: "100%",
    flexDirection: "row",
  },
  userAlign: {
    justifyContent: "flex-end",
  },
  aiAlign: {
    justifyContent: "flex-start",
  },
  bubble: {
    padding: 12,
    borderRadius: 18,
    maxWidth: "80%",
  },
  userBubble: {
    backgroundColor: "#FF6321",
    borderBottomRightRadius: 2,
  },
  aiBubble: {
    backgroundColor: "#111",
    borderWidth: 1,
    borderColor: "#222",
    borderBottomLeftRadius: 2,
  },
  agentHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  agentTitle: {
    color: "#FF6321",
    fontSize: 7,
    fontWeight: "900",
    letterSpacing: 1,
    marginLeft: 4,
  },
  message: {
    fontSize: 12,
    lineHeight: 16,
  },
  userText: {
    color: "#fff",
    fontWeight: "500",
  },
  aiText: {
    color: "#ccc",
  },
  time: {
    color: "rgba(255,255,255,0.4)",
    fontSize: 7,
    fontFamily: "monospace",
    textAlign: "right",
    marginTop: 4,
  },
  workflowButton: {
    backgroundColor: "#FF6321",
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginTop: 8,
  },
  workflowText: {
    color: "#fff",
    fontSize: 7,
    fontWeight: "900",
    marginRight: 4,
  },
});
export default ChatBubble;
