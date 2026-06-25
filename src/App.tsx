import React, { useState, useEffect } from "react";
import { 
  Compass, MapPin, Bus, User, LogIn, LayoutDashboard, 
  ShieldCheck, ArrowLeft, RefreshCw, LogOut, CheckCircle, HelpCircle, Sparkles
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

import GigglCity from "./components/GigglCity";
import ShopDetails from "./components/ShopDetails";
import SellerDashboard from "./components/SellerDashboard";
import AdminPanel from "./components/AdminPanel";
import GigglChat from "./components/GigglChat";
import { District, ServiceType, Shop, Booking, WeatherInfo } from "./types";

export default function App() {
  // Auth state
  const [currentUser, setCurrentUser] = useState<{ id: string; fullName: string; email: string; role: 'customer' | 'seller' | 'admin' } | null>(null);
  const [loginRole, setLoginRole] = useState<'customer' | 'seller' | 'admin'>('customer');
  const [loginEmail, setLoginEmail] = useState("");
  const [loginName, setLoginName] = useState("");

  // Static list states
  const [districts, setDistricts] = useState<District[]>([]);
  const [serviceTypes, setServiceTypes] = useState<ServiceType[]>([]);

  // Selection states
  const [currentDistrict, setCurrentDistrict] = useState<District | null>(null);
  const [currentServiceType, setCurrentServiceType] = useState<ServiceType | null>(null);
  const [shops, setShops] = useState<Shop[]>([]);
  const [selectedShop, setSelectedShop] = useState<Shop | null>(null);
  const [selectedShopDetails, setSelectedShopDetails] = useState<any>(null);

  // Weather & date states
  const [eventDate, setEventDate] = useState(() => {
    const today = new Date();
    today.setDate(today.getDate() + 30); // Default to 30 days in future
    return today.toISOString().split('T')[0];
  });
  const [weather, setWeather] = useState<WeatherInfo | null>(null);

  // Animation states
  const [isBusAnimating, setIsBusAnimating] = useState(false);

  // Booking details
  const [bookings, setBookings] = useState<Booking[]>([]);

  // Navigation Panel state
  const [activePortalView, setActivePortalView] = useState<'city' | 'seller' | 'admin'>('city');

  // Load static resources
  useEffect(() => {
    fetch("/api/static")
      .then(res => res.json())
      .then(data => {
        setDistricts(data.districts || []);
        setServiceTypes(data.serviceTypes || []);
        if (data.districts?.length > 0) {
          setCurrentDistrict(data.districts[0]); // Coimbatore default
        }
      })
      .catch(err => console.error("Static data load failed:", err));
  }, []);

  // Load shops and bookings
  const loadShops = () => {
    fetch("/api/shops")
      .then(res => res.json())
      .then(data => setShops(data))
      .catch(err => console.error("Shops load failed:", err));
  };

  const loadBookings = () => {
    if (!currentUser) return;
    const url = currentUser.role === 'seller' 
      ? `/api/bookings?sellerId=${currentUser.id}` 
      : `/api/bookings?customerId=${currentUser.id}`;
      
    fetch(url)
      .then(res => res.json())
      .then(data => setBookings(data))
      .catch(err => console.error("Bookings load failed:", err));
  };

  useEffect(() => {
    loadShops();
  }, []);

  useEffect(() => {
    loadBookings();
  }, [currentUser]);

  // Load weather when district or date changes
  useEffect(() => {
    if (!currentDistrict) return;
    fetch(`/api/weather?districtId=${currentDistrict.id}&date=${eventDate}`)
      .then(res => res.json())
      .then(data => setWeather(data))
      .catch(err => console.error("Weather load failed:", err));
  }, [currentDistrict, eventDate]);

  // Handle bus travel animations
  const triggerBusAnimation = (targetDistrict: District, callback: () => void) => {
    setIsBusAnimating(true);
    setTimeout(() => {
      callback();
      setIsBusAnimating(false);
    }, 3000);
  };

  // Onboard new shop
  const handleOnboardShop = (shopData: any) => {
    fetch("/api/shops", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(shopData)
    })
      .then(res => res.json())
      .then(newShop => {
        loadShops();
        alert("Shop registered successfully! Under administrative review.");
      })
      .catch(err => console.error("Shop onboarding failed:", err));
  };

  // Add new package
  const handleAddPackage = (packageData: any) => {
    fetch("/api/packages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(packageData)
    })
      .then(res => res.json())
      .then(() => {
        if (selectedShop) {
          handleEnterShop(selectedShop);
        }
        alert("New package added successfully!");
      })
      .catch(err => console.error("Package creation failed:", err));
  };

  // Upload portfolio media
  const handleUploadMedia = (mediaData: any) => {
    fetch("/api/media", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(mediaData)
    })
      .then(res => res.json())
      .then(() => {
        if (selectedShop) {
          handleEnterShop(selectedShop);
        }
        alert("Media uploaded successfully!");
      })
      .catch(err => console.error("Media upload failed:", err));
  };

  // Trigger entering shop details
  const handleEnterShop = (shop: Shop) => {
    setSelectedShop(shop);
    fetch(`/api/shops/${shop.id}/details`)
      .then(res => res.json())
      .then(data => {
        setSelectedShopDetails(data);
      })
      .catch(err => console.error("Shop detail load failed:", err));
  };

  // Handle Booking Advance Success
  const handleAddBooking = (newBooking: Booking) => {
    fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newBooking)
    })
      .then(res => res.json())
      .then(() => {
        loadBookings();
      })
      .catch(err => console.error("Booking creation failed:", err));
  };

  // Increment likes
  const handleLikeMedia = (mediaId: string) => {
    fetch(`/api/media/${mediaId}/like`, { method: "POST" })
      .then(res => res.json())
      .then(() => {
        if (selectedShop) {
          handleEnterShop(selectedShop);
        }
      });
  };

  const handleViewMedia = (mediaId: string) => {
    fetch(`/api/media/${mediaId}/view`, { method: "POST" })
      .then(res => res.json())
      .then(() => {
        if (selectedShop) {
          handleEnterShop(selectedShop);
        }
      });
  };

  // Approve Shop
  const handleApproveShop = (shopId: string) => {
    fetch("/api/admin/shops/approve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ shopId, action: "approve" })
    })
      .then(res => res.json())
      .then(() => {
        loadShops();
        alert("Shop approved successfully!");
      });
  };

  const handleRejectShop = (shopId: string) => {
    fetch("/api/admin/shops/approve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ shopId, action: "reject" })
    })
      .then(res => res.json())
      .then(() => {
        loadShops();
        alert("Shop declined successfully!");
      });
  };

  // Update Booking status (seller side)
  const handleUpdateBookingStatus = (bookingId: string, status: 'accepted' | 'rejected' | 'completed') => {
    fetch(`/api/bookings/${bookingId}/status`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    })
      .then(res => res.json())
      .then(() => {
        loadBookings();
        alert(`Booking status marked as ${status}`);
      });
  };

  // Trigger visual AI Workflow automation
  const handleWorkflowTrigger = (cmd: { type: 'bus-trip' | 'show-service', districtId?: string, serviceTypeId?: string, targetShopId?: string }) => {
    // 1. If target is district, trigger bus ride
    if (cmd.districtId) {
      const targetDist = districts.find(d => d.id === cmd.districtId);
      if (targetDist) {
        setSelectedShop(null); // Back to city map
        setActivePortalView('city');
        triggerBusAnimation(targetDist, () => {
          setCurrentDistrict(targetDist);
          // Set service filter if applicable
          if (cmd.serviceTypeId) {
            const targetService = serviceTypes.find(st => st.id === cmd.serviceTypeId);
            if (targetService) {
              setCurrentServiceType(targetService);
            }
          }
        });
      }
    }
  };

  // Auth simulators
  const handleGoogleSignIn = () => {
    if (!loginEmail || !loginName) {
      alert("Please enter full name and email credentials to mock Google Sign-in.");
      return;
    }
    const mockUser = {
      id: "usr_" + Math.random().toString(36).substr(2, 9),
      fullName: loginName,
      email: loginEmail,
      role: loginRole
    };
    setCurrentUser(mockUser);
    setActivePortalView('city');
  };

  return (
    <div className="bg-[#050505] min-h-screen text-slate-200 flex flex-col font-sans selection:bg-[#FF6321] selection:text-white">
      
      {/* Top Header branding */}
      <header className="bg-[#0a0a0a] border-b border-[#222] px-6 py-4 flex justify-between items-center z-10 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-tr from-[#FF6321] to-[#F27D26] rounded-xl flex items-center justify-center border border-[#ff7a3d] shadow-[0_0_15px_rgba(255,99,33,0.35)]">
            <span className="font-black text-white text-xl tracking-tight uppercase italic">G</span>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tighter uppercase italic leading-none">Giggl</h1>
            <p className="text-[9px] text-[#666] font-mono tracking-widest uppercase mt-0.5">Tamil Nadu Event Market</p>
          </div>
        </div>

        {/* Global Toolbar */}
        <div className="flex items-center gap-3">
          
          {currentUser && (
            <div className="flex items-center gap-2">
              
              {/* Access Portal Views */}
              <button
                onClick={() => {
                  setSelectedShop(null);
                  setActivePortalView('city');
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                  activePortalView === 'city' ? "bg-gradient-to-tr from-[#FF6321] to-[#F27D26] text-white shadow-[0_0_15px_rgba(255,99,33,0.25)]" : "bg-[#1a1a1a] text-[#888] border border-[#333] hover:bg-[#252525] hover:text-white"
                }`}
              >
                <Compass className="w-4 h-4" />
                Giggl City
              </button>

              {currentUser.role === 'seller' && (
                <button
                  onClick={() => {
                    setSelectedShop(null);
                    setActivePortalView('seller');
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                    activePortalView === 'seller' ? "bg-gradient-to-tr from-[#FF6321] to-[#F27D26] text-white shadow-[0_0_15px_rgba(255,99,33,0.25)]" : "bg-[#1a1a1a] text-[#888] border border-[#333] hover:bg-[#252525] hover:text-white"
                  }`}
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Seller Dashboard
                </button>
              )}

              {currentUser.role === 'admin' && (
                <button
                  onClick={() => {
                    setSelectedShop(null);
                    setActivePortalView('admin');
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                    activePortalView === 'admin' ? "bg-gradient-to-tr from-[#FF6321] to-[#F27D26] text-white shadow-[0_0_15px_rgba(255,99,33,0.25)]" : "bg-[#1a1a1a] text-[#888] border border-[#333] hover:bg-[#252525] hover:text-white"
                  }`}
                >
                  <ShieldCheck className="w-4 h-4" />
                  Admin Panel
                </button>
              )}

              {/* User Profile dropdown mockup */}
              <div className="h-8 w-[1px] bg-[#222] mx-1" />
              <div className="flex items-center gap-1.5">
                <div className="w-8 h-8 bg-[#1a1a1a] text-[#FF6321] border border-[#333] font-bold text-xs rounded-full flex items-center justify-center uppercase">
                  {currentUser.fullName.charAt(0)}
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-[11px] font-black leading-none text-white">{currentUser.fullName}</p>
                  <p className="text-[9px] text-[#666] font-mono leading-none mt-0.5">{currentUser.role.toUpperCase()}</p>
                </div>
                <button 
                  onClick={() => setCurrentUser(null)}
                  title="Logout"
                  className="p-1 text-[#666] hover:text-[#FF6321] rounded"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>

            </div>
          )}

          {!currentUser && (
            <span className="text-[10px] text-[#666] font-mono flex items-center gap-1">
              <LogIn className="w-3.5 h-3.5 text-[#333]" />
              Sign in to book
            </span>
          )}

        </div>
      </header>

      {/* Main Content Dashboard */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 flex flex-col justify-center">
        
        <AnimatePresence mode="wait">
          
          {/* MOCK GOOGLE LOGIN CARD */}
          {!currentUser ? (
            <motion.div 
              key="google-login"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="max-w-md w-full mx-auto bg-[#0a0a0a] rounded-3xl p-8 border border-[#222] shadow-[0_4px_30px_rgba(0,0,0,0.8)] text-center space-y-6"
            >
              <div className="w-12 h-12 bg-[#1a1a1a] rounded-2xl flex items-center justify-center mx-auto border border-[#333] shadow-[0_0_15px_rgba(255,99,33,0.15)]">
                <Sparkles className="w-6 h-6 text-[#FF6321] animate-pulse" />
              </div>

              <div className="space-y-1">
                <h2 className="text-xl font-extrabold text-white">Sign in to Giggl</h2>
                <p className="text-xs text-[#888]">Tamil Nadu's Interactive Cultural Event Marketplace</p>
              </div>

              {/* Login fields */}
              <div className="space-y-3 text-left">
                <div>
                  <label className="block text-[10px] text-[#666] font-bold mb-1 tracking-wider">CHOOSE LOG IN PROFILE</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    <button 
                      onClick={() => {
                        setLoginRole('customer');
                        setLoginName("Sivachalam");
                        setLoginEmail("sivachalam59@gmail.com");
                      }}
                      className={`py-2 rounded-xl text-xs font-bold text-center border transition-all ${
                        loginRole === 'customer' ? "bg-gradient-to-tr from-[#FF6321] to-[#F27D26] text-white border-[#FF6321] shadow-[0_0_15px_rgba(255,99,33,0.25)]" : "bg-[#111] text-[#888] border-[#222] hover:bg-[#1a1a1a] hover:text-white"
                      }`}
                    >
                      Customer
                    </button>
                    <button 
                      onClick={() => {
                        setLoginRole('seller');
                        setLoginName("Arun Kumar");
                        setLoginEmail("arun@caterers.com");
                      }}
                      className={`py-2 rounded-xl text-xs font-bold text-center border transition-all ${
                        loginRole === 'seller' ? "bg-gradient-to-tr from-[#FF6321] to-[#F27D26] text-white border-[#FF6321] shadow-[0_0_15px_rgba(255,99,33,0.25)]" : "bg-[#111] text-[#888] border-[#222] hover:bg-[#1a1a1a] hover:text-white"
                      }`}
                    >
                      Seller
                    </button>
                    <button 
                      onClick={() => {
                        setLoginRole('admin');
                        setLoginName("Admin Team");
                        setLoginEmail("admin@giggl.com");
                      }}
                      className={`py-2 rounded-xl text-xs font-bold text-center border transition-all ${
                        loginRole === 'admin' ? "bg-gradient-to-tr from-[#FF6321] to-[#F27D26] text-white border-[#FF6321] shadow-[0_0_15px_rgba(255,99,33,0.25)]" : "bg-[#111] text-[#888] border-[#222] hover:bg-[#1a1a1a] hover:text-white"
                      }`}
                    >
                      Admin
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] text-[#666] font-bold mb-1 tracking-wider">FULL NAME</label>
                  <input 
                    type="text"
                    required
                    value={loginName}
                    onChange={(e) => setLoginName(e.target.value)}
                    placeholder="Enter full name"
                    className="w-full px-3 py-2 border border-[#222] rounded-xl text-xs bg-[#111] text-white focus:border-[#FF6321] focus:ring-1 focus:ring-[#FF6321] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-[#666] font-bold mb-1 tracking-wider">EMAIL ADDRESS</label>
                  <input 
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="siva@gmail.com"
                    className="w-full px-3 py-2 border border-[#222] rounded-xl text-xs bg-[#111] text-white focus:border-[#FF6321] focus:ring-1 focus:ring-[#FF6321] focus:outline-none"
                  />
                </div>
              </div>

              {/* Secure G-Suite mockup CTA button */}
              <button 
                onClick={handleGoogleSignIn}
                className="w-full bg-gradient-to-tr from-[#FF6321] to-[#F27D26] hover:scale-[1.01] transition-all text-white py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(255,99,33,0.2)]"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M12.24 10.285V13.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.859-3.578-7.859-8s3.529-8 7.859-8c2.46 0 4.105 1.025 5.047 1.926l2.427-2.334C17.955 2.192 15.34 1 12.24 1 6.133 1 1.18 5.927 1.18 12s4.953 11 11.06 11c6.375 0 10.605-4.485 10.605-10.79 0-.725-.075-1.275-.165-1.925H12.24z"/>
                </svg>
                SIGN IN WITH GOOGLE G-SUITE
              </button>

              <div className="bg-[#111] p-2.5 rounded-xl text-[9px] text-[#666] font-mono leading-snug border border-[#222]">
                🔐 Encryption secure. Real authentication token simulated using standard local storage credentials.
              </div>

            </motion.div>
          ) : (
            
            /* ================= ACTIVE USER INTERFACES ================= */
            <motion.div 
              key="main-app"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-6"
            >
              
              {/* VIEW A: GIGGL CITY ACTIVE STREET VIEW */}
              {activePortalView === 'city' && !selectedShop && (
                <div className="space-y-6">
                  
                  {/* Category Filter street picker */}
                  <div className="bg-[#0a0a0a] p-3 rounded-2xl border border-[#222] shadow-xl flex items-center gap-3 overflow-x-auto select-none">
                    <span className="text-[10px] text-[#666] font-bold uppercase pl-2 flex-shrink-0 tracking-wider">Filter Street:</span>
                    <button
                      onClick={() => setCurrentServiceType(null)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                        currentServiceType === null ? "bg-gradient-to-tr from-[#FF6321] to-[#F27D26] text-white shadow-[0_0_15px_rgba(255,99,33,0.25)]" : "bg-[#1a1a1a] hover:bg-[#222] text-[#888] border border-[#333] hover:text-white"
                      }`}
                    >
                      All Services
                    </button>
                    {serviceTypes.map((st) => (
                      <button
                        key={st.id}
                        onClick={() => setCurrentServiceType(st)}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                          currentServiceType?.id === st.id ? "bg-gradient-to-tr from-[#FF6321] to-[#F27D26] text-white shadow-[0_0_15px_rgba(255,99,33,0.25)]" : "bg-[#1a1a1a] hover:bg-[#222] text-[#888] border border-[#333] hover:text-white"
                        }`}
                      >
                        {st.name}
                      </button>
                    ))}
                  </div>

                  {/* Render Core Giggl City interactive canvas */}
                  {currentDistrict && (
                    <GigglCity 
                      currentDistrict={currentDistrict}
                      onSelectDistrict={(d) => setCurrentDistrict(d)}
                      currentServiceType={currentServiceType}
                      onSelectServiceType={(st) => setCurrentServiceType(st)}
                      shops={shops}
                      onEnterShop={handleEnterShop}
                      weather={weather}
                      onChangeDate={(dt) => setEventDate(dt)}
                      eventDate={eventDate}
                      isBusAnimating={isBusAnimating}
                      setIsBusAnimating={setIsBusAnimating}
                      districts={districts}
                      serviceTypes={serviceTypes}
                      triggerBusAnimation={triggerBusAnimation}
                    />
                  )}
                </div>
              )}

              {/* VIEW B: DETAILED SHOP PORTAL (Photos, Videos, Reels, Booking) */}
              {activePortalView === 'city' && selectedShop && selectedShopDetails && (
                <div className="space-y-4">
                  <ShopDetails 
                    shop={selectedShopDetails.shop}
                    packages={selectedShopDetails.packages}
                    media={selectedShopDetails.media}
                    onBack={() => {
                      setSelectedShop(null);
                      setSelectedShopDetails(null);
                    }}
                    currentUser={currentUser}
                    onAddBooking={handleAddBooking}
                    onLikeMedia={handleLikeMedia}
                    onViewMedia={handleViewMedia}
                  />
                </div>
              )}

              {/* VIEW C: SELLER DASHBOARD */}
              {activePortalView === 'seller' && (
                <SellerDashboard 
                  currentUser={currentUser}
                  shops={shops}
                  bookings={bookings}
                  districts={districts}
                  serviceTypes={serviceTypes}
                  onOnboardShop={handleOnboardShop}
                  onUploadMedia={handleUploadMedia}
                  onAddPackage={handleAddPackage}
                  onUpdateBookingStatus={handleUpdateBookingStatus}
                />
              )}

              {/* VIEW D: SECURE ADMINISTRATIVE PANEL */}
              {activePortalView === 'admin' && (
                <AdminPanel 
                  shops={shops}
                  bookings={bookings}
                  districts={districts}
                  serviceTypes={serviceTypes}
                  onApproveShop={handleApproveShop}
                  onRejectShop={handleRejectShop}
                />
              )}

              {/* Floating Companion Chatbot (Giggl AI) */}
              <GigglChat 
                onWorkflowTrigger={handleWorkflowTrigger}
                districts={districts}
                serviceTypes={serviceTypes}
              />

            </motion.div>
          )}

        </AnimatePresence>

      </main>

      {/* Footer */}
      <footer className="bg-[#0a0a0a] border-t border-[#222] py-4 text-center text-[10px] text-[#666] font-mono mt-auto select-none">
        <p>© 2026 Giggl Co. Crafted for Tamil Nadu cultural festivals. Port 3000 Ingress secure.</p>
      </footer>

    </div>
  );
}
