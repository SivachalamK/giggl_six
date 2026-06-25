// razorpay-payout/index.ts: Supabase Edge Function (Deno) for processing seller payouts and escrow releases
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.7.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { sellerId, releaseAmount } = await req.json();

    if (!sellerId || !releaseAmount) {
      return new Response(JSON.stringify({ error: "Missing sellerId or releaseAmount" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // Retrieve Wallet
    const { data: wallet, error: walletError } = await supabaseAdmin
      .from("seller_wallets")
      .select("*")
      .eq("seller_id", sellerId)
      .single();

    if (walletError || !wallet) {
      throw new Error("Seller wallet not found");
    }

    const requestedAmount = parseFloat(releaseAmount);

    if (parseFloat(wallet.escrow_balance) < requestedAmount) {
      throw new Error("Insufficient escrow balance to release");
    }

    // Process Escrow Release (Escrow Balance -> Available Balance)
    const newEscrow = parseFloat(wallet.escrow_balance) - requestedAmount;
    const newAvailable = parseFloat(wallet.available_balance) + requestedAmount;

    const { error: updateError } = await supabaseAdmin
      .from("seller_wallets")
      .update({
        escrow_balance: newEscrow,
        available_balance: newAvailable,
        updated_at: new Date().toISOString()
      })
      .eq("id", wallet.id);

    if (updateError) throw updateError;

    // Log the action
    await supabaseAdmin
      .from("wallet_transactions")
      .insert({
        wallet_id: wallet.id,
        type: "escrow_release",
        amount: requestedAmount,
        status: "completed",
      });

    return new Response(JSON.stringify({
      success: true,
      message: `Released ₹${requestedAmount} from escrow to available balance.`,
      availableBalance: newAvailable,
      escrowBalance: newEscrow
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
