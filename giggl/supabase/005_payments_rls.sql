-- 005_payments_rls.sql: Row-Level Security (RLS) for Razorpay orders and seller wallets

-- Enable RLS on payment and wallet tables
ALTER TABLE payment_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE seller_wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE wallet_transactions ENABLE ROW LEVEL SECURITY;

-- =========================================================================
-- 1. PAYMENT ORDERS RLS POLICIES
-- =========================================================================
-- Users can select payment orders relating to their own bookings
CREATE POLICY "Users can view relevant payment orders"
ON payment_orders FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM bookings
    WHERE bookings.id = booking_id AND (
      bookings.customer_id = auth.uid() OR
      EXISTS (
        SELECT 1 FROM shops
        WHERE shops.id = bookings.shop_id AND shops.seller_id = auth.uid()
      )
    )
  )
);

-- Client side can create a payment order reference during checkouts
CREATE POLICY "Customers can log payment orders"
ON payment_orders FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM bookings
    WHERE bookings.id = booking_id AND bookings.customer_id = auth.uid()
  )
);

-- =========================================================================
-- 2. SELLER WALLETS RLS POLICIES
-- =========================================================================
-- Only the owner seller can view their wallet balance. No client-side direct writes!
CREATE POLICY "Sellers can view their own wallet"
ON seller_wallets FOR SELECT
USING (seller_id = auth.uid());

-- =========================================================================
-- 3. WALLET TRANSACTIONS RLS POLICIES
-- =========================================================================
-- Only the owner seller can view their transaction logs. No client-side direct writes!
CREATE POLICY "Sellers can view their own transactions"
ON wallet_transactions FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM seller_wallets
    WHERE seller_wallets.id = wallet_id AND seller_wallets.seller_id = auth.uid()
  )
);
