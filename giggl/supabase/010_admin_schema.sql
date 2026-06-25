-- 010_admin_schema.sql: Administrative tickets, audit logs, and seller shop onboarding approval processes

-- 1. SUPPORT TICKETS TABLE (Phase 6)
CREATE TABLE IF NOT EXISTS support_tickets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    subject VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    priority VARCHAR(50) CHECK (priority IN ('low', 'medium', 'high', 'critical')) DEFAULT 'low' NOT NULL,
    status VARCHAR(50) CHECK (status IN ('open', 'in_progress', 'resolved', 'closed')) DEFAULT 'open' NOT NULL,
    assigned_admin_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. ADMINISTRATIVE ONBOARDING REVIEW DETAILS
CREATE TABLE IF NOT EXISTS shop_approvals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shop_id UUID REFERENCES shops(id) ON DELETE CASCADE UNIQUE NOT NULL,
    reviewer_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    notes TEXT,
    status VARCHAR(50) CHECK (status IN ('approved', 'rejected', 'pending')) DEFAULT 'pending' NOT NULL,
    reviewed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. SECURE SYSTEM AUDIT LOGS (Irreversible logger)
CREATE TABLE IF NOT EXISTS admin_audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    admin_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    action VARCHAR(255) NOT NULL, -- e.g. 'APPROVE_SHOP', 'BAN_USER', 'REFUND_TRANSACTION'
    target_table VARCHAR(100) NOT NULL,
    target_id UUID NOT NULL,
    details TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE shop_approvals ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_audit_logs ENABLE ROW LEVEL SECURITY;

-- =========================================================================
-- RLS POLICIES FOR ADMIN TOOLS
-- =========================================================================

-- Support ticket security: Customers can view/update their own ticket, admins can access everything
CREATE POLICY "Users can manage their own support tickets" ON support_tickets
    FOR ALL USING (
        user_id = auth.uid() OR
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Onboarding reviews & audit logs: Strictly visible to system administrators ONLY
CREATE POLICY "Only admins can manage shop approvals" ON shop_approvals
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "Only admins can view system audit logs" ON admin_audit_logs
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );
