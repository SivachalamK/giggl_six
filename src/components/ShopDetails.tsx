import React, { useState, useEffect } from "react";
import { 
  ArrowLeft, Image as ImageIcon, Video, Smartphone, User, 
  Heart, Eye, Play, Pause, Calendar, CreditCard, CheckCircle, 
  MessageSquare, Phone, MapPin, Award, Send, Volume2, VolumeX, ShieldAlert
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Shop, ShopPackage, ShopMedia, Booking } from "../types";

interface ShopDetailsProps {
  shop: Shop;
  packages: ShopPackage[];
  media: ShopMedia[];
  onBack: () => void;
  currentUser: { id: string; fullName: string; email: string; role: string } | null;
  onAddBooking: (booking: Booking) => void;
  onLikeMedia: (mediaId: string) => void;
  onViewMedia: (mediaId: string) => void;
}

type TabType = 'photos' | 'videos' | 'reels' | 'profile';

export default function ShopDetails({
  shop,
  packages,
  media,
  onBack,
  currentUser,
  onAddBooking,
  onLikeMedia,
  onViewMedia
}: ShopDetailsProps) {
  const [activeTab, setActiveTab] = useState<TabType>('photos');
  const [activeVideo, setActiveVideo] = useState<ShopMedia | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [activeReelIndex, setActiveReelIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);

  // Booking states
  const [showBookModal, setShowBookModal] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<ShopPackage | null>(null);
  const [eventDate, setEventDate] = useState("");
  const [totalPrice, setTotalPrice] = useState(0);
  const [advanceAmount, setAdvanceAmount] = useState(0);
  const [bookingStep, setBookingStep] = useState<'details' | 'payment' | 'success'>('details');
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'netbanking'>('upi');
  const [paymentTxId, setPaymentTxId] = useState("");
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  // Chat states
  const [showChatModal, setShowChatModal] = useState(false);
  const [chatMessages, setChatMessages] = useState<Array<{ sender: 'user' | 'seller'; text: string; time: string }>>([]);
  const [inputMessage, setInputMessage] = useState("");
  
  // Call states
  const [showCallModal, setShowCallModal] = useState(false);
  const [callTimer, setCallTimer] = useState(0);
  const [isCallActive, setIsCallActive] = useState(false);

  const photos = media.filter(m => m.type === 'photo');
  const videos = media.filter(m => m.type === 'video');
  const reels = media.filter(m => m.type === 'reel');

  useEffect(() => {
    if (videos.length > 0 && !activeVideo) {
      setActiveVideo(videos[0]);
    }
  }, [videos, activeVideo]);

  // Handle Call Timer
  useEffect(() => {
    let interval: any;
    if (isCallActive) {
      interval = setInterval(() => {
        setCallTimer(prev => prev + 1);
      }, 1000);
    } else {
      setCallTimer(0);
    }
    return () => clearInterval(interval);
  }, [isCallActive]);

  const handleBookNow = () => {
    if (!currentUser) {
      alert("Please login first to book a service!");
      return;
    }
    setSelectedPackage(packages[0] || null);
    setTotalPrice(packages[0]?.price || 15000);
    setAdvanceAmount(Math.floor((packages[0]?.price || 15000) * 0.2)); // 20% Advance
    setBookingStep('details');
    setShowBookModal(true);
  };

  const handlePackageChange = (pkgId: string) => {
    const pkg = packages.find(p => p.id === pkgId);
    if (pkg) {
      setSelectedPackage(pkg);
      setTotalPrice(pkg.price);
      setAdvanceAmount(Math.floor(pkg.price * 0.2));
    }
  };

  const initiatePayment = () => {
    if (!eventDate) {
      alert("Please choose your event date first.");
      return;
    }
    setBookingStep('payment');
  };

  const handleRazorpayMockPay = () => {
    setIsProcessingPayment(true);
    setTimeout(() => {
      setIsProcessingPayment(false);
      const txId = "pay_rzp_" + Math.random().toString(36).substr(2, 9);
      setPaymentTxId(txId);
      
      // Submit Booking
      const newBooking: Booking = {
        id: "bk-" + Date.now(),
        customerId: currentUser?.id || "cust-guest",
        customerName: currentUser?.fullName || "Guest Customer",
        shopId: shop.id,
        shopName: shop.businessName,
        packageId: selectedPackage?.id,
        packageName: selectedPackage?.name || "Custom Plan",
        eventDate: eventDate,
        totalAmount: totalPrice,
        advanceAmount: advanceAmount,
        status: 'confirmed', // Confirmed after payment
        paymentId: txId,
        createdAt: new Date().toISOString()
      };
      
      onAddBooking(newBooking);
      setBookingStep('success');
    }, 2000);
  };

  const handleSendChatMessage = () => {
    if (!inputMessage.trim()) return;
    const userMsg = { sender: 'user' as const, text: inputMessage, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
    setChatMessages(prev => [...prev, userMsg]);
    setInputMessage("");

    // Simulate seller automated responsive reply
    setTimeout(() => {
      const sellerReplies = [
        "Vanakkom! Thank you for contacting us. Yes, we are available on that date. Would you like to check out our packages?",
        "Greetings! We can customize the menu according to your preferences. What is the expected guest count?",
        "Hello! Our team can travel to Coimbatore and Madurai branches. Let us know if you want to lock the booking.",
        "Vanakkam, thanks for your inquiry! Please share your contact or check out our reels tab for our recent decoration work!"
      ];
      const randomReply = sellerReplies[Math.floor(Math.random() * sellerReplies.length)];
      setChatMessages(prev => [...prev, {
        sender: 'seller',
        text: randomReply,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    }, 1500);
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-[#050505] min-h-screen rounded-3xl overflow-hidden shadow-2xl border border-[#222] flex flex-col font-sans">
      
      {/* Top Navigation Banner */}
      <div className="relative h-48 bg-[#0a0a0a] overflow-hidden">
        <img 
          src={shop.bannerUrl} 
          alt={shop.businessName}
          className="w-full h-full object-cover opacity-40"
        />
        
        <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-transparent" />
        
        {/* Back Button */}
        <button 
          onClick={onBack}
          className="absolute top-4 left-4 bg-black/60 hover:bg-[#111] text-white p-2.5 border border-[#333] hover:border-[#FF6321] rounded-full backdrop-blur-md transition-all hover:scale-105"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        {/* Level Badges */}
        <div className="absolute top-4 right-4 flex gap-2">
          <span className="bg-black/80 text-[#FF6321] border border-[#222] text-xs px-3 py-1 rounded-full font-bold uppercase flex items-center gap-1 shadow-[0_0_15px_rgba(255,99,33,0.2)]">
            <Award className="w-3.5 h-3.5 text-[#FF6321]" />
            {shop.frame} Class
          </span>
        </div>

        {/* Shop Overview Header Info */}
        <div className="absolute bottom-4 left-6 right-6 flex items-end gap-4">
          <img 
            src={shop.logoUrl} 
            alt={shop.businessName}
            className="w-20 h-20 rounded-2xl border-2 border-[#FF6321] shadow-xl object-cover bg-black"
          />
          <div className="text-white flex-1 mb-1">
            <h1 className="text-xl font-extrabold tracking-tight leading-none mb-1">{shop.businessName}</h1>
            <p className="text-xs text-[#888] flex items-center gap-1 leading-none mt-1">
              <MapPin className="w-3.5 h-3.5 text-red-400" />
              <span>{shop.address}</span>
            </p>
          </div>
          <div className="text-right">
            <span className="text-[11px] font-mono font-bold bg-gradient-to-tr from-[#FF6321] to-[#F27D26] text-white px-2 py-1 rounded-md shadow-[0_0_15px_rgba(255,99,33,0.25)]">
              ★ {shop.ratingAvg.toFixed(1)} RATING
            </span>
          </div>
        </div>
      </div>

      {/* Tabs Menu Section */}
      <div className="bg-[#0a0a0a] border-b border-[#222] flex justify-around p-1 shadow-sm sticky top-0 z-20">
        <button
          onClick={() => setActiveTab('photos')}
          className={`flex items-center gap-1.5 py-3.5 px-4 text-xs font-bold transition-all border-b-2 ${
            activeTab === 'photos' 
              ? "border-[#FF6321] text-[#FF6321]" 
              : "border-transparent text-[#666] hover:text-white"
          }`}
        >
          <ImageIcon className="w-4 h-4" />
          Photos
        </button>
        <button
          onClick={() => setActiveTab('videos')}
          className={`flex items-center gap-1.5 py-3.5 px-4 text-xs font-bold transition-all border-b-2 ${
            activeTab === 'videos' 
              ? "border-[#FF6321] text-[#FF6321]" 
              : "border-transparent text-[#666] hover:text-white"
          }`}
        >
          <Video className="w-4 h-4" />
          Videos
        </button>
        <button
          onClick={() => setActiveTab('reels')}
          className={`flex items-center gap-1.5 py-3.5 px-4 text-xs font-bold transition-all border-b-2 ${
            activeTab === 'reels' 
              ? "border-[#FF6321] text-[#FF6321]" 
              : "border-transparent text-[#666] hover:text-white"
          }`}
        >
          <Smartphone className="w-4 h-4" />
          Reels
        </button>
        <button
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-1.5 py-3.5 px-4 text-xs font-bold transition-all border-b-2 ${
            activeTab === 'profile' 
              ? "border-[#FF6321] text-[#FF6321]" 
              : "border-transparent text-[#666] hover:text-white"
          }`}
        >
          <User className="w-4 h-4" />
          Profile
        </button>
      </div>

      {/* Content Space with transition animations */}
      <div className="flex-1 p-6 overflow-y-auto max-h-[380px]">
        <AnimatePresence mode="wait">
                    {/* TAB 1: PHOTOS (Pinterest masonry grid style) */}
          {activeTab === 'photos' && (
            <motion.div 
              key="photos-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-2 sm:grid-cols-3 gap-4"
            >
              {photos.map((item) => (
                <div 
                  key={item.id} 
                  className="group relative bg-[#0a0a0a] rounded-2xl overflow-hidden shadow-md cursor-pointer border border-[#222] hover:border-[#FF6321]/40 transition-all hover:scale-[1.02]"
                  onClick={() => {
                    onViewMedia(item.id);
                    onLikeMedia(item.id);
                  }}
                >
                  <img 
                    src={item.url} 
                    alt="Gallery item"
                    className="w-full h-40 object-cover"
                  />
                  {/* Overlay Likes & Views */}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-3 flex justify-between items-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="flex items-center gap-1 text-xs font-semibold">
                      <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" />
                      {item.likes}
                    </span>
                    <span className="flex items-center gap-1 text-xs font-semibold">
                      <Eye className="w-3.5 h-3.5 text-sky-400" />
                      {item.views}
                    </span>
                  </div>
                </div>
              ))}
              {photos.length === 0 && (
                <p className="col-span-full text-center text-xs text-[#666] py-8">No photos uploaded by this seller yet.</p>
              )}
            </motion.div>
          )}

          {/* TAB 2: VIDEOS (YouTube Player Style) */}
          {activeTab === 'videos' && (
            <motion.div 
              key="videos-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-6"
            >
              <div className="md:col-span-2 space-y-3">
                {/* Large YouTube Player Mock */}
                {activeVideo ? (
                  <div className="relative aspect-video bg-black rounded-3xl overflow-hidden border border-[#222] shadow-[0_0_30px_rgba(0,0,0,0.8)] flex flex-col justify-between">
                    <video 
                      id={`vid-player-${activeVideo.id}`}
                      src={activeVideo.url}
                      className="w-full h-full object-cover"
                      controls
                      autoPlay={isVideoPlaying}
                      onPlay={() => {
                        setIsVideoPlaying(true);
                        onViewMedia(activeVideo.id);
                      }}
                      onPause={() => setIsVideoPlaying(false)}
                    />
                    
                    {/* Floating water mark overlay */}
                    <div className="absolute top-3 left-3 bg-black/80 text-[10px] text-white px-2.5 py-1 border border-[#222] rounded font-black uppercase tracking-wider">
                      🔴 Giggl Player
                    </div>
                  </div>
                ) : (
                  <div className="aspect-video bg-[#0a0a0a] border border-[#222] rounded-3xl flex items-center justify-center">
                    <p className="text-xs text-[#666]">No active video file selected.</p>
                  </div>
                )}
                
                {activeVideo && (
                  <div className="bg-[#0a0a0a] p-4 rounded-2xl border border-[#222] shadow-xl">
                    <h3 className="font-extrabold text-sm text-white">{shop.businessName} Cinematic Promo</h3>
                    <p className="text-[11px] text-[#888] mt-1 leading-relaxed">
                      Captured live during one of our elite wedding ceremonies. High-resolution sound and visual edits included.
                    </p>
                    <div className="flex items-center gap-4 mt-3 pt-3 border-t border-[#222]">
                      <button 
                        onClick={() => onLikeMedia(activeVideo.id)}
                        className="flex items-center gap-1.5 text-xs text-[#888] hover:text-red-500 font-semibold transition-colors"
                      >
                        <Heart className="w-4 h-4" />
                        <span>{activeVideo.likes} Likes</span>
                      </button>
                      <span className="text-xs text-[#666] flex items-center gap-1">
                        <Eye className="w-4 h-4" />
                        <span>{activeVideo.views} Views</span>
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Side Video Playlists Grid */}
              <div className="space-y-3">
                <h4 className="font-bold text-xs text-white px-1">Other Videos</h4>
                <div className="space-y-2 max-h-[220px] overflow-y-auto">
                  {videos.map((vid) => (
                    <div 
                      key={vid.id}
                      onClick={() => {
                        setActiveVideo(vid);
                        setIsVideoPlaying(true);
                      }}
                      className={`flex gap-2.5 p-2 rounded-xl border cursor-pointer transition-all ${
                        activeVideo?.id === vid.id 
                          ? "bg-[#111] border-[#FF6321] shadow-[0_0_15px_rgba(255,99,33,0.15)] text-white" 
                          : "bg-[#0a0a0a] border-[#222] hover:bg-[#111]"
                      }`}
                    >
                      <div className="relative w-20 h-12 rounded-lg bg-black overflow-hidden flex-shrink-0">
                        <img src={vid.thumbnailUrl} className="w-full h-full object-cover opacity-80" alt="Thumbnail" />
                        <Play className="absolute w-4 h-4 text-white top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 fill-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] font-bold truncate text-white">{shop.businessName} Reel Clip</p>
                        <p className="text-[10px] text-[#666] mt-1 flex items-center gap-1">
                          <Eye className="w-3 h-3" /> {vid.views} views
                        </p>
                      </div>
                    </div>
                  ))}
                  {videos.length === 0 && (
                    <p className="text-center text-xs text-[#666] py-6">No promotional video clips uploaded yet.</p>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 3: REELS (Instagram reels vertical vertical) */}
          {activeTab === 'reels' && (
            <motion.div 
              key="reels-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex justify-center"
            >
              {reels.length > 0 ? (
                <div className="relative w-80 h-[320px] bg-black rounded-3xl overflow-hidden border border-[#222] shadow-2xl flex flex-col justify-end">
                  
                  {/* Vertical Video Element */}
                  <video 
                    id="reels-video"
                    src={reels[activeReelIndex].url}
                    className="absolute inset-0 w-full h-full object-cover"
                    controls={false}
                    autoPlay
                    loop
                    muted={isMuted}
                    onClick={() => setIsMuted(!isMuted)}
                  />

                  {/* Top Header info */}
                  <div className="absolute top-3 inset-x-3 flex justify-between items-center z-10 text-white font-sans text-[10px]">
                    <span className="bg-black/80 border border-[#222] px-2 py-1 rounded font-bold uppercase tracking-wider">
                      🎬 Reel {activeReelIndex + 1} of {reels.length}
                    </span>
                    <button 
                      onClick={() => setIsMuted(!isMuted)}
                      className="bg-black/80 border border-[#222] p-1.5 rounded-full"
                    >
                      {isMuted ? <VolumeX className="w-4 h-4 text-white" /> : <Volume2 className="w-4 h-4 text-white animate-pulse" />}
                    </button>
                  </div>

                  {/* Side floating interactive buttons: Likes, Shares, Views */}
                  <div className="absolute right-3 bottom-12 flex flex-col gap-4 items-center z-10 text-white">
                    <button 
                      onClick={() => onLikeMedia(reels[activeReelIndex].id)}
                      className="flex flex-col items-center bg-black/60 p-2 rounded-full hover:scale-110 transition-transform border border-[#222]"
                    >
                      <Heart className="w-5 h-5 text-red-500 fill-red-500" />
                      <span className="text-[10px] font-bold mt-0.5">{reels[activeReelIndex].likes}</span>
                    </button>
                    <button className="flex flex-col items-center bg-black/60 p-2 rounded-full border border-[#222]">
                      <MessageSquare className="w-5 h-5 text-white" />
                      <span className="text-[10px] font-bold mt-0.5">24</span>
                    </button>
                    <div className="flex flex-col items-center bg-black/60 p-2 rounded-full border border-[#222]">
                      <Eye className="w-4 h-4 text-sky-400" />
                      <span className="text-[9px] font-bold mt-0.5">{reels[activeReelIndex].views}</span>
                    </div>
                  </div>

                  {/* Bottom Text Description overlay */}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 to-transparent p-4 z-10 text-white">
                    <div className="flex items-center gap-2 mb-1.5">
                      <img src={shop.logoUrl} className="w-7 h-7 rounded-full border border-[#FF6321] object-cover" alt="logo" />
                      <span className="text-xs font-black truncate max-w-[120px]">{shop.businessName}</span>
                    </div>
                    <p className="text-[10px] text-[#888] line-clamp-2">
                      Experiencing elite moments during local festival celebration inside Coimbatore streets! 🎊 #tamilwedding
                    </p>
                  </div>

                  {/* Carousel navigation controls (Previous / Next Reel) */}
                  <div className="absolute left-3 bottom-14 flex flex-col gap-2 z-10">
                    <button 
                      disabled={activeReelIndex === 0}
                      onClick={() => setActiveReelIndex(prev => prev - 1)}
                      className="bg-black/80 hover:bg-black text-white border border-[#222] hover:border-[#FF6321] px-2 py-1 rounded text-[10px] font-bold disabled:opacity-30"
                    >
                      ▲ PREV
                    </button>
                    <button 
                      disabled={activeReelIndex === reels.length - 1}
                      onClick={() => setActiveReelIndex(prev => prev + 1)}
                      className="bg-black/80 hover:bg-black text-white border border-[#222] hover:border-[#FF6321] px-2 py-1 rounded text-[10px] font-bold disabled:opacity-30"
                    >
                      ▼ NEXT
                    </button>
                  </div>

                </div>
              ) : (
                <div className="w-80 h-[320px] bg-[#0a0a0a] border border-[#222] rounded-3xl flex items-center justify-center">
                  <p className="text-xs text-[#666]">No Instagram-style reels uploaded yet.</p>
                </div>
              )}
            </motion.div>
          )}

          {/* TAB 4: PROFILE & INTERACTIVE BOOKING PORTAL */}
          {activeTab === 'profile' && (
            <motion.div 
              key="profile-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                
                {/* Left: Detailed Info */}
                <div className="sm:col-span-2 space-y-4">
                  <div className="bg-[#0a0a0a] p-4 rounded-2xl border border-[#222] shadow-xl space-y-2">
                    <h3 className="font-extrabold text-sm text-white flex items-center gap-1.5">
                      <User className="w-4 h-4 text-[#FF6321]" />
                      About Seller & Business Description
                    </h3>
                    <p className="text-xs text-[#888] leading-relaxed">{shop.description}</p>
                    <div className="bg-[#111] p-2.5 rounded-xl border border-[#222] mt-3 text-xs text-[#888] space-y-1">
                      <p><strong>📍 Corporate Head Office:</strong> {shop.address}</p>
                      <p><strong>🌐 District Branches:</strong> {shop.branches ? shop.branches.join(", ") : "Coimbatore"}</p>
                      <p><strong>🏷️ Level Tier:</strong> {shop.frame.toUpperCase()} RENT TIER</p>
                    </div>
                  </div>

                  {/* Shop Packages Grid list */}
                  <div className="space-y-2">
                    <h4 className="font-bold text-xs text-white px-1">Available Standard Packages</h4>
                    <div className="grid grid-cols-1 gap-3">
                      {packages.map((pkg) => (
                        <div key={pkg.id} className="bg-[#0a0a0a] p-3.5 rounded-2xl border border-[#222] hover:border-[#FF6321]/30 shadow-xl flex justify-between items-center text-white">
                          <div>
                            <span className="text-xs font-extrabold text-white block">{pkg.name}</span>
                            <span className="text-[10px] text-[#888] leading-snug block mt-0.5">{pkg.description}</span>
                            <span className="text-[9px] bg-[#111] text-[#888] border border-[#222] px-2 py-0.5 rounded-full inline-block mt-1 font-mono">{pkg.unit}</span>
                          </div>
                          <div className="text-right">
                            <span className="text-sm font-black text-[#FF6321] block">₹{pkg.price.toLocaleString('en-IN')}</span>
                            <button 
                              onClick={() => {
                                setSelectedPackage(pkg);
                                setTotalPrice(pkg.price);
                                setAdvanceAmount(Math.floor(pkg.price * 0.2));
                                setBookingStep('details');
                                setShowBookModal(true);
                              }}
                              className="text-[10px] bg-gradient-to-tr from-[#FF6321] to-[#F27D26] hover:scale-[1.02] text-white px-2.5 py-1 rounded-lg font-bold mt-1.5 transition-all shadow-[0_0_15px_rgba(255,99,33,0.2)]"
                            >
                              Choose Plan
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right: Interaction Channels (Book Now, Chat, Call) */}
                <div className="space-y-4">
                  <div className="bg-[#0a0a0a] p-4 rounded-2xl border border-[#222] shadow-xl text-center space-y-3">
                    <span className="text-[10px] font-bold text-[#666] uppercase tracking-widest block">SECURE ACTIONS</span>
                    
                    {/* Primary Booking CTA */}
                    <button 
                      id="btn-book-now"
                      onClick={handleBookNow}
                      className="w-full bg-gradient-to-tr from-[#FF6321] to-[#F27D26] hover:scale-[1.01] text-white py-3 rounded-xl font-bold text-xs shadow-[0_0_20px_rgba(255,99,33,0.25)] transition-all flex items-center justify-center gap-1.5"
                    >
                      <Calendar className="w-4 h-4" />
                      BOOK SERVICE NOW
                    </button>

                    <div className="grid grid-cols-2 gap-2">
                      
                      {/* WhatsApp-Style Chat (Hidden Phone details) */}
                      <button 
                        onClick={() => {
                          setChatMessages([
                            { sender: 'seller', text: `Vanakkam! Thanks for viewing ${shop.businessName}. How can we customize our services for your event?`, time: 'Just now' }
                          ]);
                          setShowChatModal(true);
                        }}
                        className="bg-[#111] hover:bg-[#1a1a1a] text-[#888] hover:text-[#FF6321] py-2.5 rounded-xl border border-[#222] hover:border-[#FF6321]/50 text-xs font-bold transition-colors flex items-center justify-center gap-1"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        Chat (Live)
                      </button>

                      {/* Caller Option (Hiding Phone) */}
                      <button 
                        onClick={() => setShowCallModal(true)}
                        className="bg-[#111] hover:bg-[#1a1a1a] text-[#888] hover:text-[#FF6321] py-2.5 rounded-xl border border-[#222] hover:border-[#FF6321]/50 text-xs font-bold transition-colors flex items-center justify-center gap-1"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        Call Seller
                      </button>

                    </div>

                    <div className="text-[9px] text-[#666] font-mono mt-1 flex items-center justify-center gap-1">
                      <CheckCircle className="w-3 h-3 text-green-500" />
                      Payments managed via Razorpay
                    </div>
                  </div>
                </div>

              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>

      {/* MODAL 1: RAZORPAY PAYMENT & BOOKING MODAL */}
      <AnimatePresence>
        {showBookModal && (
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-40 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#0a0a0a] rounded-3xl shadow-2xl border border-[#222] w-full max-w-md overflow-hidden flex flex-col max-h-[360px]"
            >
              
              {/* Header */}
              <div className="bg-[#111] text-white p-4 border-b border-[#222] flex justify-between items-center">
                <div className="flex items-center gap-1.5">
                  <CreditCard className="w-5 h-5 text-[#FF6321]" />
                  <span className="font-bold text-sm">Giggl Checkout Portal</span>
                </div>
                <button 
                  onClick={() => setShowBookModal(false)}
                  className="text-white/60 hover:text-white text-xs font-bold"
                >
                  Cancel
                </button>
              </div>

              {/* Scrollable Form Body */}
              <div className="flex-1 p-5 overflow-y-auto">
                <AnimatePresence mode="wait">
                  
                  {/* STEP 1: EVENT DETAILS */}
                  {bookingStep === 'details' && (
                    <motion.div 
                      key="step-details"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      className="space-y-4"
                    >
                      <h3 className="font-extrabold text-sm text-white">Configure Event Details</h3>
                      
                      <div className="grid grid-cols-1 gap-3">
                        <div>
                          <label className="block text-[10px] text-[#666] font-bold mb-1">CHOOSE SERVICE PACKAGE</label>
                          <select 
                            value={selectedPackage?.id || ""}
                            onChange={(e) => handlePackageChange(e.target.value)}
                            className="w-full px-3 py-2 border border-[#222] rounded-xl text-xs bg-[#111] text-white font-semibold focus:border-[#FF6321] focus:outline-none"
                          >
                            {packages.map(p => (
                              <option key={p.id} value={p.id} className="bg-black text-white">{p.name} (₹{p.price.toLocaleString('en-IN')})</option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-[10px] text-[#666] font-bold mb-1">EVENT DATE</label>
                          <input 
                            type="date"
                            value={eventDate}
                            onChange={(e) => setEventDate(e.target.value)}
                            className="w-full px-3 py-2 border border-[#222] rounded-xl text-xs bg-[#111] text-white font-semibold focus:border-[#FF6321] focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="bg-[#111] p-3 rounded-xl border border-[#222] flex justify-between items-center text-xs">
                        <div>
                          <span className="text-[#666] block text-[9px] font-bold">TOTAL PAYABLE AMOUNT</span>
                          <span className="font-black text-white text-sm">₹{totalPrice.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-[#FF6321] block text-[9px] font-bold">20% ADVANCE SECURE AMOUNT</span>
                          <span className="font-black text-[#FF6321] text-sm">₹{advanceAmount.toLocaleString('en-IN')}</span>
                        </div>
                      </div>

                      <button
                        onClick={initiatePayment}
                        className="w-full bg-gradient-to-tr from-[#FF6321] to-[#F27D26] text-white py-2.5 rounded-xl text-xs font-bold transition-all shadow-[0_0_15px_rgba(255,99,33,0.2)] mt-2"
                      >
                        PROCEED TO PAY ADVANCE
                      </button>
                    </motion.div>
                  )}

                  {/* STEP 2: RAZORPAY SECURE PAYMENT PANEL */}
                  {bookingStep === 'payment' && (
                    <motion.div 
                      key="step-payment"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      className="space-y-4"
                    >
                      <div className="flex items-center justify-between border-b border-[#222] pb-2 mb-2">
                        <span className="font-bold text-xs text-white">Select Razorpay Payment Gateway</span>
                        <span className="text-xs font-black text-[#FF6321]">₹{advanceAmount.toLocaleString('en-IN')}</span>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <button 
                          onClick={() => setPaymentMethod('upi')}
                          className={`p-3 rounded-xl border text-xs font-bold text-center flex flex-col items-center gap-1 transition-all ${
                            paymentMethod === 'upi' ? "bg-gradient-to-tr from-[#FF6321] to-[#F27D26] border-[#FF6321] text-white" : "bg-[#111] text-[#888] border-[#222] hover:text-white"
                          }`}
                        >
                          <span className="text-base">📱</span>
                          <span>UPI / GPay</span>
                        </button>
                        <button 
                          onClick={() => setPaymentMethod('card')}
                          className={`p-3 rounded-xl border text-xs font-bold text-center flex flex-col items-center gap-1 transition-all ${
                            paymentMethod === 'card' ? "bg-gradient-to-tr from-[#FF6321] to-[#F27D26] border-[#FF6321] text-white" : "bg-[#111] text-[#888] border-[#222] hover:text-white"
                          }`}
                        >
                          <span className="text-base">💳</span>
                          <span>Card</span>
                        </button>
                        <button 
                          onClick={() => setPaymentMethod('netbanking')}
                          className={`p-3 rounded-xl border text-xs font-bold text-center flex flex-col items-center gap-1 transition-all ${
                            paymentMethod === 'netbanking' ? "bg-gradient-to-tr from-[#FF6321] to-[#F27D26] border-[#FF6321] text-white" : "bg-[#111] text-[#888] border-[#222] hover:text-white"
                          }`}
                        >
                          <span className="text-base">🏦</span>
                          <span>Net Bank</span>
                        </button>
                      </div>

                      {paymentMethod === 'upi' && (
                        <div className="bg-[#111] p-2 rounded-xl border border-[#222]">
                          <label className="block text-[8px] text-[#666] font-bold mb-1 uppercase">ENTER UPI ID</label>
                          <input 
                            type="text" 
                            placeholder="siva@okhdfcbank" 
                            className="w-full px-2 py-1.5 bg-black border border-[#222] text-white rounded-lg text-xs font-mono focus:border-[#FF6321] focus:outline-none"
                          />
                        </div>
                      )}

                      <div className="text-[10px] text-[#888] bg-[#111] p-2 rounded-lg border border-[#222] flex items-center gap-1 leading-snug">
                        <ShieldAlert className="w-3.5 h-3.5 text-yellow-500 flex-shrink-0" />
                        <span>Razorpay Test mode is active. Click mock pay to complete. No real funds are transferred.</span>
                      </div>

                      <button
                        onClick={handleRazorpayMockPay}
                        disabled={isProcessingPayment}
                        className="w-full bg-gradient-to-tr from-[#FF6321] to-[#F27D26] text-white py-2.5 rounded-xl text-xs font-bold disabled:opacity-50 transition-all flex items-center justify-center gap-1.5 shadow-[0_0_20px_rgba(255,99,33,0.2)]"
                      >
                        {isProcessingPayment ? (
                          <>
                            <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            <span>Processing Signature...</span>
                          </>
                        ) : (
                          <span>AUTHORIZE PAY ₹{advanceAmount}</span>
                        )}
                      </button>
                    </motion.div>
                  )}

                  {/* STEP 3: TRANSACTION SUCCESS & CONFIRMATION */}
                  {bookingStep === 'success' && (
                    <motion.div 
                      key="step-success"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="text-center py-4 space-y-3"
                    >
                      <div className="w-12 h-12 bg-emerald-950 rounded-full flex items-center justify-center mx-auto text-emerald-400 border border-emerald-900 shadow-[0_0_15px_rgba(16,185,129,0.2)]">
                        <CheckCircle className="w-8 h-8" />
                      </div>
                      <h4 className="font-extrabold text-white text-sm">Advance Payment Cleared!</h4>
                      <p className="text-[11px] text-[#888] max-w-xs mx-auto">
                        Your booking with <strong>{shop.businessName}</strong> has been successfully confirmed. The 20% advance amount of ₹{advanceAmount} is secured.
                      </p>
                      
                      <div className="bg-[#111] p-2 rounded-xl border border-[#222] font-mono text-[9px] text-[#888] max-w-xs mx-auto space-y-0.5">
                        <p><strong>TRANSACTION ID:</strong> {paymentTxId}</p>
                        <p><strong>EVENT DATE:</strong> {eventDate}</p>
                        <p><strong>REMAINING AT VENUE:</strong> ₹{(totalPrice - advanceAmount).toLocaleString('en-IN')}</p>
                      </div>

                      <button
                        onClick={() => setShowBookModal(false)}
                        className="bg-gradient-to-tr from-[#FF6321] to-[#F27D26] text-white px-5 py-2 rounded-xl text-xs font-bold mt-2 hover:scale-[1.01] transition-all"
                      >
                        BACK TO SHOP PORTAL
                      </button>
                    </motion.div>
                  )}

                </AnimatePresence>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 2: WHATSAPP STYLE CHAT WITH HIDDEN PHONE NUMBERS */}
      <AnimatePresence>
        {showChatModal && (
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-40 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#0a0a0a] rounded-3xl shadow-2xl border border-[#222] w-full max-w-sm overflow-hidden flex flex-col h-[380px]"
            >
              {/* Header */}
              <div className="bg-[#111] text-white p-3 border-b border-[#222] flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <img src={shop.logoUrl} className="w-9 h-9 rounded-full object-cover border border-[#222]" alt="logo" />
                  <div>
                    <h4 className="font-bold text-xs">{shop.businessName}</h4>
                    <span className="text-[9px] text-[#666] opacity-80 block font-mono">Hidden digits: +91 94*** **531</span>
                  </div>
                </div>
                <button 
                  onClick={() => setShowChatModal(false)}
                  className="text-white/60 hover:text-white text-xs font-bold"
                >
                  Close
                </button>
              </div>

              {/* Chat Message Lists */}
              <div className="flex-1 p-4 overflow-y-auto space-y-2.5 bg-black/40">
                {chatMessages.map((msg, index) => {
                  const isUser = msg.sender === 'user';
                  return (
                    <div 
                      key={index}
                      className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                    >
                      <div className={`p-2.5 rounded-2xl max-w-[80%] text-xs shadow-sm ${
                        isUser 
                          ? "bg-gradient-to-tr from-[#FF6321] to-[#F27D26] text-white rounded-tr-none" 
                          : "bg-[#111] text-white rounded-tl-none border border-[#222]"
                      }`}>
                        <p>{msg.text}</p>
                        <span className="text-[8px] opacity-60 block text-right mt-1 font-mono">{msg.time}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Chat Send Input Box */}
              <div className="bg-[#0a0a0a] p-2.5 border-t border-[#222] flex gap-2">
                <input 
                  type="text"
                  placeholder="Type a secure message..."
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSendChatMessage()}
                  className="flex-1 px-3 py-1.5 bg-[#111] border border-[#222] rounded-full text-xs text-white focus:border-[#FF6321] focus:outline-none"
                />
                <button 
                  onClick={handleSendChatMessage}
                  className="bg-gradient-to-tr from-[#FF6321] to-[#F27D26] text-white p-2 rounded-full shadow hover:scale-105 transition-transform"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 3: IN-APP VOIP PHONE CALL OVERLAY (HIDING NUMBERS) */}
      <AnimatePresence>
        {showCallModal && (
          <div className="absolute inset-0 bg-black/95 z-50 flex flex-col justify-between items-center p-8 text-white font-sans">
            
            {/* Caller Header metadata */}
            <div className="text-center space-y-2 mt-12">
              <span className="text-[10px] tracking-widest text-[#FF6321] font-bold font-mono">GIGGL VOIP ENCRYPTED CALL</span>
              <img 
                src={shop.logoUrl} 
                alt="Seller Logo" 
                className="w-24 h-24 rounded-full border border-[#FF6321]/40 shadow-[0_0_20px_rgba(255,99,33,0.2)] mx-auto object-cover animate-pulse"
              />
              <h2 className="text-lg font-bold">{shop.businessName}</h2>
              <span className="text-xs text-[#888] font-mono block">+91 94*** **531 (Caller Unknown)</span>
              
              {isCallActive ? (
                <span className="text-emerald-400 font-mono text-xs block font-bold animate-pulse">CONNECTED • {formatTimer(callTimer)}</span>
              ) : (
                <span className="text-yellow-400 font-mono text-xs block animate-pulse">RINGING...</span>
              )}
            </div>

            {/* Quick interactive keys */}
            <div className="space-y-4 text-center">
              {!isCallActive ? (
                <div className="flex gap-4">
                  <button 
                    onClick={() => setIsCallActive(true)}
                    className="bg-emerald-600 hover:bg-emerald-500 w-14 h-14 rounded-full flex items-center justify-center font-bold shadow-lg shadow-emerald-500/20"
                  >
                    <Phone className="w-6 h-6 text-white fill-white" />
                  </button>
                  <button 
                    onClick={() => setShowCallModal(false)}
                    className="bg-red-600 hover:bg-red-500 w-14 h-14 rounded-full flex items-center justify-center font-bold shadow-lg shadow-red-500/20"
                  >
                    <ArrowLeft className="w-6 h-6 text-white" />
                  </button>
                </div>
              ) : (
                <button 
                  onClick={() => {
                    setIsCallActive(false);
                    setShowCallModal(false);
                  }}
                  className="bg-red-600 hover:bg-red-500 w-16 h-16 rounded-full flex items-center justify-center font-bold shadow-lg shadow-red-500/20 animate-bounce"
                >
                  <Phone className="w-8 h-8 text-white rotate-[135deg] fill-white" />
                </button>
              )}
              <p className="text-[10px] text-[#666] max-w-xs leading-snug">
                This call is securely routed by Giggl servers. The seller will see "Giggl Customer Call" and their number is completely hidden.
              </p>
            </div>

          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
