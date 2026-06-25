-- 004_payments_schema.sql: Razorpay orders, escrows, and seller wallets schema

-- 1. PAYMENT ORDERS TABLE (Razorpay transactions)
CREATE TABLE IF NOT EXISTS payment_orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id UUID REFERENCES bookings(id) ON DELETE CASCADE NOT NULL,
    razorpay_order_id VARCHAR(255) UNIQUE NOT NULL,
    razorpay_payment_id VARCHAR(255) UNIQUE,
    razorpay_signature VARCHAR(255),
    amount NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
    currency VARCHAR(10) DEFAULT 'INR' NOT NULL,
    status VARCHAR(50) CHECK (status IN ('created', 'captured', 'failed', 'refunded')) DEFAULT 'created' NOT NULL,
    method VARCHAR(50), -- card, upi, netbanking
    email VARCHAR(255),
    contact VARCHAR(50),
    captured_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. SELLER WALLETS TABLE (Balances, escrow levels)
CREATE TABLE IF NOT EXISTS seller_wallets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    seller_id UUID REFERENCES profiles(id) ON DELETE CASCADE UNIQUE NOT NULL,
    available_balance NUMERIC(10, 2) DEFAULT 0.00 NOT NULL CHECK (available_balance >= 0),
    escrow_balance NUMERIC(10, 2) DEFAULT 0.00 NOT NULL CHECK (escrow_balance >= 0),
    razorpay_linked_account_id VARCHAR(255), -- Route payout identifier
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. WALLET TRANSACTIONS LOG TABLE
CREATE TABLE IF NOT EXISTS wallet_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    wallet_id UUID REFERENCES seller_wallets(id) ON DELETE CASCADE NOT NULL,
    type VARCHAR(50) CHECK (type IN ('escrow_deposit', 'escrow_release', 'escrow_forfeit', 'payout')) NOT NULL,
    amount NUMERIC(10, 2) NOT NULL,
    status VARCHAR(50) CHECK (status IN ('pending', 'completed', 'failed')) DEFAULT 'pending' NOT NULL,
    reference_id UUID, -- Links to payment_orders or bookings
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Trigger to automatically create a seller wallet when a profile with role='seller' is created
CREATE OR REPLACE FUNCTION public.create_wallet_for_seller()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.role = 'seller' THEN
        INSERT INTO public.seller_wallets (seller_id, available_balance, escrow_balance)
        VALUES (NEW.id, 0.00, 0.00)
        ON CONFLICT (seller_id) DO NOTHING;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_seller_profile_created
    AFTER INSERT ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.create_wallet_for_seller();
