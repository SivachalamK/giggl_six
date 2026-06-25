// BrowseShopsScreen.tsx: Allows customers to select Coimbatore/Chennai streets, check monsoon rain alerts, and choose wedding sellers
import React, { useState } from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, ScrollView, TextInput } from "react-native";
import { useShops } from "../../hooks/useShops";
import { useWeather } from "../../hooks/useWeather";
import { WeatherOverlay } from "../../components/weather/WeatherOverlay";
import { Sparkles, MapPin, Search } from "lucide-react-native";

interface BrowseShopsScreenProps {
  onSelectShop: (shopId: string) => void;
  onNavigateToPlanner: () => void;
}

export function BrowseShopsScreen({ onSelectShop, onNavigateToPlanner }: BrowseShopsScreenProps) {
  const [district, setDistrict] = useState({ id: "dist_cbe_123", name: "Coimbatore", slug: "coimbatore" });
  const [service, setService] = useState<string | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState("");

  const { shops, loading } = useShops(district.id, service);
  const { weather, warning } = useWeather(district.id);

  const districts = [
    { id: "dist_cbe_123", name: "Coimbatore", slug: "coimbatore" },
    { id: "dist_chn_456", name: "Chennai", slug: "chennai" },
    { id: "dist_md_789", name: "Madurai", slug: "madurai" },
  ];

  const serviceCategories = [
    { name: "Catering", icon: "🍽️", value: "serv_catering" },
    { name: "Decor", icon: "🌸", value: "serv_decor" },
    { name: "Music", icon: "🎵", value: "serv_music" },
    { name: "Photo/Video", icon: "📸", value: "serv_photo" },
  ];

  const filteredShops = shops.filter(s => 
    s.businessName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.topBar}>
          <Text style={styles.title}>Browse Giggl Vendors</Text>
          <TouchableOpacity style={styles.plannerBtn} onPress={onNavigateToPlanner}>
            <Sparkles size={11} color="#fff" />
            <Text style={styles.plannerText}>PLANNER AI</Text>
          </TouchableOpacity>
        </View>

        {/* District selection chips */}
        <View style={styles.distRow}>
          {districts.map(d => (
            <TouchableOpacity 
              key={d.id} 
              style={[styles.distChip, district.id === d.id ? styles.distActive : null]}
              onPress={() => setDistrict(d)}
            >
              <MapPin size={10} color={district.id === d.id ? "#FF6321" : "#666"} />
              <Text style={[styles.distText, district.id === d.id ? styles.distTextActive : null]}>
                {d.name.toUpperCase()}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
        {/* Weather Alerts Layer */}
        {weather ? (
          <View style={styles.weatherCard}>
            <WeatherOverlay conditions={weather.conditions} rainProbability={weather.rainProbability} />
            {warning ? (
              <View style={styles.warningAlert}>
                <Text style={styles.warningText}>{warning}</Text>
              </View>
            ) : null}
          </View>
        ) : null}

        {/* Search Input */}
        <View style={styles.searchBar}>
          <Search size={14} color="#666" style={styles.searchIcon} />
          <TextInput 
            placeholder="Search catering, photography, decorators..."
            placeholderTextColor="#444"
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Service Type Selection */}
        <View style={styles.servicesRow}>
          {serviceCategories.map(cat => (
            <TouchableOpacity 
              key={cat.value} 
              style={[styles.serviceCell, service === cat.value ? styles.serviceActive : null]}
              onPress={() => setService(service === cat.value ? undefined : cat.value)}
            >
              <Text style={styles.serviceIcon}>{cat.icon}</Text>
              <Text style={[styles.serviceLabel, service === cat.value ? styles.serviceLabelActive : null]}>
                {cat.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Shop Listings Grid */}
        <View style={styles.shopsGrid}>
          <Text style={styles.gridHeading}>VERIFIED SERVICES IN {district.name.toUpperCase()}</Text>
          
          {loading ? (
            <Text style={styles.loading}>Synchronizing listings...</Text>
          ) : filteredShops.length === 0 ? (
            <Text style={styles.empty}>No vendors matched criteria. Try expanding search parameters.</Text>
          ) : (
            filteredShops.map((item) => (
              <TouchableOpacity 
                key={item.id} 
                style={[
                  styles.shopCard,
                  item.frameTier === "platinum" ? styles.platinumFrame : item.frameTier === "gold" ? styles.goldFrame : null
                ]}
                onPress={() => onSelectShop(item.id)}
              >
                <Image 
                  source={{ uri: item.logoUrl || "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=300&q=80" }} 
                  style={styles.logo}
                />
                <View style={styles.cardDetails}>
                  <View style={styles.row}>
                    <Text style={styles.shopName} numberOfLines={1}>{item.businessName}</Text>
                    {item.frameTier !== "silver" ? (
                      <View style={[styles.badge, item.frameTier === "platinum" ? styles.platBadge : styles.gldBadge]}>
                        <Text style={styles.badgeText}>{item.frameTier.toUpperCase()}</Text>
                      </View>
                    ) : null}
                  </View>
                  <Text style={styles.shopDesc} numberOfLines={1}>{item.description}</Text>
                  
                  <View style={styles.cardFooter}>
                    <Text style={styles.rating}>⭐ {item.ratingAvg} ({item.ratingCount} reviews)</Text>
                    <Text style={styles.actionLink}>View Store →</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#050505",
  },
  header: {
    backgroundColor: "#111",
    paddingTop: 16,
    paddingBottom: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#222",
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "900",
  },
  plannerBtn: {
    backgroundColor: "#FF6321",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
  },
  plannerText: {
    color: "#fff",
    fontSize: 8,
    fontWeight: "900",
    marginLeft: 4,
  },
  distRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
  },
  distChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1c1c1c",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#333",
  },
  distActive: {
    borderColor: "#FF6321",
    backgroundColor: "rgba(255, 99, 33, 0.05)",
  },
  distText: {
    color: "#888",
    fontSize: 8,
    fontWeight: "bold",
    marginLeft: 3,
  },
  distTextActive: {
    color: "#FF6321",
  },
  body: {
    flex: 1,
    paddingHorizontal: 16,
  },
  weatherCard: {
    marginTop: 12,
  },
  warningAlert: {
    backgroundColor: "rgba(239, 68, 68, 0.1)",
    borderWidth: 1,
    borderColor: "rgba(239, 68, 68, 0.3)",
    borderRadius: 12,
    padding: 8,
    marginTop: 6,
  },
  warningText: {
    color: "#EF4444",
    fontSize: 9,
    fontWeight: "bold",
    lineHeight: 12,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#111",
    borderWidth: 1,
    borderColor: "#222",
    borderRadius: 12,
    paddingHorizontal: 10,
    marginTop: 12,
  },
  searchIcon: {
    marginRight: 6,
  },
  searchInput: {
    flex: 1,
    color: "#fff",
    fontSize: 11,
    paddingVertical: 8,
  },
  servicesRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },
  serviceCell: {
    width: "22%",
    backgroundColor: "#111",
    borderWidth: 1,
    borderColor: "#222",
    borderRadius: 12,
    padding: 8,
    alignItems: "center",
  },
  serviceActive: {
    borderColor: "#FF6321",
    backgroundColor: "rgba(255, 99, 33, 0.1)",
  },
  serviceIcon: {
    fontSize: 16,
  },
  serviceLabel: {
    color: "#666",
    fontSize: 7,
    fontWeight: "bold",
    marginTop: 4,
  },
  serviceLabelActive: {
    color: "#FF6321",
  },
  shopsGrid: {
    marginTop: 20,
    paddingBottom: 40,
  },
  gridHeading: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1,
    marginBottom: 8,
  },
  loading: {
    color: "#666",
    fontSize: 10,
    textAlign: "center",
    marginVertical: 20,
  },
  empty: {
    color: "#666",
    fontSize: 10,
    textAlign: "center",
    marginVertical: 20,
    lineHeight: 14,
  },
  shopCard: {
    flexDirection: "row",
    backgroundColor: "#0a0a0a",
    borderWidth: 1,
    borderColor: "#222",
    borderRadius: 16,
    padding: 10,
    marginVertical: 6,
  },
  platinumFrame: {
    borderColor: "#FF6321",
    backgroundColor: "rgba(255, 99, 33, 0.02)",
  },
  goldFrame: {
    borderColor: "#F27D26",
  },
  logo: {
    width: 60,
    height: 60,
    borderRadius: 12,
    objectFit: "cover",
  },
  cardDetails: {
    flex: 1,
    marginLeft: 10,
    justifyContent: "center",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  shopName: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "900",
    maxWidth: "70%",
  },
  shopDesc: {
    color: "#666",
    fontSize: 9,
    marginTop: 2,
  },
  badge: {
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 4,
  },
  platBadge: {
    backgroundColor: "#FF6321",
  },
  gldBadge: {
    backgroundColor: "#F27D26",
  },
  badgeText: {
    color: "#fff",
    fontSize: 5,
    fontWeight: "black",
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
  },
  rating: {
    color: "#888",
    fontSize: 8,
    fontWeight: "bold",
  },
  actionLink: {
    color: "#FF6321",
    fontSize: 8,
    fontWeight: "bold",
  },
});
export default BrowseShopsScreen;
