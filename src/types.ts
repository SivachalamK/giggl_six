export interface Profile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: 'customer' | 'seller' | 'admin';
  isSellerOnboarded?: boolean;
}

export interface District {
  id: string;
  name: string;
  slug: string;
  lat: number;
  lon: number;
}

export interface ServiceType {
  id: string;
  name: string;
  slug: string;
  iconName: string;
}

export interface Shop {
  id: string;
  sellerId: string;
  districtId: string;
  serviceTypeId: string;
  businessName: string;
  logoUrl: string;
  bannerUrl: string;
  description: string;
  address: string;
  frame: 'silver' | 'gold' | 'diamond';
  status: 'pending' | 'approved' | 'rejected';
  streetX: number; // visual placement on street (0-100%)
  ratingAvg: number;
  rentAmount: number;
  branches: string[]; // List of district IDs
  kycAadhar?: string;
  kycGst?: string;
}

export interface ShopPackage {
  id: string;
  shopId: string;
  name: string;
  price: number;
  unit: string;
  description: string;
}

export interface ShopMedia {
  id: string;
  shopId: string;
  type: 'photo' | 'video' | 'reel';
  url: string;
  thumbnailUrl: string;
  likes: number;
  views: number;
}

export interface Booking {
  id: string;
  customerId: string;
  customerName: string;
  shopId: string;
  shopName: string;
  packageId?: string;
  packageName?: string;
  eventDate: string;
  totalAmount: number;
  advanceAmount: number;
  status: 'pending' | 'accepted' | 'confirmed' | 'rejected' | 'completed';
  paymentId?: string;
  createdAt: string;
}

export interface WeatherInfo {
  districtId: string;
  forecastDate: string;
  condition: 'rain' | 'summer' | 'winter' | 'cloudy';
  temperature: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  // Metadata for special features like workflow trigger or invitation layout
  workflow?: {
    type: 'bus-trip' | 'show-service';
    districtId?: string;
    serviceTypeId?: string;
    targetShopId?: string;
  };
  invitation?: {
    title: string;
    date: string;
    time: string;
    venue: string;
    bgColor: string;
    textColor: string;
    fontFamily: string;
  };
}

export interface SellerAnalytics {
  totalVisits: number;
  totalInquiries: number;
  payoutsCompleted: number;
  payoutsPending: number;
}
