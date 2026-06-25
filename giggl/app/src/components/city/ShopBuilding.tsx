// ShopBuilding.tsx: 2D building nodes with customizable neon glows reflecting rent frame tier levels
import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Sparkles, Trophy } from "lucide-react-native";

interface ShopBuildingProps {
  businessName: string;
  tier: 'silver' | 'gold' | 'platinum';
  glowColor?: string;
}

export function ShopBuilding({ businessName, tier, glowColor = "#FF6321" }: ShopBuildingProps) {
  const isPremium = tier === 'platinum' || tier === 'gold';

  return (
    <View style={[styles.building, { borderColor: glowColor }]}>
      <View style={[styles.glowLayer, { backgroundColor: glowColor }]} />
      
      <View style={styles.shopMeta}>
        {isPremium ? (
          <View style={styles.tierBadge}>
            <Trophy size={8} color="#000" />
            <Text style={styles.tierText}>{tier.toUpperCase()}</Text>
          </View>
        ) : null}
        <Text style={styles.title} numberOfLines={1}>{businessName}</Text>
        <Text style={styles.status}>ONLINE</Text>
      </View>

      <View style={styles.antenna}>
        {tier === 'platinum' ? (
          <Sparkles size={8} color={glowColor} style={styles.sparkle} />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  building: {
    width: 140,
    height: 100,
    backgroundColor: "#111",
    borderWidth: 2,
    borderRadius: 16,
    position: "relative",
    justifyContent: "flex-end",
    padding: 12,
    overflow: "hidden",
  },
  glowLayer: {
    position: "absolute",
    inset: 0,
    opacity: 0.05,
  },
  shopMeta: {
    zIndex: 2,
  },
  title: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "900",
  },
  status: {
    color: "#4ADE80",
    fontSize: 8,
    fontWeight: "bold",
    fontFamily: "monospace",
    marginTop: 2,
  },
  tierBadge: {
    backgroundColor: "#FF6321",
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 4,
    marginBottom: 4,
  },
  tierText: {
    color: "#000",
    fontSize: 6,
    fontWeight: "black",
    marginLeft: 2,
  },
  antenna: {
    width: 2,
    height: 16,
    backgroundColor: "#333",
    position: "absolute",
    top: -16,
    left: "50%",
    transform: [{ translateX: -1 }],
  },
  sparkle: {
    position: "absolute",
    top: -8,
    left: -3,
  },
});
export default ShopBuilding;
