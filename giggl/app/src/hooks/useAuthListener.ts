// useAuthListener.ts: Listens to Supabase Auth status changes and maps profile states
import { useEffect } from "react";
import { supabase } from "../lib/supabase";
import { useAuthStore } from "../store/authStore";
import { Profile } from "../types/database";

export function useAuthListener() {
  const { setUser, setSessionToken, setIsLoading } = useAuthStore();

  useEffect(() => {
    // 1. Check initial active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setSessionToken(session.access_token);
        fetchProfile(session.user.id);
      } else {
        setIsLoading(false);
      }
    });

    // 2. Listen to Auth events
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session) {
        setSessionToken(session.access_token);
        fetchProfile(session.user.id);
      } else {
        setUser(null);
        setSessionToken(null);
        setIsLoading(false);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  async function fetchProfile(userId: string) {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();

      if (error) throw error;
      
      setUser({
        id: data.id,
        fullName: data.full_name,
        email: data.email,
        role: data.role,
        avatarUrl: data.avatar_url,
        createdAt: data.created_at,
      });
    } catch (err) {
      console.error("Failed to fetch profile details on auth sync:", err);
    } finally {
      setIsLoading(false);
    }
  }
}
export default useAuthListener;
