// wallet.tsx: Seller financial ledger representing available balances and escrows
import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from "react-native";
import { useWallet } from "../../src/hooks/useWallet";
import { useAuthStore } from "../../src/store/authStore";
import { router } from "expo-router";
import { ArrowLeft, ArrowUpRight, TrendingUp, ShieldCheck } from "lucide-react-native";

export default function SellerWalletRoute() {
  const { user } = useAuthStore();
  const { wallet, transactions, loading, requestEscrowRelease } = useWallet(user?.id || "");
  const [releasing, setReleasing] = useState(false);

  const handleClaimEscrow = async () => {
    if (!wallet || parseFloat(wallet.escrow_balance) <= 0) return;
    setReleasing(true);
    const success = await requestEscrowRelease(parseFloat(wallet.escrow_balance));
    setReleasing(false);
    if (success) {
      alert("Cleared escrow balance! Transferred directly to available withdrawals.");
    } else {
      alert("Failed to release funds. Please wait for booking completion confirmation.");
    }
  };

  if (loading || !wallet) {
    return (
      <View style={styles.spinner}>
        <ActivityIndicator color="#FF6321" />
        <Text style={styles.spinnerText}>Verifying secure ledger...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <ArrowLeft size={16} color="#fff" />
          <Text style={styles.backText}>PORTAL ROOT</Text>
        </TouchableOpacity>
        <Text style={styles.title}>GIGGL MERCHANT ACCOUNT</Text>
      </View>

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
        {/* Ledger overview card */}
        <View style={styles.ledgerCard}>
          <View style={styles.balanceRow}>
            <View>
              <Text style={styles.lbl}>AVAILABLE FOR PAYOUT</Text>
              <Text style={styles.val}>₹{parseFloat(wallet.available_balance).toFixed(2)}</Text>
            </View>
            <TouchableOpacity style={styles.payoutBtn} onPress={() => alert("Payout requested! Credited to your bank in 48 hours.")}>
              <ArrowUpRight size={14} color="#fff" />
              <Text style={styles.payoutText}>WITHDRAW</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.divider} />

          <View style={styles.balanceRow}>
            <View>
              <Text style={styles.lbl}>LOCKED ESCROW (SECURITY DEPOSITS)</Text>
              <Text style={[styles.val, { color: "#FBBF24" }]}>₹{parseFloat(wallet.escrow_balance).toFixed(2)}</Text>
            </View>
            <TouchableOpacity 
              style={[styles.claimBtn, parseFloat(wallet.escrow_balance) <= 0 ? styles.disabledBtn : null]} 
              onPress={handleClaimEscrow}
              disabled={parseFloat(wallet.escrow_balance) <= 0 || releasing}
            >
              {releasing ? (
                <ActivityIndicator size="small" color="#000" />
              ) : (
                <Text style={styles.claimText}>RELEASE FUNDS</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Info banners */}
        <View style={styles.infoBanner}>
          <ShieldCheck size={16} color="#10B981" />
          <Text style={styles.infoText}>Escrow clearances are releaseable upon event date transpiring.</Text>
        </View>

        {/* Transaction History log list */}
        <View style={styles.historySection}>
          <Text style={styles.sectionHeading}>RECENT ESCROW TRANSACTIONS</Text>
          {transactions.length === 0 ? (
            <Text style={styles.empty}>No recent transactions found on this merchant ledger.</Text>
          ) : (
            transactions.map((tx, idx) => (
              <View key={tx.id || idx} style={styles.txCard}>
                <View>
                  <Text style={styles.txType}>{tx.type.replace("_", " ").toUpperCase()}</Text>
                  <Text style={styles.txTime}>{new Date(tx.created_at).toLocaleDateString()}</Text>
                </View>
                <View style={{ alignItems: "flex-end" }}>
                  <Text style={[styles.txAmount, tx.type.includes("deposit") ? styles.plus : styles.minus]}>
                    {tx.type.includes("deposit") ? "+" : "-"} ₹{parseFloat(tx.amount).toFixed(2)}
                  </Text>
                  <Text style={styles.txStatus}>{tx.status.toUpperCase()}</Text>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>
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
  spinnerText: {
    color: "#666",
    fontSize: 10,
    marginTop: 8,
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
  body: {
    flex: 1,
    padding: 16,
  },
  ledgerCard: {
    backgroundColor: "#111",
    borderWidth: 1,
    borderColor: "#222",
    borderRadius: 20,
    padding: 18,
    gap: 16,
  },
  balanceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  lbl: {
    color: "#666",
    fontSize: 8,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  val: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "900",
    marginTop: 4,
  },
  payoutBtn: {
    backgroundColor: "#FF6321",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  payoutText: {
    color: "#fff",
    fontSize: 8,
    fontWeight: "900",
    marginLeft: 4,
  },
  claimBtn: {
    backgroundColor: "#FBBF24",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  claimText: {
    color: "#000",
    fontSize: 8,
    fontWeight: "900",
  },
  disabledBtn: {
    opacity: 0.3,
  },
  divider: {
    height: 1,
    backgroundColor: "#222",
  },
  infoBanner: {
    backgroundColor: "rgba(16, 185, 129, 0.05)",
    borderWidth: 1,
    borderColor: "rgba(16, 185, 129, 0.15)",
    borderRadius: 12,
    padding: 10,
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
  },
  infoText: {
    color: "#10B981",
    fontSize: 8,
    fontWeight: "bold",
    marginLeft: 8,
    flex: 1,
  },
  historySection: {
    marginTop: 24,
    paddingBottom: 40,
  },
  sectionHeading: {
    color: "#fff",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1,
    marginBottom: 12,
  },
  empty: {
    color: "#666",
    fontSize: 10,
    textAlign: "center",
    paddingVertical: 20,
  },
  txCard: {
    backgroundColor: "#0a0a0a",
    borderWidth: 1,
    borderColor: "#222",
    borderRadius: 14,
    padding: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 4,
  },
  txType: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "900",
  },
  txTime: {
    color: "#666",
    fontSize: 7,
    fontWeight: "bold",
    marginTop: 2,
  },
  txAmount: {
    fontSize: 11,
    fontWeight: "900",
  },
  plus: {
    color: "#10B981",
  },
  minus: {
    color: "#EF4444",
  },
  txStatus: {
    color: "#888",
    fontSize: 7,
    fontWeight: "bold",
    marginTop: 2,
  },
});
export { SellerWalletRoute };
