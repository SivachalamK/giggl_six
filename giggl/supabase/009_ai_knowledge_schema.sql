-- 009_ai_knowledge_schema.sql: AI Planner, Seller Growth, and Support agent conversation tables & RAG knowledge base chunks

-- 1. AI KNOWLEDGE BASE CHUNKS (For vector routing / context injections)
CREATE TABLE IF NOT EXISTS ai_knowledge_base (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agent_type VARCHAR(50) CHECK (agent_type IN ('planner', 'growth', 'support')) NOT NULL,
    category VARCHAR(100) NOT NULL, -- e.g. 'tamil_marriage_traditions', 'pricing_strategy', 'razorpay_escrow_rules'
    title VARCHAR(255) NOT NULL,
    content_chunk TEXT NOT NULL,
    tags JSONB, -- list of keyword strings
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. AI CONVERSATIONS TABLE
CREATE TABLE IF NOT EXISTS ai_conversations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    agent_type VARCHAR(50) CHECK (agent_type IN ('planner', 'growth', 'support')) NOT NULL,
    title VARCHAR(255) DEFAULT 'New AI Discussion' NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. AI MESSAGES TABLE
CREATE TABLE IF NOT EXISTS ai_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    conversation_id UUID REFERENCES ai_conversations(id) ON DELETE CASCADE NOT NULL,
    sender VARCHAR(10) CHECK (sender IN ('user', 'ai')) NOT NULL,
    message_text TEXT NOT NULL,
    workflow_telemetry JSONB, -- Embedded navigation redirect objects: {"screen": "CoimbatoreCatering", "payload": {...}}
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE ai_knowledge_base ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_messages ENABLE ROW LEVEL SECURITY;

-- Select is publicly accessible for reading knowledge
CREATE POLICY "AI knowledge publicly readable" ON ai_knowledge_base FOR SELECT USING (true);

-- Conversations & Messages are secure to the owner user
CREATE POLICY "Users can manage their AI conversations" ON ai_conversations
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their AI messages" ON ai_messages
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM ai_conversations
            WHERE ai_conversations.id = ai_messages.conversation_id AND ai_conversations.user_id = auth.uid()
        )
    );
