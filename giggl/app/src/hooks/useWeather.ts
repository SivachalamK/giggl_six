// useWeather.ts: Loads real-time environmental details of active region nodes
import { useState, useEffect } from "react";
import { useWeatherStore } from "../store/weatherStore";
import { WeatherData } from "../lib/openMeteo";

export function useWeather(districtId: string) {
  const { eventDate, loadForecast } = useWeatherStore();
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [warning, setWarning] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      if (!districtId || !eventDate) return;
      setLoading(true);
      setWarning(null);
      try {
        const data = await loadForecast(districtId, eventDate);
        setWeather(data);

        // Check rainfall warnings for standard Coimbatore/Chennai outdoor halls
        if (data.rainProbability >= 70) {
          setWarning("⚠️ CRITICAL MONSOON RISK: 70%+ chance of downpours. High priority to switch to indoor wedding arrangements.");
        } else if (data.rainProbability >= 40) {
          setWarning("⚡ MODERATE RAIN CHANCE: Consider choosing a water-resistant canopy.");
        }
      } catch (err) {
        console.error("Failed loading climatic reports:", err);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [districtId, eventDate]);

  return { weather, loading, warning };
}
export default useWeather;
