// ShopDetailScreen.tsx: Displays portfolio tabs (Photos, Videos, Reels) and handles secure bookings
import React, { useState } from "react";
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity, ActivityIndicator } from "react-native";
import { useShopDetails } from "../../hooks/useShops";
import { useShopMedia } from "../../hooks/useShopMedia";
import { useCreateBooking } from "../../hooks/useBookings";
import { Heart, Play, Film, Image as ImageIcon, ArrowLeft } from "lucide-react-native";

interface ShopDetailScreenProps {
  shopId: string;
  userId: string;
  onBack: () => void;
  onNavigateToPayment: (bookingId: string, amount: number) => void;
}

export function ShopDetailScreen({ shopId, userId, onBack, onNavigateToPayment }: ShopDetailScreenProps) {
  const [activeTab, setActiveTab] = useState<'photos' | 'videos' | 'reels'>('photos');
  const { shop, packages, loading } = useShopDetails(shopId);
  const { media, likeMediaItem, registerMediaView } = useShopMedia(shopId);
  const { bookEvent, submitting } = useCreateBooking();

  if (loading || !shop) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator color="#FF6321" />
        <Text style={styles.loadingText}>Loading vendor specs...</Text>
      </View>
    );
  }

  const filteredMedia = media.filter(m => {
    if (activeTab === 'photos') return m.mediaType === 'photo';
    if (activeTab === 'videos') return m.mediaType === 'video';
    return m.mediaType === 'reel';
  });

  const handleBookPackage = async (pkg: any) => {
    const advanceAmount = pkg.price * 0.2; // 20% security deposit
    const dateStr = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    const booking = await bookEvent({
      customerId: userId,
      shopId: shop.id,
      packageId: pkg.id,
      eventDate: dateStr,
      totalPrice: pkg.price,
      advanceAmount,
    });

    if (booking) {
      alert(`Booking initialised! Proceeding to pay 20% advance: ₹${advanceAmount}`);
      onNavigateToPayment(booking.id, advanceAmount);
    } else {
      alert("Booking failed. Please try again.");
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <ArrowLeft size={16} color="#fff" />
          <Text style={styles.backText}>BACK</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{shop.businessName}</Text>
      </View>

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
        {/* Banner */}
        <Image 
          source={{ uri: shop.bannerUrl || "https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=600&q=80" }} 
          style={styles.banner}
        />

        {/* Business details */}
        <View style={styles.detailsBlock}>
          <Text style={styles.businessTitle}>{shop.businessName}</Text>
          <Text style={styles.address}>📍 {shop.address}</Text>
          <Text style={styles.bio}>{shop.description || "Premium service provider for weddings and events."}</Text>
          <Text style={styles.rating}>⭐ {shop.ratingAvg} ({shop.ratingCount} clients reviewed)</Text>
        </View>

        {/* Pricing packages */}
        <View style={styles.packagesSection}>
          <Text style={styles.sectionHeading}>AVAILABLE SERVICE TARIFFS (20% Advance Escrow)</Text>
          {packages.length === 0 ? (
            <Text style={styles.empty}>No packages listed currently.</Text>
          ) : (
            packages.map(p => (
              <View key={p.id} style={styles.packageCard}>
                <View>
                  <Text style={styles.packageName}>{p.name}</Text>
                  <Text style={styles.packageDesc}>{p.description || "Standard setup with equipment."}</Text>
                </View>
                <View style={styles.actionBlock}>
                  <Text style={styles.price}>₹{p.price}</Text>
                  <Text style={styles.unit}>{p.unit}</Text>
                  
                  <TouchableOpacity 
                    style={styles.bookBtn} 
                    onPress={() => handleBookPackage(p)}
                    disabled={submitting}
                  >
                    <Text style={styles.bookText}>SECURE DATE</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </View>

        {/* Social portfolio tabs */}
        <View style={styles.portfolioSection}>
          <Text style={styles.sectionHeading}>SOCIAL PORTFOLIO CHANNELS</Text>
          
          <View style={styles.tabsRow}>
            {(['photos', 'videos', 'reels'] as const).map(tab => (
              <TouchableOpacity 
                key={tab} 
                style={[styles.tabBtn, activeTab === tab ? styles.tabBtnActive : null]}
                onPress={() => setActiveTab(tab)}
              >
                {tab === 'photos' ? (
                  <ImageIcon size={12} color={activeTab === tab ? "#FF6321" : "#666"} />
                ) : tab === 'videos' ? (
                  <Play size={12} color={activeTab === tab ? "#FF6321" : "#666"} />
                ) : (
                  <Film size={12} color={activeTab === tab ? "#FF6321" : "#666"} />
                )}
                <Text style={[styles.tabText, activeTab === tab ? styles.tabTextActive : null]}>
                  {tab.toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Tab contents */}
          <View style={styles.mediaGrid}>
            {filteredMedia.length === 0 ? (
              <Text style={styles.empty}>No {activeTab} uploads found for this seller.</Text>
            ) : (
              filteredMedia.map((m, idx) => (
                <View key={m.id || idx} style={styles.mediaCard}>
                  <Image source={{ uri: m.url }} style={styles.mediaAsset} />
                  <View style={styles.mediaOverlay}>
                    <Text style={styles.caption} numberOfLines={1}>{m.caption || "Portfolio capture"}</Text>
                    
                    <View style={styles.engagementRow}>
                      <TouchableOpacity onPress={() => likeMediaItem(m.id, userId)} style={styles.engagementBtn}>
                        <Heart size={10} color="#FF6321" fill={m.likesCount > 0 ? "#FF6321" : "none"} />
                        <Text style={styles.engagementLabel}>{m.likesCount} Likes</Text>
                      </TouchableOpacity>

                      <TouchableOpacity onPress={() => registerMediaView(m.id, userId)} style={styles.engagementBtn}>
                        <Play size={8} color="#aaa" />
                        <Text style={styles.engagementLabel}>{m.viewsCount} Views</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              ))
            )}
          </View>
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
  loadingContainer: {
    flex: 1,
    backgroundColor: "#050505",
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    color: "#666",
    fontSize: 10,
    marginTop: 8,
  },
  header: {
    backgroundColor: "#111",
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 16,
    paddingBottom: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#222",
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
  },
  backText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "bold",
    marginLeft: 4,
  },
  headerTitle: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "900",
    marginLeft: 16,
    maxWidth: "70%",
  },
  body: {
    flex: 1,
  },
  banner: {
    width: "100%",
    height: 140,
    objectFit: "cover",
  },
  detailsBlock: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#1c1c1c",
  },
  businessTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "900",
  },
  address: {
    color: "#FF6321",
    fontSize: 9,
    fontWeight: "bold",
    marginTop: 4,
  },
  bio: {
    color: "#888",
    fontSize: 10,
    lineHeight: 14,
    marginTop: 6,
  },
  rating: {
    color: "#aaa",
    fontSize: 8,
    fontWeight: "bold",
    marginTop: 8,
  },
  packagesSection: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#1c1c1c",
  },
  sectionHeading: {
    color: "#fff",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1,
    marginBottom: 12,
  },
  empty: {
    color: "#666",
    fontSize: 10,
    textAlign: "center",
    paddingVertical: 12,
  },
  packageCard: {
    backgroundColor: "#111",
    borderWidth: 1,
    borderColor: "#222",
    borderRadius: 14,
    padding: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 4,
  },
  packageName: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "900",
  },
  packageDesc: {
    color: "#666",
    fontSize: 8,
    marginTop: 2,
    maxWidth: 180,
  },
  actionBlock: {
    alignItems: "flex-end",
  },
  price: {
    color: "#FF6321",
    fontSize: 13,
    fontWeight: "900",
  },
  unit: {
    color: "#666",
    fontSize: 7,
    fontWeight: "bold",
  },
  bookBtn: {
    backgroundColor: "#FF6321",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginTop: 4,
  },
  bookText: {
    color: "#fff",
    fontSize: 7,
    fontWeight: "900",
  },
  portfolioSection: {
    padding: 16,
    paddingBottom: 40,
  },
  tabsRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 12,
  },
  tabBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#111",
    borderWidth: 1,
    borderColor: "#222",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  tabBtnActive: {
    borderColor: "#FF6321",
    backgroundColor: "rgba(255, 99, 33, 0.05)",
  },
  tabText: {
    color: "#666",
    fontSize: 8,
    fontWeight: "black",
    marginLeft: 4,
  },
  tabTextActive: {
    color: "#FF6321",
  },
  mediaGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  mediaCard: {
    width: "48%",
    aspectRatio: 1,
    borderRadius: 12,
    overflow: "hidden",
    position: "relative",
    backgroundColor: "#111",
    borderWidth: 1,
    borderColor: "#222",
  },
  mediaAsset: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
  mediaOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0,0,0,0.6)",
    padding: 6,
  },
  caption: {
    color: "#fff",
    fontSize: 8,
    fontWeight: "bold",
  },
  engagementRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 4,
  },
  engagementBtn: {
    flexDirection: "row",
    alignItems: "center",
  },
  engagementLabel: {
    color: "#aaa",
    fontSize: 6,
    fontWeight: "bold",
    marginLeft: 2,
  },
});
export default ShopDetailScreen;
