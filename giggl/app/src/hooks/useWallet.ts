// useWallet.ts: Manages seller escrow clearances, current balances, and transaction statements
import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";

export function useWallet(sellerId: string) {
  const [wallet, setWallet] = useState<any | null>(null);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadWalletDetails() {
    if (!sellerId) return;
    setLoading(true);
    try {
      const { data: walletData } = await supabase
        .from("seller_wallets")
        .select("*")
        .eq("seller_id", sellerId)
        .single();

      if (walletData) {
        setWallet(walletData);

        const { data: txs } = await supabase
          .from("wallet_transactions")
          .select("*")
          .eq("wallet_id", walletData.id)
          .order("created_at", { ascending: false });

        setTransactions(txs || []);
      }
    } catch (err) {
      console.error("Failed loading wallet ledger:", err);
    } finally {
      setLoading(false);
    }
  }

  async function requestEscrowRelease(amount: number) {
    if (!sellerId) return false;
    try {
      const response = await fetch(`${process.env.EXPO_PUBLIC_SUPABASE_URL}/functions/v1/razorpay-payout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sellerId, releaseAmount: amount })
      });
      
      if (response.ok) {
        await loadWalletDetails();
        return true;
      }
      return false;
    } catch (err) {
      console.error("Escrow release request failed:", err);
      return false;
    }
  }

  useEffect(() => {
    loadWalletDetails();
  }, [sellerId]);

  return { wallet, transactions, loading, requestEscrowRelease, refresh: loadWalletDetails };
}
export default useWallet;
