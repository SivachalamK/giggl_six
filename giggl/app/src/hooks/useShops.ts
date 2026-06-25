// useShops.ts: Fetches shop catalogs, search filter parameters, and package offerings
import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { Shop, ServicePackage } from "../types/database";

export function useShops(districtId?: string, serviceTypeId?: string) {
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchShops() {
      setLoading(true);
      setError(null);
      try {
        let query = supabase
          .from("shops")
          .select("*")
          .eq("is_approved", true);

        if (districtId) {
          query = query.eq("district_id", districtId);
        }
        if (serviceTypeId) {
          query = query.eq("service_type_id", serviceTypeId);
        }

        const { data, error: fetchError } = await query;
        if (fetchError) throw fetchError;

        setShops(data as Shop[]);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchShops();
  }, [districtId, serviceTypeId]);

  return { shops, loading, error };
}

export function useShopDetails(shopId: string) {
  const [shop, setShop] = useState<Shop | null>(null);
  const [packages, setPackages] = useState<ServicePackage[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function fetchDetails() {
      if (!shopId) return;
      setLoading(true);
      try {
        const { data: shopData } = await supabase
          .from("shops")
          .select("*")
          .eq("id", shopId)
          .single();

        const { data: pkgData } = await supabase
          .from("service_packages")
          .select("*")
          .eq("shop_id", shopId);

        setShop(shopData);
        setPackages(pkgData || []);
      } catch (err) {
        console.error("Failed loading shop deep specifications:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchDetails();
  }, [shopId]);

  return { shop, packages, loading };
}
