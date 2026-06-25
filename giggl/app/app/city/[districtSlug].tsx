// [districtSlug].tsx: Triggers animated bus travel transitions prior to displaying 2D regional map coordinates
import React, { useState } from "react";
import { View, StyleSheet, Text, TouchableOpacity } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { BusAnimation } from "../../src/components/city/BusAnimation";
import { DistrictMap } from "../../src/components/city/DistrictMap";
import { useCityLayout } from "../../src/hooks/useCityLayout";
import { ArrowLeft } from "lucide-react-native";

export default function DistrictMapRoute() {
  const { districtSlug, id, name } = useLocalSearchParams<{ districtSlug: string; id: string; name: string }>();
  const [isTraveling, setIsTraveling] = useState(true);

  const districtId = id || "dist_cbe_123";
  const districtName = name || "Coimbatore";

  const { buildings, landmarks, loading } = useCityLayout(districtId);

  if (isTraveling) {
    return (
      <BusAnimation 
        sourceDistrict="GIGGL DEPOT"
        destinationDistrict={districtName}
        onComplete={() => {
          setIsTraveling(false);
        }}
      />
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.topBanner}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <ArrowLeft size={14} color="#fff" />
          <Text style={styles.backText}>LEAVE REGION</Text>
        </TouchableOpacity>
        <Text style={styles.bannerTitle}>{districtName.toUpperCase()} STREETS MAP</Text>
      </View>

      {loading ? (
        <Text style={styles.loading}>Plotting map nodes...</Text>
      ) : (
        <DistrictMap 
          districtName={districtName}
          buildings={buildings}
          landmarks={landmarks}
          onSelectShop={(shopId) => {
            router.push({ pathname: "shop/[id]", params: { id: shopId } });
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#050505",
    padding: 16,
  },
  topBanner: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#111",
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#222",
  },
  backText: {
    color: "#fff",
    fontSize: 8,
    fontWeight: "bold",
    marginLeft: 4,
  },
  bannerTitle: {
    color: "#FF6321",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1,
  },
  loading: {
    color: "#666",
    fontSize: 10,
    textAlign: "center",
    marginTop: 40,
  },
});
export { DistrictMapRoute };
