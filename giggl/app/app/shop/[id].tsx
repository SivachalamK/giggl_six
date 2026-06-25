// [id].tsx: Expo Router route details loading specific vendor catalogs
import React from "react";
import { useLocalSearchParams, router } from "expo-router";
import { ShopDetailScreen } from "../../src/screens/customer/ShopDetailScreen";
import { useAuthStore } from "../../src/store/authStore";

export default function ShopDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuthStore();

  if (!id || !user) return null;

  return (
    <ShopDetailScreen 
      shopId={id} 
      userId={user.id}
      onBack={() => {
        router.back();
      }}
      onNavigateToPayment={(bookingId, amount) => {
        router.push({
          pathname: "booking/[id]/payment",
          params: { id: bookingId, amount }
        });
      }}
    />
  );
}
export { ShopDetailRoute };
