-- 006_media_engagement_schema.sql: Portfolio photos, promotional videos, reels, and user interaction mechanics

-- 1. SHOP MEDIA TABLE (Unified photos, videos, and reels)
CREATE TABLE IF NOT EXISTS shop_media (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shop_id UUID REFERENCES shops(id) ON DELETE CASCADE NOT NULL,
    media_type VARCHAR(50) CHECK (media_type IN ('photo', 'video', 'reel')) NOT NULL,
    url TEXT NOT NULL,
    thumbnail_url TEXT,
    caption TEXT,
    duration NUMERIC(6, 2), -- For videos and reels (in seconds)
    likes_count INT DEFAULT 0 NOT NULL CHECK (likes_count >= 0),
    views_count INT DEFAULT 0 NOT NULL CHECK (views_count >= 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. MEDIA LIKES TABLE (Prevents duplicate liking)
CREATE TABLE IF NOT EXISTS media_likes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    media_id UUID REFERENCES shop_media(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE (media_id, user_id)
);

-- 3. MEDIA COMMENTS TABLE (For social reels/videos)
CREATE TABLE IF NOT EXISTS media_comments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    media_id UUID REFERENCES shop_media(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    comment_text TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. MEDIA VIEWS LOG TABLE (Stops raw view counting spam)
CREATE TABLE IF NOT EXISTS media_views (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    media_id UUID REFERENCES shop_media(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    ip_address VARCHAR(45),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE shop_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE media_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE media_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE media_views ENABLE ROW LEVEL SECURITY;

-- =========================================================================
-- RLS POLICIES FOR MEDIA ENGAGEMENTS
-- =========================================================================

-- SELECT policies: Anyone can view media files, likes, and comments
CREATE POLICY "Media is publicly readable" ON shop_media FOR SELECT USING (true);
CREATE POLICY "Likes are publicly readable" ON media_likes FOR SELECT USING (true);
CREATE POLICY "Comments are publicly readable" ON media_comments FOR SELECT USING (true);

-- INSERT policies: Authenticated sellers can upload media, users can interact
CREATE POLICY "Sellers can manage media" ON shop_media
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM shops 
            WHERE id = shop_media.shop_id AND seller_id = auth.uid()
        )
    );

CREATE POLICY "Authenticated users can like media" ON media_likes
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Authenticated users can unlike media" ON media_likes
    FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Authenticated users can comment" ON media_comments
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Authenticated users can delete comments" ON media_comments
    FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Any user can trigger a view" ON media_views
    FOR INSERT WITH CHECK (true);
