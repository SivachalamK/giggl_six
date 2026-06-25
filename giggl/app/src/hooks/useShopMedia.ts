// useShopMedia.ts: Handles portfolio photo assets, 4K streaming promo video lists, and reels
import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { ShopMedia } from "../types/database";

export function useShopMedia(shopId: string) {
  const [media, setMedia] = useState<ShopMedia[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadMedia() {
    if (!shopId) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("shop_media")
        .select("*")
        .eq("shop_id", shopId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setMedia(data || []);
    } catch (err) {
      console.error("Failed fetching shop portfolio media catalogs:", err);
    } finally {
      setLoading(false);
    }
  }

  async function likeMediaItem(mediaId: string, userId: string) {
    try {
      // Check if already liked
      const { data: existingLike } = await supabase
        .from("media_likes")
        .select("id")
        .eq("media_id", mediaId)
        .eq("user_id", userId)
        .single();

      if (existingLike) {
        // Unlike
        await supabase
          .from("media_likes")
          .delete()
          .eq("id", existingLike.id);

        // Decrement like count
        const currentItem = media.find(m => m.id === mediaId);
        if (currentItem) {
          const newLikes = Math.max(0, currentItem.likesCount - 1);
          await supabase.from("shop_media").update({ likes_count: newLikes }).eq("id", mediaId);
        }
      } else {
        // Like
        await supabase
          .from("media_likes")
          .insert({ media_id: mediaId, user_id: userId });

        // Increment like count
        const currentItem = media.find(m => m.id === mediaId);
        if (currentItem) {
          const newLikes = currentItem.likesCount + 1;
          await supabase.from("shop_media").update({ likes_count: newLikes }).eq("id", mediaId);
        }
      }
      
      await loadMedia();
    } catch (err) {
      console.error("Error toggling like status:", err);
    }
  }

  async function registerMediaView(mediaId: string, userId?: string) {
    try {
      await supabase
        .from("media_views")
        .insert({ media_id: mediaId, user_id: userId || null });

      const currentItem = media.find(m => m.id === mediaId);
      if (currentItem) {
        await supabase.from("shop_media").update({ views_count: currentItem.viewsCount + 1 }).eq("id", mediaId);
      }
    } catch (err) {
      console.error("Error logging media engagement view:", err);
    }
  }

  useEffect(() => {
    loadMedia();
  }, [shopId]);

  return { media, loading, likeMediaItem, registerMediaView, refresh: loadMedia };
}
export default useShopMedia;
