// index.tsx: Root entry path routing to shop lists or auth panels based on user roles
import React from "react";
import { View, StyleSheet, TouchableOpacity, Text } from "react-native";
import { useAuthStore } from "../src/store/authStore";
import { BrowseShopsScreen } from "../src/screens/customer/BrowseShopsScreen";
import { LoginScreen } from "../src/screens/auth/LoginScreen";
import { router } from "expo-router";
import { HelpCircle, Sparkles, LayoutDashboard, LogOut } from "lucide-react-native";

export default function EntryPoint() {
  const { user, logout } = useAuthStore();

  if (!user) {
    return (
      <LoginScreen 
        onSuccess={() => {
          console.log("Authenticated successfully!");
        }}
        onNavigateToSignUp={() => {
          router.push("auth/signup");
        }}
      />
    );
  }

  // Customer landing screen
  if (user.role === 'customer') {
    return (
      <View style={styles.container}>
        <BrowseShopsScreen 
          onSelectShop={(id) => {
            router.push({ pathname: "shop/[id]", params: { id } });
          }}
          onNavigateToPlanner={() => {
            router.push("ai/planner");
          }}
        />

        {/* Global sticky client rails */}
        <View style={styles.tabRail}>
          <TouchableOpacity style={styles.tabBtn} onPress={() => router.push("city")}>
            <Text style={styles.tabEmoji}>🚌</Text>
            <Text style={styles.tabText}>CITY TOUR</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.tabBtn} onPress={() => router.push("ai/support")}>
            <HelpCircle size={14} color="#666" />
            <Text style={styles.tabText}>SUPPORT</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.tabBtn} onPress={logout}>
            <LogOut size={14} color="#EF4444" />
            <Text style={[styles.tabText, { color: "#EF4444" }]}>LOGOUT</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Seller Dashboard redirect
  if (user.role === 'seller') {
    return (
      <View style={styles.container}>
        <View style={styles.pnlHeader}>
          <Text style={styles.pnlTitle}>GIGGL SELLER HEADQUARTERS</Text>
          <Text style={styles.pnlEmail}>{user.email.toUpperCase()}</Text>
        </View>

        <View style={styles.actionsBox}>
          <TouchableOpacity style={styles.rowBtn} onPress={() => router.push("seller/wallet")}>
            <Text style={styles.rowEmoji}>💳</Text>
            <View>
              <Text style={styles.rowTitle}>FINANCIAL LEDGER</Text>
              <Text style={styles.rowDesc}>Track escrow and claim payouts</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.rowBtn} onPress={() => router.push("ai/growth")}>
            <Sparkles size={16} color="#FF6321" />
            <View style={{ marginLeft: 10 }}>
              <Text style={styles.rowTitle}>SELLER ADVISOR AI</Text>
              <Text style={styles.rowDesc}>Optimize your listings and boost views</Text>
            </View>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.logoutRow} onPress={logout}>
          <Text style={styles.logoutLabel}>SIGN OUT SELLER SYSTEM</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Admin Panel redirect
  return (
    <View style={styles.container}>
      <View style={styles.pnlHeader}>
        <Text style={styles.pnlTitle}>GIGGL SYSTEM CONSOLE</Text>
        <Text style={styles.pnlEmail}>SUPERVISOR NODE Active</Text>
      </View>

      <View style={styles.actionsBox}>
        <TouchableOpacity style={styles.rowBtn} onPress={() => router.push("admin/shop-approvals")}>
          <LayoutDashboard size={16} color="#FF6321" />
          <View style={{ marginLeft: 10 }}>
            <Text style={styles.rowTitle}>PENDING APPROVALS</Text>
            <Text style={styles.rowDesc}>Audit registration files</Text>
          </View>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.logoutRow} onPress={logout}>
        <Text style={styles.logoutLabel}>SYSTEM DISCONNECT</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#050505",
  },
  tabRail: {
    flexDirection: "row",
    backgroundColor: "#111",
    borderTopWidth: 1,
    borderTopColor: "#222",
    paddingVertical: 10,
    paddingHorizontal: 20,
    justifyContent: "space-between",
  },
  tabBtn: {
    alignItems: "center",
  },
  tabEmoji: {
    fontSize: 14,
  },
  tabText: {
    color: "#666",
    fontSize: 8,
    fontWeight: "bold",
    marginTop: 2,
  },
  pnlHeader: {
    padding: 24,
    backgroundColor: "#111",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#222",
  },
  pnlTitle: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "900",
  },
  pnlEmail: {
    color: "#FF6321",
    fontSize: 8,
    fontWeight: "bold",
    fontFamily: "monospace",
    marginTop: 4,
  },
  actionsBox: {
    padding: 16,
    gap: 12,
    flex: 1,
    justifyContent: "center",
  },
  rowBtn: {
    backgroundColor: "#111",
    borderWidth: 1,
    borderColor: "#222",
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
  },
  rowEmoji: {
    fontSize: 18,
    marginRight: 10,
  },
  rowTitle: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "900",
  },
  rowDesc: {
    color: "#666",
    fontSize: 8,
    marginTop: 2,
  },
  logoutRow: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: "#222",
    alignItems: "center",
  },
  logoutLabel: {
    color: "#EF4444",
    fontSize: 10,
    fontWeight: "black",
  },
});
export default EntryPoint;
