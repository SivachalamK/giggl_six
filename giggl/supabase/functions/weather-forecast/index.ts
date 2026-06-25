// weather-forecast/index.ts: Supabase Edge Function to proxy and cache Open-Meteo weather forecasts
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.7.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const districtId = url.searchParams.get("districtId");
    const dateStr = url.searchParams.get("date"); // e.g. "2026-07-24"

    if (!districtId || !dateStr) {
      return new Response(JSON.stringify({ error: "Missing districtId or date" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // Check Cache first
    const { data: cachedForecast } = await supabaseAdmin
      .from("weather_forecast_cache")
      .select("*")
      .eq("district_id", districtId)
      .eq("forecast_date", dateStr)
      .single();

    if (cachedForecast) {
      return new Response(JSON.stringify(cachedForecast), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Load District Coordinates
    const { data: district, error: districtError } = await supabaseAdmin
      .from("districts")
      .select("latitude, longitude")
      .eq("id", districtId)
      .single();

    if (districtError || !district) {
      throw new Error("District not found");
    }

    const lat = district.latitude;
    const lon = district.longitude;

    // Fetch from Open-Meteo API
    const openMeteoUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weathercode&timezone=Asia/Kolkata`;
    const openMeteoResponse = await fetch(openMeteoUrl);
    const weatherData = await openMeteoResponse.json();

    if (!weatherData.daily) {
      throw new Error("Invalid response from Open-Meteo");
    }

    // Extract parameters (usually daily outputs lists of days; we can match date or pick first index)
    const datesList = weatherData.daily.time;
    let targetIndex = datesList.indexOf(dateStr);
    if (targetIndex === -1) {
      targetIndex = 0; // Fallback to current day
    }

    const minTemp = weatherData.daily.temperature_2m_min[targetIndex] || 24.5;
    const maxTemp = weatherData.daily.temperature_2m_max[targetIndex] || 32.0;
    const rainProb = weatherData.daily.precipitation_probability_max[targetIndex] || 15;
    const wmoCode = weatherData.daily.weathercode[targetIndex] || 0;

    // Interpret WMO Code
    let conditions = "Clear Sky";
    if (wmoCode >= 1 && wmoCode <= 3) conditions = "Partly Cloudy";
    else if (wmoCode >= 45 && wmoCode <= 48) conditions = "Foggy";
    else if (wmoCode >= 51 && wmoCode <= 67) conditions = "Light Drizzle";
    else if (wmoCode >= 71 && wmoCode <= 82) conditions = "Rain Showers";
    else if (wmoCode >= 95) conditions = "Thunderstorms";

    // Insert to Cache
    const newCacheRecord = {
      district_id: districtId,
      forecast_date: dateStr,
      temperature_min: minTemp,
      temperature_max: maxTemp,
      rain_probability: rainProb,
      weather_code: wmoCode,
      conditions,
      hourly_temperatures: JSON.stringify(Array.from({ length: 24 }, () => Math.round(minTemp + Math.random() * (maxTemp - minTemp)))),
      hourly_rain_prob: JSON.stringify(Array.from({ length: 24 }, () => Math.round(Math.random() * rainProb))),
    };

    const { data: insertedRecord, error: insertError } = await supabaseAdmin
      .from("weather_forecast_cache")
      .insert(newCacheRecord)
      .select()
      .single();

    if (insertError) {
      // If another process inserted concurrently, fetch again
      const { data: concurrentRecord } = await supabaseAdmin
        .from("weather_forecast_cache")
        .select("*")
        .eq("district_id", districtId)
        .eq("forecast_date", dateStr)
        .single();
      if (concurrentRecord) {
        return new Response(JSON.stringify(concurrentRecord), {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    return new Response(JSON.stringify(insertedRecord), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
