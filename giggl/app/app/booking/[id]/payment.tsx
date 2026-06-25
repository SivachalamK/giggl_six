// payment.tsx: Handles the secure customer checkouts and advance payments via Razorpay
import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { usePayments } from "../../src/hooks/usePayments";
import { useAuthStore } from "../../src/store/authStore";
import { CreditCard, CheckCircle } from "lucide-react-native";

export default function PaymentRoute() {
  const { id, amount } = useLocalSearchParams<{ id: string; amount: string }>();
  const { user } = useAuthStore();
  const { initiateBookingAdvancePayment, isPaying } = usePayments();
  const [success, setSuccess] = useState(false);

  const parsedAmount = amount ? parseFloat(amount) : 0;

  const handlePay = async () => {
    if (!id || !user) return;
    const res = await initiateBookingAdvancePayment(id, parsedAmount, user.email);
    if (res.success) {
      setSuccess(true);
    }
  };

  if (success) {
    return (
      <View style={styles.container}>
        <CheckCircle size={44} color="#10B981" />
        <Text style={styles.title}>TRANSACTION CAPTURED</Text>
        <Text style={styles.sub}>Advance held securely in the Giggl Escrow wallet.</Text>
        
        <TouchableOpacity style={styles.backBtn} onPress={() => router.replace("/")}>
          <Text style={styles.backText}>RETURN TO DISCOVERY</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CreditCard size={32} color="#FF6321" />
      <Text style={styles.title}>ESCROW ADVANCE CLEARANCE</Text>
      <Text style={styles.sub}>Secure this date by depositing a 20% advance via Razorpay.</Text>

      <View style={styles.priceCard}>
        <Text style={styles.priceLabel}>ADVANCE DUE NOW</Text>
        <Text style={styles.priceValue}>₹{parsedAmount.toFixed(2)}</Text>
        <Text style={styles.escrowNote}>🛡️ Secured by Giggl Escrow Guarantee</Text>
      </View>

      <TouchableOpacity style={styles.payBtn} onPress={handlePay} disabled={isPaying}>
        {isPaying ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.payText}>INITIATE RAZORPAY GATEWAY</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#050505",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  title: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "900",
    letterSpacing: 1,
    marginTop: 16,
  },
  sub: {
    color: "#666",
    fontSize: 10,
    textAlign: "center",
    marginTop: 6,
    lineHeight: 14,
  },
  priceCard: {
    backgroundColor: "#111",
    borderWidth: 1,
    borderColor: "#222",
    borderRadius: 16,
    padding: 24,
    width: "100%",
    alignItems: "center",
    marginVertical: 24,
  },
  priceLabel: {
    color: "#666",
    fontSize: 8,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  priceValue: {
    color: "#FF6321",
    fontSize: 24,
    fontWeight: "900",
    marginTop: 4,
  },
  escrowNote: {
    color: "#4ADE80",
    fontSize: 8,
    fontWeight: "bold",
    marginTop: 12,
  },
  payBtn: {
    backgroundColor: "#FF6321",
    width: "100%",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  payText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1,
  },
  backBtn: {
    backgroundColor: "#111",
    borderWidth: 1,
    borderColor: "#222",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
    marginTop: 24,
  },
  backText: {
    color: "#fff",
    fontSize: 9,
    fontWeight: "black",
  },
});
export default PaymentRoute;
