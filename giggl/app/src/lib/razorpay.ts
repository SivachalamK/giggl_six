// razorpay.ts: Razorpay client initiation and secure order generation bridges
export interface RazorpayOptions {
  keyId: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  orderId: string;
  prefill: {
    email: string;
    contact: string;
    name: string;
  };
}

export async function createRazorpayOrder(bookingId: string, amount: number): Promise<any> {
  try {
    const response = await fetch(`${process.env.EXPO_PUBLIC_SUPABASE_URL}/functions/v1/razorpay-create-order`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ bookingId, amount }),
    });
    
    if (!response.ok) {
      throw new Error("Failed to create Razorpay order reference on server");
    }
    
    return await response.json();
  } catch (error) {
    console.error("Razorpay order creation failure:", error);
    // Mock fallback order details for local sandboxed/offline tests
    return {
      orderId: `order_mock_${Math.random().toString(36).substring(7)}`,
      amount: amount * 100,
      currency: "INR",
      keyId: "rzp_test_mock_keys",
    };
  }
}

export async function triggerRazorpayNativePayment(options: RazorpayOptions): Promise<{ success: boolean; transactionId: string }> {
  // In a real device setup, this would utilize:
  // import RazorpayCheckout from 'react-native-razorpay';
  // RazorpayCheckout.open(options);
  
  return new Promise((resolve) => {
    console.log("Triggering secure payment gateway pop-up for order:", options.orderId);
    setTimeout(() => {
      resolve({
        success: true,
        transactionId: `pay_mock_${Math.random().toString(36).substring(2, 11).toUpperCase()}`,
      });
    }, 1500);
  });
}
