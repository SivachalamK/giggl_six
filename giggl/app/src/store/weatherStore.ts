// weatherStore.ts: Zustand state manager tracking forecast caches and rain alerts
import { create } from "zustand";
import { WeatherData, fetchDistrictWeatherForecast } from "../lib/openMeteo";

interface WeatherState {
  eventDate: string;
  forecasts: Record<string, WeatherData>; // keyed by districtId_date
  isLoading: boolean;
  setEventDate: (date: string) => void;
  loadForecast: (districtId: string, date: string) => Promise<WeatherData>;
}

export const useWeatherStore = create<WeatherState>((set, get) => ({
  eventDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days in advance
  forecasts: {},
  isLoading: false,
  setEventDate: (eventDate) => set({ eventDate }),
  loadForecast: async (districtId, date) => {
    const key = `${districtId}_${date}`;
    const cached = get().forecasts[key];
    if (cached) return cached;

    set({ isLoading: true });
    try {
      const data = await fetchDistrictWeatherForecast(districtId, date);
      set((state) => ({
        forecasts: { ...state.forecasts, [key]: data },
        isLoading: false,
      }));
      return data;
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },
}));
export default useWeatherStore;
