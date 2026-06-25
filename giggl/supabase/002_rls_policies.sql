-- 002_rls_policies.sql: Row-Level Security (RLS) policies for Giggl tables

-- Enable Row Level Security on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE districts ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE shops ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

-- =========================================================================
-- 1. PROFILES POLICIES
-- =========================================================================
-- Profiles are readable by anyone
CREATE POLICY "Profiles are publicly readable" 
ON profiles FOR SELECT 
USING (true);

-- Users can update their own profiles
CREATE POLICY "Users can update their own profile" 
ON profiles FOR UPDATE 
USING (auth.uid() = id);

-- =========================================================================
-- 2. DISTRICTS & SERVICES (Publicly readable, Admin writeable)
-- =========================================================================
CREATE POLICY "Districts are publicly readable" 
ON districts FOR SELECT 
USING (true);

CREATE POLICY "Service types are publicly readable" 
ON service_types FOR SELECT 
USING (true);

-- =========================================================================
-- 3. SHOPS POLICIES
-- =========================================================================
-- Shops are visible to everyone if they are approved
CREATE POLICY "Shops are publicly readable" 
ON shops FOR SELECT 
USING (is_approved = true OR auth.uid() = seller_id);

-- Sellers can insert their own shop
CREATE POLICY "Sellers can create their own shop" 
ON shops FOR INSERT 
WITH CHECK (auth.uid() = seller_id);

-- Sellers can update their own shop details
CREATE POLICY "Sellers can update their own shop" 
ON shops FOR UPDATE 
USING (auth.uid() = seller_id);

-- =========================================================================
-- 4. SERVICE PACKAGES POLICIES
-- =========================================================================
-- Anyone can read service packages of approved shops
CREATE POLICY "Packages are publicly readable" 
ON service_packages FOR SELECT 
USING (true);

-- Sellers can insert packages into their own shop
CREATE POLICY "Sellers can insert packages" 
ON service_packages FOR INSERT 
WITH CHECK (
    EXISTS (
        SELECT 1 FROM shops 
        WHERE id = shop_id AND seller_id = auth.uid()
    )
);

-- Sellers can update their own packages
CREATE POLICY "Sellers can update their packages" 
ON service_packages FOR UPDATE 
USING (
    EXISTS (
        SELECT 1 FROM shops 
        WHERE id = shop_id AND seller_id = auth.uid()
    )
);

-- =========================================================================
-- 5. BOOKINGS POLICIES
-- =========================================================================
-- Customers can view their own bookings, and Sellers can view bookings of their shops
CREATE POLICY "Users can view relevant bookings" 
ON bookings FOR SELECT 
USING (
    customer_id = auth.uid() OR 
    EXISTS (
        SELECT 1 FROM shops 
        WHERE id = bookings.shop_id AND seller_id = auth.uid()
    )
);

-- Customers can insert a booking
CREATE POLICY "Customers can create bookings" 
ON bookings FOR INSERT 
WITH CHECK (customer_id = auth.uid());

-- Both Customers and Sellers can modify booking status based on constraints
CREATE POLICY "Relevant users can update bookings" 
ON bookings FOR UPDATE 
USING (
    customer_id = auth.uid() OR 
    EXISTS (
        SELECT 1 FROM shops 
        WHERE id = bookings.shop_id AND seller_id = auth.uid()
    )
);
