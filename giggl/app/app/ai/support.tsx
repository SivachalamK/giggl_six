// support.tsx: Interactive support co-pilot assisting users with payment escrows and safety assurances
import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, ActivityIndicator } from "react-native";
import { useAiAgent } from "../../src/hooks/useAiAgent";
import { useAuthStore } from "../../src/store/authStore";
import { ChatBubble } from "../../src/components/ai/ChatBubble";
import { router } from "expo-router";
import { Send, ArrowLeft, Shield } from "lucide-react-native";

export default function SupportRoute() {
  const { user } = useAuthStore();
  const { messages, isThinking, sendMessage } = useAiAgent("support", user?.id || "mock_user");
  const [inputText, setInputText] = useState("");

  const handleSend = async () => {
    if (!inputText.trim()) return;
    const text = inputText;
    setInputText("");
    await sendMessage(text);
  };

  const handleTriggerWorkflow = (screen: string) => {
    if (screen === "TicketsScreen") {
      alert("Opening support ticket submission panel...");
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <ArrowLeft size={16} color="#fff" />
          <Text style={styles.backText}>LEAVE SUPPORT</Text>
        </TouchableOpacity>
        <Text style={styles.title}>GIGGL CLIENT ASSURANCE BOT</Text>
      </View>

      {/* Assurance Trust badge */}
      <View style={styles.assuranceBadge}>
        <Shield size={14} color="#10B981" />
        <Text style={styles.assuranceText}>GIGGL GUARANTEE: All deposits are held in escrow. 100% Refundable prior to date locking.</Text>
      </View>

      {/* Messages */}
      <ScrollView 
        style={styles.chatsList} 
        contentContainerStyle={styles.chatsContent}
        showsVerticalScrollIndicator={false}
      >
        {messages.map((m) => (
          <ChatBubble 
            key={m.id} 
            sender={m.sender} 
            text={m.text} 
            timestamp={m.timestamp} 
            workflow={m.workflow}
            onTriggerWorkflow={handleTriggerWorkflow}
          />
        ))}

        {isThinking ? (
          <View style={styles.thinkingContainer}>
            <ActivityIndicator size="small" color="#FF6321" />
            <Text style={styles.thinkingText}>Assurance advisor is fetching guidelines...</Text>
          </View>
        ) : null}
      </ScrollView>

      {/* Input */}
      <View style={styles.inputBar}>
        <TextInput 
          placeholder="Ask support: how do refunds work..."
          placeholderTextColor="#444"
          style={styles.input}
          value={inputText}
          onChangeText={setInputText}
          onSubmitEditing={handleSend}
        />
        <TouchableOpacity style={styles.sendBtn} onPress={handleSend}>
          <Send size={14} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#050505",
  },
  header: {
    backgroundColor: "#111",
    paddingTop: 16,
    paddingBottom: 12,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#222",
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
  },
  backText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "bold",
    marginLeft: 4,
  },
  title: {
    color: "#FF6321",
    fontSize: 11,
    fontWeight: "900",
    marginLeft: 24,
    letterSpacing: 1,
  },
  assuranceBadge: {
    backgroundColor: "rgba(16, 185, 129, 0.1)",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(16, 185, 129, 0.2)",
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
  },
  assuranceText: {
    color: "#10B981",
    fontSize: 8,
    fontWeight: "bold",
    lineHeight: 11,
    marginLeft: 8,
    flex: 1,
  },
  chatsList: {
    flex: 1,
    paddingHorizontal: 16,
  },
  chatsContent: {
    paddingVertical: 16,
  },
  thinkingContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 12,
  },
  thinkingText: {
    color: "#666",
    fontSize: 9,
    fontStyle: "italic",
    marginLeft: 8,
  },
  inputBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#111",
    borderTopWidth: 1,
    borderTopColor: "#222",
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  input: {
    flex: 1,
    color: "#fff",
    fontSize: 11,
  },
  sendBtn: {
    backgroundColor: "#FF6321",
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 8,
  },
});
export { SupportRoute };
