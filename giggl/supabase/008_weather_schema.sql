-- 008_weather_schema.sql: Weather forecasting and cache records (proxies Open-Meteo)

-- 1. WEATHER FORECAST CACHE TABLE (Avoids duplicate external API requests)
CREATE TABLE IF NOT EXISTS weather_forecast_cache (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    district_id UUID REFERENCES districts(id) ON DELETE CASCADE NOT NULL,
    forecast_date DATE NOT NULL,
    temperature_min NUMERIC(4, 1) NOT NULL,
    temperature_max NUMERIC(4, 1) NOT NULL,
    rain_probability INT CHECK (rain_probability >= 0 AND rain_probability <= 100) NOT NULL,
    weather_code INT NOT NULL, -- WMO Weather interpretation code
    conditions VARCHAR(100) NOT NULL, -- e.g., 'Sunny', 'Heavy Rain'
    hourly_temperatures JSONB, -- list of 24 temperature data points
    hourly_rain_prob JSONB, -- list of 24 rain probability percentage levels
    cached_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE (district_id, forecast_date)
);

-- 2. ENVIRONMENTAL VENUE ALERT WARNINGS (For outdoor Tamil wedding setups, monsoons, etc.)
CREATE TABLE IF NOT EXISTS weather_alerts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    district_id UUID REFERENCES districts(id) ON DELETE CASCADE NOT NULL,
    alert_type VARCHAR(100) CHECK (alert_type IN ('monsoon', 'heatwave', 'cyclone', 'clear_sky')) NOT NULL,
    severity VARCHAR(50) CHECK (severity IN ('info', 'warning', 'critical')) DEFAULT 'info' NOT NULL,
    message TEXT NOT NULL,
    starts_at TIMESTAMP WITH TIME ZONE NOT NULL,
    ends_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE weather_forecast_cache ENABLE ROW LEVEL SECURITY;
ALTER TABLE weather_alerts ENABLE ROW LEVEL SECURITY;

-- Allow public read access to forecast cache and alert lists
CREATE POLICY "Weather forecasts publicly viewable" ON weather_forecast_cache FOR SELECT USING (true);
CREATE POLICY "Weather alerts publicly viewable" ON weather_alerts FOR SELECT USING (true);
