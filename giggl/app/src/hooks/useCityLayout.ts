// useCityLayout.ts: Fetches shop buildings placements, coordinates grid nodes, and landmarks
import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";

export function useCityLayout(districtId: string) {
  const [buildings, setBuildings] = useState<any[]>([]);
  const [landmarks, setLandmarks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadLayout() {
    if (!districtId) return;
    setLoading(true);
    try {
      const { data: bldgs } = await supabase
        .from("shop_buildings")
        .select("*, shop_id (business_name, rating_avg, logo_url, frame_tier)")
        .eq("district_id", districtId);

      const { data: lndmrks } = await supabase
        .from("district_landmarks")
        .select("*")
        .eq("district_id", districtId);

      setBuildings(bldgs || []);
      setLandmarks(lndmrks || []);
    } catch (err) {
      console.error("Failed fetching regional canvas layout vectors:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLayout();
  }, [districtId]);

  return { buildings, landmarks, loading, refresh: loadLayout };
}
export default useCityLayout;
