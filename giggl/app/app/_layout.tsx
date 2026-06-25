// _layout.tsx: Global Expo Router structure integrating Supabase listeners
import React from "react";
import { View, StyleSheet, ActivityIndicator } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useAuthListener } from "../src/hooks/useAuthListener";
import { useAuthStore } from "../src/store/authStore";

export default function Layout() {
  // Synchronise global auth statuses
  useAuthListener();
  const { isLoading } = useAuthStore();

  if (isLoading) {
    return (
      <View style={styles.spinner}>
        <ActivityIndicator size="large" color="#FF6321" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <Stack 
        screenOptions={{
          headerStyle: {
            backgroundColor: "#050505",
          },
          headerTintColor: "#fff",
          headerTitleStyle: {
            fontWeight: "900",
            fontSize: 14,
          },
          contentStyle: {
            backgroundColor: "#050505",
          }
        }}
      >
        <Stack.Screen name="index" options={{ title: "GIGGL BROWSE" }} />
        <Stack.Screen name="auth/login" options={{ title: "PORTAL SIGNIN" }} />
        <Stack.Screen name="auth/signup" options={{ title: "CREATE CREDENTIALS" }} />
        <Stack.Screen name="city/index" options={{ title: "SELECT DISTRICT" }} />
        <Stack.Screen name="city/[districtSlug]" options={{ title: "CITY STREETS MAP" }} />
        <Stack.Screen name="ai/planner" options={{ title: "PLANNER CO-PILOT" }} />
        <Stack.Screen name="ai/growth" options={{ title: "GROWTH ADVISOR AI" }} />
        <Stack.Screen name="ai/support" options={{ title: "SUPPORT BOT" }} />
        <Stack.Screen name="seller/wallet" options={{ title: "SELLER WALLET" }} />
        <Stack.Screen name="admin/shop-approvals" options={{ title: "ADMIN PANEL" }} />
      </Stack>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#050505",
  },
  spinner: {
    flex: 1,
    backgroundColor: "#050505",
    justifyContent: "center",
    alignItems: "center",
  },
});
