// DistrictMap.tsx: 2D responsive canvas rendering of shops, landmarks, and streets
import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import { MapPin, Navigation } from "lucide-react-native";

interface DistrictMapProps {
  districtName: string;
  buildings: any[];
  landmarks: any[];
  onSelectShop: (shopId: string) => void;
}

export function DistrictMap({ districtName, buildings, landmarks, onSelectShop }: DistrictMapProps) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.districtTitle}>{districtName.toUpperCase()} DISTRICT INTERACTIVE CANVAS</Text>
        <Text style={styles.sub}>Touch buildings to explore seller storefronts</Text>
      </View>

      <ScrollView contentContainerStyle={styles.canvas} horizontal={false}>
        <View style={styles.mapGrid}>
          {/* Landmarks Pinpoints */}
          {landmarks.map((l, idx) => (
            <View 
              key={l.id || idx} 
              style={[styles.landmarkPin, { left: `${l.x_pos}%`, top: `${l.y_pos}%` }]}
            >
              <Navigation size={12} color="#00E5FF" style={styles.rotation} />
              <Text style={styles.landmarkLabel}>{l.name}</Text>
            </View>
          ))}

          {/* Shop Buildings Pinpoints */}
          {buildings.map((b, idx) => (
            <TouchableOpacity 
              key={b.id || idx} 
              style={[
                styles.buildingNode, 
                { 
                  left: `${b.x_pos}%`, 
                  top: `${b.y_pos}%`,
                  borderColor: b.neon_glow_color || "#FF6321",
                  shadowColor: b.neon_glow_color || "#FF6321",
                }
              ]}
              onPress={() => onSelectShop(b.shop_id?.id || b.shop_id)}
            >
              <MapPin size={16} color={b.neon_glow_color || "#FF6321"} />
              <Text style={styles.buildingLabel}>{b.shop_id?.business_name || "Service Shop"}</Text>
              <Text style={styles.buildingSub}>⭐ {b.shop_id?.rating_avg || "5.0"}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 320,
    backgroundColor: "#050505",
    borderWidth: 1,
    borderColor: "#222",
    borderRadius: 24,
    overflow: "hidden",
    marginVertical: 12,
  },
  header: {
    padding: 12,
    backgroundColor: "#111",
    borderBottomWidth: 1,
    borderBottomColor: "#222",
  },
  districtTitle: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1.5,
  },
  sub: {
    color: "#666",
    fontSize: 9,
    marginTop: 2,
  },
  canvas: {
    flexGrow: 1,
  },
  mapGrid: {
    width: "100%",
    height: 260,
    position: "relative",
    backgroundColor: "#080808",
  },
  landmarkPin: {
    position: "absolute",
    flexDirection: "row",
    alignItems: "center",
    transform: [{ translateX: -10 }, { translateY: -10 }],
  },
  landmarkLabel: {
    color: "#00E5FF",
    fontSize: 8,
    fontWeight: "bold",
    marginLeft: 3,
    fontFamily: "monospace",
  },
  rotation: {
    transform: [{ rotate: "45deg" }],
  },
  buildingNode: {
    position: "absolute",
    backgroundColor: "#000",
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignItems: "center",
    transform: [{ translateX: -20 }, { translateY: -20 }],
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 6,
    elevation: 8,
  },
  buildingLabel: {
    color: "#fff",
    fontSize: 8,
    fontWeight: "bold",
  },
  buildingSub: {
    color: "#FF6321",
    fontSize: 7,
    fontWeight: "black",
    marginTop: 1,
  },
});
export default DistrictMap;
