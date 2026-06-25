// useBookings.ts: Tracks pending appointments, secures calendars, and fetches schedules
import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { Booking } from "../types/database";

export function useBookings(userId: string, role: 'customer' | 'seller') {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  async function fetchBookings() {
    if (!userId) return;
    setLoading(true);
    try {
      let query = supabase.from("bookings").select("*, shop_id (business_name, logo_url)");
      
      if (role === 'customer') {
        query = query.eq("customer_id", userId);
      } else {
        // Find bookings matching the seller's shops
        const { data: sellerShops } = await supabase
          .from("shops")
          .select("id")
          .eq("seller_id", userId);
        
        if (sellerShops && sellerShops.length > 0) {
          query = query.in("shop_id", sellerShops.map(s => s.id));
        } else {
          setBookings([]);
          setLoading(false);
          return;
        }
      }

      const { data, error } = await query.order("event_date", { ascending: true });
      if (error) throw error;
      setBookings(data || []);
    } catch (err) {
      console.error("Failed loading booking calendars:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchBookings();
  }, [userId, role]);

  return { bookings, loading, refresh: fetchBookings };
}

export function useCreateBooking() {
  const [submitting, setSubmitting] = useState(false);

  async function bookEvent(bookingData: {
    customerId: string;
    shopId: string;
    packageId: string;
    eventDate: string;
    totalPrice: number;
    advanceAmount: number;
  }) {
    setSubmitting(true);
    try {
      const { data, error } = await supabase
        .from("bookings")
        .insert({
          customer_id: bookingData.customerId,
          shop_id: bookingData.shopId,
          package_id: bookingData.packageId,
          event_date: bookingData.eventDate,
          total_price: bookingData.totalPrice,
          advance_amount: bookingData.advanceAmount,
          status: 'pending'
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (err) {
      console.error("Booking generation failed:", err);
      return null;
    } finally {
      setSubmitting(false);
    }
  }

  return { bookEvent, submitting };
}
