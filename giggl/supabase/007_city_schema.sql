-- 007_city_schema.sql: 2D map node coordinates, shop buildings, and transit paths for physical simulations

-- 1. DISTRICT LANDMARKS TABLE (Positions of towns or central streets)
CREATE TABLE IF NOT EXISTS district_landmarks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    district_id UUID REFERENCES districts(id) ON DELETE CASCADE NOT NULL,
    name VARCHAR(255) NOT NULL,
    x_pos NUMERIC(6, 2) NOT NULL, -- normalized relative 2D coordinate on Skia Canvas [0-100]
    y_pos NUMERIC(6, 2) NOT NULL, -- normalized relative 2D coordinate on Skia Canvas [0-100]
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. SHOP MAP BUILDINGS TABLE (Positions and visual themes of seller shops on the map)
CREATE TABLE IF NOT EXISTS shop_buildings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shop_id UUID REFERENCES shops(id) ON DELETE CASCADE UNIQUE NOT NULL,
    district_id UUID REFERENCES districts(id) ON DELETE CASCADE NOT NULL,
    x_pos NUMERIC(6, 2) NOT NULL, -- normalized position [0-100]
    y_pos NUMERIC(6, 2) NOT NULL, -- normalized position [0-100]
    building_sprite VARCHAR(100) DEFAULT 'shop_basic' NOT NULL, -- style identifier
    neon_glow_color VARCHAR(30) DEFAULT '#FF6321' NOT NULL, -- customization
    floor_count INT DEFAULT 1 NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. TRANSIT BUS STATIONS & ROUTES TABLE (Defines paths the bus takes when traveling)
CREATE TABLE IF NOT EXISTS bus_routes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    source_district_id UUID REFERENCES districts(id) ON DELETE CASCADE NOT NULL,
    destination_district_id UUID REFERENCES districts(id) ON DELETE CASCADE NOT NULL,
    transit_path JSONB NOT NULL, -- Array of waypoint objects: [{"x": 10, "y": 20}, ...]
    estimated_seconds INT DEFAULT 3 NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE (source_district_id, destination_district_id)
);

-- Enable RLS
ALTER TABLE district_landmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE shop_buildings ENABLE ROW LEVEL SECURITY;
ALTER TABLE bus_routes ENABLE ROW LEVEL SECURITY;

-- Select is publicly accessible for map rendering
CREATE POLICY "Landmarks publicly viewable" ON district_landmarks FOR SELECT USING (true);
CREATE POLICY "Buildings publicly viewable" ON shop_buildings FOR SELECT USING (true);
CREATE POLICY "Bus routes publicly viewable" ON bus_routes FOR SELECT USING (true);

-- Sellers can customize their map building representation
CREATE POLICY "Sellers can configure their map building" ON shop_buildings
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM shops 
            WHERE id = shop_buildings.shop_id AND seller_id = auth.uid()
        )
    );
