// growth.tsx: Interactive AI channel helping sellers boost portfolio metrics, views, and page views
import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, ActivityIndicator } from "react-native";
import { useAiAgent } from "../../src/hooks/useAiAgent";
import { useAuthStore } from "../../src/store/authStore";
import { ChatBubble } from "../../src/components/ai/ChatBubble";
import { router } from "expo-router";
import { Send, ArrowLeft, BarChart2 } from "lucide-react-native";

export default function GrowthRoute() {
  const { user } = useAuthStore();
  const { messages, isThinking, sendMessage } = useAiAgent("growth", user?.id || "mock_seller");
  const [inputText, setInputText] = useState("");

  const handleSend = async () => {
    if (!inputText.trim()) return;
    const text = inputText;
    setInputText("");
    await sendMessage(text);
  };

  const handleTriggerWorkflow = (screen: string) => {
    if (screen === "ShopBookingsScreen") {
      router.push("/");
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <ArrowLeft size={16} color="#fff" />
          <Text style={styles.backText}>BACK</Text>
        </TouchableOpacity>
        <Text style={styles.title}>GIGGL SELLER GROWTH ADVISOR</Text>
      </View>

      {/* Analytics Briefing Panel */}
      <View style={styles.metricsPanel}>
        <BarChart2 size={16} color="#FF6321" />
        <View style={styles.metricsText}>
          <Text style={styles.panelTitle}>WEEKLY METRICS SNAPSHOT</Text>
          <Text style={styles.panelDesc}>Portfolio Views: +42%  •  Active Bookings: 4  •  Rating Avg: 4.9⭐</Text>
        </View>
      </View>

      {/* Message list */}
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
            <Text style={styles.thinkingText}>Advisor is calculating listings reach...</Text>
          </View>
        ) : null}
      </ScrollView>

      {/* Input */}
      <View style={styles.inputBar}>
        <TextInput 
          placeholder="Ask growth: how do I increase my views..."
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
  metricsPanel: {
    backgroundColor: "#111",
    borderBottomWidth: 1,
    borderBottomColor: "#222",
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
  },
  metricsText: {
    marginLeft: 10,
  },
  panelTitle: {
    color: "#fff",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1,
  },
  panelDesc: {
    color: "#888",
    fontSize: 8,
    fontWeight: "bold",
    fontFamily: "monospace",
    marginTop: 2,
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
export { GrowthRoute };
