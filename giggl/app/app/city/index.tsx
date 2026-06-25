// index.tsx: Select physical districts to embark on animated bus rides
import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import { router } from "expo-router";
import { MapPin } from "lucide-react-native";

export default function CitySelector() {
  const districts = [
    { id: "dist_cbe_123", name: "Coimbatore", slug: "coimbatore", description: "Vibrant industrial and wedding hub." },
    { id: "dist_chn_456", name: "Chennai", slug: "chennai", description: "Coastal metropolitan with classical styles." },
    { id: "dist_md_789", name: "Madurai", slug: "madurai", description: "Ancient temple town with historical wedding rituals." },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>CHOOSE TRAVEL DESTINATION</Text>
        <Text style={styles.sub}>Board animated bus tours to explore vendor buildings</Text>
      </View>

      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {districts.map(d => (
          <TouchableOpacity 
            key={d.id} 
            style={styles.card}
            onPress={() => router.push({ pathname: "city/[districtSlug]", params: { districtSlug: d.slug, id: d.id, name: d.name } })}
          >
            <MapPin size={20} color="#FF6321" />
            <View style={styles.meta}>
              <Text style={styles.cardTitle}>{d.name.toUpperCase()}</Text>
              <Text style={styles.cardDesc}>{d.description}</Text>
            </View>
            <Text style={styles.action}>BOARD BUS →</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#050505",
    padding: 16,
  },
  header: {
    marginVertical: 16,
  },
  title: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1,
  },
  sub: {
    color: "#666",
    fontSize: 9,
    marginTop: 4,
  },
  list: {
    gap: 12,
  },
  card: {
    backgroundColor: "#111",
    borderWidth: 1,
    borderColor: "#222",
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
  },
  meta: {
    marginLeft: 12,
    flex: 1,
  },
  cardTitle: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "900",
  },
  cardDesc: {
    color: "#666",
    fontSize: 8,
    marginTop: 2,
  },
  action: {
    color: "#FF6321",
    fontSize: 8,
    fontWeight: "black",
  },
});
export { CitySelector };
