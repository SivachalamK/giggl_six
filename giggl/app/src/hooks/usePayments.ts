// usePayments.ts: Integrates Razorpay checkout flows and payment order log inserts
import { useState } from "react";
import { supabase } from "../lib/supabase";
import { createRazorpayOrder, triggerRazorpayNativePayment } from "../lib/razorpay";

export function usePayments() {
  const [isPaying, setIsPaying] = useState(false);

  async function initiateBookingAdvancePayment(bookingId: string, advanceAmount: number, customerEmail: string) {
    setIsPaying(true);
    try {
      // 1. Create order on server
      const order = await createRazorpayOrder(bookingId, advanceAmount);

      // 2. Insert payment order reference into database as 'created'
      const { data: paymentRecord, error: insertError } = await supabase
        .from("payment_orders")
        .insert({
          booking_id: bookingId,
          razorpay_order_id: order.orderId,
          amount: advanceAmount,
          currency: "INR",
          status: "created"
        })
        .select()
        .single();

      if (insertError) throw insertError;

      // 3. Trigger Razorpay pop-up gateway
      const paymentResult = await triggerRazorpayNativePayment({
        keyId: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "Giggl Payments",
        description: "Booking Security Deposit",
        orderId: order.orderId,
        prefill: {
          email: customerEmail,
          contact: "9445123456",
          name: "Giggl Customer"
        }
      });

      if (paymentResult.success) {
        // 4. Update order to 'captured' (Mock webhook effect on device)
        await supabase
          .from("payment_orders")
          .update({
            status: "captured",
            razorpay_payment_id: paymentResult.transactionId,
            captured_at: new Date().toISOString()
          })
          .eq("id", paymentRecord.id);

        // 5. Update booking status to confirmed
        await supabase
          .from("bookings")
          .update({ status: "confirmed" })
          .eq("id", bookingId);

        setIsPaying(false);
        return { success: true, transactionId: paymentResult.transactionId };
      }

      setIsPaying(false);
      return { success: false, error: "Payment failed during execution" };

    } catch (err: any) {
      console.error("Payment initiation failure:", err);
      setIsPaying(false);
      return { success: false, error: err.message };
    }
  }

  return { initiateBookingAdvancePayment, isPaying };
}
export default usePayments;
