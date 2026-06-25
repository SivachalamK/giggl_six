// database.ts: TypeScript models representing the database schema
export interface Profile {
  id: string;
  fullName: string;
  email: string;
  role: 'customer' | 'seller' | 'admin';
  avatarUrl?: string;
  createdAt: string;
}

export interface District {
  id: string;
  name: string;
  slug: string;
  latitude: number;
  longitude: number;
  description?: string;
  createdAt: string;
}

export interface ServiceType {
  id: string;
  name: string;
  slug: string;
  icon?: string;
  description?: string;
  createdAt: string;
}

export interface Shop {
  id: string;
  sellerId: string;
  businessName: string;
  slug: string;
  districtId: string;
  serviceTypeId: string;
  logoUrl?: string;
  bannerUrl?: string;
  description?: string;
  address: string;
  ratingAvg: number;
  ratingCount: number;
  frameTier: 'silver' | 'gold' | 'platinum';
  isApproved: boolean;
  createdAt: string;
}

export interface ServicePackage {
  id: string;
  shopId: string;
  name: string;
  description?: string;
  price: number;
  unit: string;
  createdAt: string;
}

export interface Booking {
  id: string;
  customerId: string;
  shopId: string;
  packageId: string;
  eventDate: string;
  totalPrice: number;
  advanceAmount: number;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  createdAt: string;
}

export interface PaymentOrder {
  id: string;
  bookingId: string;
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  amount: number;
  status: 'created' | 'captured' | 'failed' | 'refunded';
  method?: string;
  capturedAt?: string;
}

export interface ShopMedia {
  id: string;
  shopId: string;
  mediaType: 'photo' | 'video' | 'reel';
  url: string;
  thumbnailUrl?: string;
  caption?: string;
  duration?: number;
  likesCount: number;
  viewsCount: number;
  createdAt: string;
}
