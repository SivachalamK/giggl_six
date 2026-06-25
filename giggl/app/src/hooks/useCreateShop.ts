// useCreateShop.ts: Secure shop registration, photo uploading, and pricing packages configuration
import { useState } from "react";
import { supabase } from "../lib/supabase";

export function useCreateShop() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function registerShop(shopPayload: {
    sellerId: string;
    businessName: string;
    districtId: string;
    serviceTypeId: string;
    description: string;
    address: string;
    frameTier: 'silver' | 'gold' | 'platinum';
  }, packages: Array<{ name: string; description: string; price: number; unit: string }>) {
    setIsSubmitting(true);
    setError(null);

    try {
      // 1. Generate slug
      const slug = `${shopPayload.businessName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Math.floor(1000 + Math.random() * 9000)}`;

      // 2. Insert shop building reference (unapproved by default)
      const { data: shop, error: shopError } = await supabase
        .from("shops")
        .insert({
          seller_id: shopPayload.sellerId,
          business_name: shopPayload.businessName,
          slug,
          district_id: shopPayload.districtId,
          service_type_id: shopPayload.serviceTypeId,
          description: shopPayload.description,
          address: shopPayload.address,
          frame_tier: shopPayload.frameTier,
          is_approved: false
        })
        .select()
        .single();

      if (shopError) throw shopError;

      // 3. Register standard pricing packages
      if (packages.length > 0) {
        const pkgData = packages.map(p => ({
          shop_id: shop.id,
          name: p.name,
          description: p.description,
          price: p.price,
          unit: p.unit
        }));

        const { error: pkgError } = await supabase
          .from("service_packages")
          .insert(pkgData);

        if (pkgError) throw pkgError;
      }

      // 4. Create default building node placement on 2D maps
      await supabase
        .from("shop_buildings")
        .insert({
          shop_id: shop.id,
          district_id: shopPayload.districtId,
          x_pos: 20 + Math.random() * 60,
          y_pos: 20 + Math.random() * 60,
          building_sprite: shopPayload.frameTier === "platinum" ? "neon_palace" : "shop_basic",
          neon_glow_color: shopPayload.frameTier === "platinum" ? "#FF6321" : "#888888",
        });

      return shop;

    } catch (err: any) {
      setError(err.message);
      return null;
    } finally {
      setIsSubmitting(false);
    }
  }

  return { registerShop, isSubmitting, error };
}
export default useCreateShop;
