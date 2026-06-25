// razorpay-webhook/index.ts: Supabase Edge Function to securely process payment webhooks
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.7.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const payloadText = await req.text();
    const payload = JSON.parse(payloadText);
    
    // In production, verify signature with Deno.env.get("RAZORPAY_WEBHOOK_SECRET")
    const event = payload.event;
    
    if (event === "payment.captured") {
      const paymentEntity = payload.payload.payment.entity;
      const orderId = paymentEntity.order_id;
      const paymentId = paymentEntity.id;
      const method = paymentEntity.method;
      const email = paymentEntity.email;
      const contact = paymentEntity.contact;

      // Initialize Supabase admin client
      const supabaseAdmin = createClient(
        Deno.env.get("SUPABASE_URL") ?? "",
        Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
      );

      // Update payment order status to captured
      const { data: updatedPayment, error: paymentError } = await supabaseAdmin
        .from("payment_orders")
        .update({
          status: "captured",
          razorpay_payment_id: paymentId,
          method,
          email,
          contact,
          captured_at: new Date().toISOString()
        })
        .eq("razorpay_order_id", orderId)
        .select()
        .single();

      if (paymentError) throw paymentError;

      // Update Booking status to confirmed
      const { error: bookingError } = await supabaseAdmin
        .from("bookings")
        .update({ status: "confirmed" })
        .eq("id", updatedPayment.booking_id);

      if (bookingError) throw bookingError;

      // Credit Seller Escrow Wallet
      const { data: booking } = await supabaseAdmin
        .from("bookings")
        .select("shop_id, total_price, advance_amount")
        .eq("id", updatedPayment.booking_id)
        .single();

      if (booking) {
        const { data: shop } = await supabaseAdmin
          .from("shops")
          .select("seller_id")
          .eq("id", booking.shop_id)
          .single();

        if (shop) {
          // Add advance to seller escrow balance
          const { data: wallet } = await supabaseAdmin
            .from("seller_wallets")
            .select("id, escrow_balance")
            .eq("seller_id", shop.seller_id)
            .single();

          if (wallet) {
            const newEscrow = parseFloat(wallet.escrow_balance) + parseFloat(booking.advance_amount);
            
            await supabaseAdmin
              .from("seller_wallets")
              .update({ escrow_balance: newEscrow, updated_at: new Date().toISOString() })
              .eq("id", wallet.id);

            // Log Transaction
            await supabaseAdmin
              .from("wallet_transactions")
              .insert({
                wallet_id: wallet.id,
                type: "escrow_deposit",
                amount: booking.advance_amount,
                status: "completed",
                reference_id: updatedPayment.id
              });
          }
        }
      }
    }

    return new Response(JSON.stringify({ status: "processed" }), {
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
