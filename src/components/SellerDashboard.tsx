import React, { useState, useEffect } from "react";
import { 
  Building2, Plus, Calendar, DollarSign, Users, Award, 
  Settings, BarChart3, Clock, Sparkles, AlertCircle, FileText, 
  MapPin, Send, HelpCircle, CheckCircle, ArrowRight, ShieldCheck,
  Briefcase, Image as ImageIcon, Video, Layers
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Shop, ShopPackage, ShopMedia, Booking, District, ServiceType } from "../types";

interface SellerDashboardProps {
  currentUser: { id: string; fullName: string; email: string; role: string } | null;
  shops: Shop[];
  bookings: Booking[];
  districts: District[];
  serviceTypes: ServiceType[];
  onOnboardShop: (shopData: any) => void;
  onUploadMedia: (mediaData: any) => void;
  onAddPackage: (packageData: any) => void;
  onUpdateBookingStatus: (bookingId: string, status: 'accepted' | 'rejected' | 'completed') => void;
}

export default function SellerDashboard({
  currentUser,
  shops,
  bookings,
  districts,
  serviceTypes,
  onOnboardShop,
  onUploadMedia,
  onAddPackage,
  onUpdateBookingStatus
}: SellerDashboardProps) {
  // Find if this seller already has an onboarded shop
  const sellerShop = shops.find(s => s.sellerId === currentUser?.id);

  // States for Onboarding Form
  const [onboardStep, setOnboardStep] = useState(1);
  const [businessName, setBusinessName] = useState("");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [serviceTypeId, setServiceTypeId] = useState(serviceTypes[0]?.id || "");
  const [districtId, setDistrictId] = useState(districts[0]?.id || "");
  const [shopLevel, setShopLevel] = useState<'silver' | 'gold' | 'diamond'>('silver');
  const [branches, setBranches] = useState<string[]>([]);
  const [logoUrl, setLogoUrl] = useState("https://images.unsplash.com/photo-1555244162-803834f70033?w=150");
  const [bannerUrl, setBannerUrl] = useState("https://images.unsplash.com/photo-1555244162-803834f70033?w=800");
  const [aadharFile, setAadharFile] = useState<any>(null);
  const [gstFile, setGstFile] = useState<any>(null);

  // Active Seller tabs
  const [activeTab, setActiveTab] = useState<'analytics' | 'bookings' | 'packages' | 'growth-ai'>('analytics');

  // Add package modal states
  const [showAddPkg, setShowAddPkg] = useState(false);
  const [pkgName, setPkgName] = useState("");
  const [pkgPrice, setPkgPrice] = useState("");
  const [pkgUnit, setPkgUnit] = useState("per event");
  const [pkgDesc, setPkgDesc] = useState("");

  // Upload media modal states
  const [showUploadMedia, setShowUploadMedia] = useState(false);
  const [mediaType, setMediaType] = useState<'photo' | 'video' | 'reel'>('photo');
  const [mediaUrl, setMediaUrl] = useState("");
  const [thumbUrl, setThumbUrl] = useState("");

  // Seller AI states
  const [aiHistory, setAiHistory] = useState<Array<{ sender: 'user' | 'ai'; text: string }>>([
    { sender: 'ai', text: "Hello! I am your Giggl Seller Advisor AI. I can advise you on how to set up your shop levels (Silver, Gold, Diamond), manage multiple branches, or plan monthly rents. Ask me anything!" }
  ]);
  const [aiInput, setAiInput] = useState("");
  const [isAiLoading, setIsAiLoading] = useState(false);

  useEffect(() => {
    if (sellerShop && branches.length === 0) {
      setBranches([sellerShop.districtId]);
    }
  }, [sellerShop]);

  const handleBranchToggle = (dId: string) => {
    if (branches.includes(dId)) {
      if (branches.length > 1) {
        setBranches(branches.filter(id => id !== dId));
      } else {
        alert("Primary district must remain as a branch.");
      }
    } else {
      setBranches([...branches, dId]);
    }
  };

  const calculateMonthlyRent = () => {
    let base = 1500;
    if (shopLevel === 'diamond') base = 5000;
    else if (shopLevel === 'gold') base = 3000;

    // Branches charge ₹100 extra per branch beyond primary
    const branchCount = branches.length;
    if (branchCount > 1) {
      base += (branchCount - 1) * 100;
    }
    return base;
  };

  const handleOnboardingSubmit = () => {
    if (!businessName || !description || !address) {
      alert("Please fill in all details.");
      return;
    }

    const shopData = {
      sellerId: currentUser?.id,
      districtId,
      serviceTypeId,
      businessName,
      logoUrl,
      bannerUrl,
      description,
      address,
      frame: shopLevel,
      branches: branches.length > 0 ? branches : [districtId],
      rentAmount: calculateMonthlyRent(),
      kycAadhar: aadharFile ? "Aadhar_Uploaded.pdf" : "Manual_Keyed_Doc",
      kycGst: gstFile ? "GSTIN_Uploaded.pdf" : "Manual_GST_Doc"
    };

    onOnboardShop(shopData);
  };

  // Calculations for seller dashboard
  const sellerBookings = bookings.filter(b => b.shopId === sellerShop?.id);
  const confirmedBookings = sellerBookings.filter(b => b.status === 'confirmed');
  const earnedRevenue = confirmedBookings.reduce((sum, b) => sum + b.advanceAmount, 0);

  const handleCreatePackage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pkgName || !pkgPrice) return;
    
    onAddPackage({
      shopId: sellerShop?.id,
      name: pkgName,
      price: parseFloat(pkgPrice),
      unit: pkgUnit,
      description: pkgDesc
    });

    setPkgName("");
    setPkgPrice("");
    setPkgUnit("per event");
    setPkgDesc("");
    setShowAddPkg(false);
  };

  const handleCreateMedia = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mediaUrl) return;

    onUploadMedia({
      shopId: sellerShop?.id,
      type: mediaType,
      url: mediaUrl,
      thumbnailUrl: thumbUrl || "https://images.unsplash.com/photo-1544025162-d76694265947?w=150"
    });

    setMediaUrl("");
    setThumbUrl("");
    setShowUploadMedia(false);
  };

  const handleSendAiMessage = async () => {
    if (!aiInput.trim()) return;
    const userMsg = { sender: 'user' as const, text: aiInput };
    setAiHistory(prev => [...prev, userMsg]);
    setAiInput("");
    setIsAiLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMsg.text,
          agentType: 'growth',
          chatHistory: aiHistory
        })
      });
      const data = await response.json();
      setAiHistory(prev => [...prev, { sender: 'ai', text: data.reply }]);
    } catch (err) {
      setAiHistory(prev => [...prev, { sender: 'ai', text: "I'm experiencing a quick connection delay, but as your Growth advisor: Try upgrading to Diamond Level to unlock premium frames, or add Coimbatore branch to drive up to 3x customer reach!" }]);
    } finally {
      setIsAiLoading(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen rounded-3xl overflow-hidden shadow-2xl border border-slate-200 p-6 font-sans">
      
      {!sellerShop ? (
        /* ================= ONBOARDING PORTAL ================= */
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <span className="text-[10px] bg-amber-100 text-amber-900 border border-amber-800/30 font-bold px-3 py-1 rounded-full uppercase tracking-wider">
              💼 Seller Portal Onboarding
            </span>
            <h2 className="text-2xl font-black text-slate-900 leading-none">Register & Build Your Animated Shop</h2>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Follow our manual verification and upload process. Choose a tier level (Silver, Gold, Diamond) and monthly rent to launch on the Giggl cultural street!
            </p>
          </div>

          {/* Stepper bar */}
          <div className="flex justify-center items-center gap-2 mb-4 font-bold text-xs">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center border ${onboardStep >= 1 ? "bg-amber-800 text-white border-amber-800" : "bg-white text-slate-400"}`}>1</div>
            <div className="w-12 h-[2px] bg-slate-300" />
            <div className={`w-8 h-8 rounded-full flex items-center justify-center border ${onboardStep >= 2 ? "bg-amber-800 text-white border-amber-800" : "bg-white text-slate-400"}`}>2</div>
            <div className="w-12 h-[2px] bg-slate-300" />
            <div className={`w-8 h-8 rounded-full flex items-center justify-center border ${onboardStep >= 3 ? "bg-amber-800 text-white border-amber-800" : "bg-white text-slate-400"}`}>3</div>
          </div>

          <div className="bg-white p-6 rounded-3xl border shadow-sm">
            
            {/* STEP 1: LEGAL KYC DETAILS */}
            {onboardStep === 1 && (
              <div className="space-y-4">
                <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5 border-b pb-2">
                  <ShieldCheck className="w-5 h-5 text-amber-800" />
                  Legal Verification Documents (KYC/Aadhar/GST)
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="border-2 border-dashed rounded-2xl p-4 text-center hover:bg-slate-50 transition-all">
                    <span className="text-2xl block">🪪</span>
                    <span className="text-xs font-bold block text-slate-800 mt-2">Upload Aadhar ID Document</span>
                    <p className="text-[10px] text-slate-400 mt-1">Acceptable PDF/PNG formats up to 5MB.</p>
                    <input 
                      type="file" 
                      onChange={(e) => setAadharFile(e.target.files?.[0] || "Aadhar_Done")}
                      className="text-[10px] mx-auto mt-2 cursor-pointer text-slate-500"
                    />
                    {aadharFile && <p className="text-[10px] text-green-600 font-bold mt-1">✓ Aadhar attached successfully</p>}
                  </div>

                  <div className="border-2 border-dashed rounded-2xl p-4 text-center hover:bg-slate-50 transition-all">
                    <span className="text-2xl block">📄</span>
                    <span className="text-xs font-bold block text-slate-800 mt-2">Upload GSTIN Certificate</span>
                    <p className="text-[10px] text-slate-400 mt-1">Required for Gold & Diamond Tiers.</p>
                    <input 
                      type="file" 
                      onChange={(e) => setGstFile(e.target.files?.[0] || "GSTIN_Done")}
                      className="text-[10px] mx-auto mt-2 cursor-pointer text-slate-500"
                    />
                    {gstFile && <p className="text-[10px] text-green-600 font-bold mt-1">✓ GST certificate attached</p>}
                  </div>
                </div>

                <div className="text-[10px] text-slate-500 leading-relaxed bg-amber-50 p-3 rounded-xl border flex items-start gap-1.5">
                  <AlertCircle className="w-4 h-4 text-amber-800 flex-shrink-0 mt-0.5" />
                  <span>
                    Our backend compliance team reviews each seller manually within 24 hours. Ensuring true professional standards of decorators & caterers in the Coimbatore city.
                  </span>
                </div>

                <div className="flex justify-end pt-3">
                  <button 
                    onClick={() => {
                      if (!aadharFile) {
                        alert("Please upload Aadhar ID for secure validation.");
                        return;
                      }
                      setOnboardStep(2);
                    }}
                    className="bg-amber-800 hover:bg-amber-900 text-white px-5 py-2 rounded-xl text-xs font-bold flex items-center gap-1 shadow-md"
                  >
                    Next: Shop Details
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: BUSINESS CONFIGURATIONS */}
            {onboardStep === 2 && (
              <div className="space-y-4">
                <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5 border-b pb-2">
                  <Building2 className="w-5 h-5 text-amber-800" />
                  Create Your Business Portal
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] text-slate-500 font-bold mb-1 uppercase">Business Brand Name</label>
                    <input 
                      type="text"
                      placeholder="e.g. Kovai Royal Feast"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      className="w-full px-3 py-2 border rounded-xl text-xs bg-slate-50 text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-500 font-bold mb-1 uppercase">Service Category Street</label>
                    <select 
                      value={serviceTypeId}
                      onChange={(e) => setServiceTypeId(e.target.value)}
                      className="w-full px-3 py-2 border rounded-xl text-xs bg-slate-50 text-slate-800"
                    >
                      {serviceTypes.map(st => (
                        <option key={st.id} value={st.id}>{st.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-500 font-bold mb-1 uppercase">Primary District Area</label>
                    <select 
                      value={districtId}
                      onChange={(e) => {
                        setDistrictId(e.target.value);
                        setBranches([e.target.value]); // Reset branches with primary
                      }}
                      className="w-full px-3 py-2 border rounded-xl text-xs bg-slate-50 text-slate-800"
                    >
                      {districts.map(d => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-500 font-bold mb-1 uppercase">Corporate Address</label>
                    <input 
                      type="text"
                      placeholder="e.g. 102 Avinashi Road, Coimbatore"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full px-3 py-2 border rounded-xl text-xs bg-slate-50 text-slate-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] text-slate-500 font-bold mb-1 uppercase">Describe your expertise</label>
                  <textarea 
                    rows={2}
                    placeholder="We provide elite buffet services for up to 2000 guests..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-3 py-2 border rounded-xl text-xs bg-slate-50 text-slate-800"
                  />
                </div>

                <div className="flex justify-between pt-3">
                  <button 
                    onClick={() => setOnboardStep(1)}
                    className="text-slate-500 hover:text-slate-700 text-xs font-bold"
                  >
                    Back
                  </button>
                  <button 
                    onClick={() => {
                      if (!businessName || !address) {
                        alert("Please fill in business name and address.");
                        return;
                      }
                      setOnboardStep(3);
                    }}
                    className="bg-amber-800 hover:bg-amber-900 text-white px-5 py-2 rounded-xl text-xs font-bold flex items-center gap-1 shadow-md"
                  >
                    Next: Choose Tier & Frame
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: TIER LEVELS & PAYING RENTS */}
            {onboardStep === 3 && (
              <div className="space-y-4">
                <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5 border-b pb-2">
                  <Award className="w-5 h-5 text-amber-800" />
                  Choose Shop Tier, Frames & Monthly Rent
                </h3>

                {/* Tier Picker */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button 
                    onClick={() => setShopLevel('silver')}
                    className={`p-4 rounded-2xl border text-left space-y-1 transition-all ${
                      shopLevel === 'silver' ? "bg-amber-50/50 border-amber-800 ring-2 ring-amber-800/10" : "bg-white border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <span className="text-xs font-black block text-slate-800">🪵 Silver Class</span>
                    <span className="text-[11px] text-amber-800 font-black block">Rent: ₹1,500/mo</span>
                    <p className="text-[10px] text-slate-400">Standard wooden frame, standard sign board, low range listings.</p>
                  </button>

                  <button 
                    onClick={() => setShopLevel('gold')}
                    className={`p-4 rounded-2xl border text-left space-y-1 transition-all ${
                      shopLevel === 'gold' ? "bg-amber-50/50 border-amber-800 ring-2 ring-amber-800/10" : "bg-white border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <span className="text-xs font-black block text-slate-800">⭐ Gold Class</span>
                    <span className="text-[11px] text-amber-800 font-black block">Rent: ₹3,000/mo</span>
                    <p className="text-[10px] text-slate-400">Traditional brass-accented pillars, glowing sign, medium priority.</p>
                  </button>

                  <button 
                    onClick={() => setShopLevel('diamond')}
                    className={`p-4 rounded-2xl border text-left space-y-1 transition-all ${
                      shopLevel === 'diamond' ? "bg-amber-50/50 border-amber-800 ring-2 ring-amber-800/10" : "bg-white border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <span className="text-xs font-black block text-slate-800">💎 Diamond Class</span>
                    <span className="text-[11px] text-amber-800 font-black block">Rent: ₹5,000/mo</span>
                    <p className="text-[10px] text-slate-400">High-end golden canopy, majestical pillars, 2.5x visibility boost.</p>
                  </button>
                </div>

                {/* Branch Expansion Selector */}
                <div className="space-y-1">
                  <span className="block text-[10px] text-slate-500 font-bold uppercase">Multi-District Branch Expansion (+₹100/mo per extra branch)</span>
                  <div className="flex flex-wrap gap-1.5 p-3 bg-slate-50 rounded-2xl border">
                    {districts.map(d => {
                      const isPrimary = d.id === districtId;
                      const hasBranch = branches.includes(d.id);
                      return (
                        <button
                          key={d.id}
                          disabled={isPrimary}
                          onClick={() => handleBranchToggle(d.id)}
                          className={`px-3 py-1.5 rounded-full text-[10px] font-bold border transition-colors ${
                            isPrimary 
                              ? "bg-slate-200 text-slate-500 border-slate-300" 
                              : hasBranch 
                                ? "bg-amber-800 text-white border-amber-800" 
                                : "bg-white text-slate-600 hover:bg-slate-100 border-slate-200"
                          }`}
                        >
                          {d.name} {isPrimary ? "(Primary)" : ""}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Final Calculation Summary */}
                <div className="bg-amber-950 text-amber-50 p-4 rounded-2xl flex justify-between items-center">
                  <div>
                    <span className="text-[9px] text-amber-300 font-bold block uppercase tracking-widest">MONTHLY AUTOMATED RENT BILL</span>
                    <span className="text-base font-black">₹{calculateMonthlyRent().toLocaleString('en-IN')} / MONTH</span>
                  </div>
                  <div className="text-right text-[10px] text-amber-200/80 font-mono">
                    <p>Base Tier: {shopLevel.toUpperCase()}</p>
                    <p>Branches: {branches.length} ({branches.length > 1 ? `+₹${(branches.length - 1) * 100} extra` : "No surcharge"})</p>
                  </div>
                </div>

                <div className="flex justify-between pt-3">
                  <button 
                    onClick={() => setOnboardStep(2)}
                    className="text-slate-500 hover:text-slate-700 text-xs font-bold"
                  >
                    Back
                  </button>
                  <button 
                    onClick={handleOnboardingSubmit}
                    className="bg-green-700 hover:bg-green-800 text-white px-6 py-2.5 rounded-xl text-xs font-extrabold shadow-lg"
                  >
                    LAUNCH ON STREET (SUBMIT REVIEW)
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      ) : sellerShop.status === 'pending' ? (
        /* ================= PENDING APPROVAL SCREEN ================= */
        <div className="max-w-md mx-auto bg-white border rounded-3xl p-6 text-center space-y-4 shadow-xl">
          <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mx-auto text-yellow-600 border border-yellow-200">
            <Clock className="w-8 h-8 animate-spin" style={{ animationDuration: '4s' }} />
          </div>
          
          <div className="space-y-1">
            <span className="text-[9px] bg-yellow-100 text-yellow-900 px-2 py-0.5 rounded font-black uppercase">Review Pending</span>
            <h3 className="font-extrabold text-sm text-slate-900">{businessName || sellerShop.businessName} Onboarding</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Our manual regulatory check for Aadhar documents & GST credentials is underway. The admin team will verify your entry within 24 hours.
            </p>
          </div>

          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-left font-mono text-[9px] text-slate-600 space-y-0.5">
            <p><strong>Primary Address:</strong> {sellerShop.address}</p>
            <p><strong>Shop Frame Tier:</strong> {sellerShop.frame.toUpperCase()}</p>
            <p><strong>Proposed Rent:</strong> ₹{sellerShop.rentAmount}/month</p>
          </div>

          {/* Quick simulation bypass */}
          <div className="pt-2 border-t border-slate-100">
            <p className="text-[10px] text-amber-800 font-semibold mb-1">Preview Simulation Utility:</p>
            <button 
              onClick={() => {
                sellerShop.status = 'approved';
                alert("Simulating admin manual approval! Refreshing portal...");
                window.location.reload();
              }}
              className="bg-amber-800 hover:bg-amber-900 text-white px-4 py-1.5 rounded-lg text-[10px] font-bold"
            >
              🚀 Instant Self-Approve Bypass
            </button>
          </div>
        </div>
      ) : (
        /* ================= ACTIVE SELLER DASHBOARD PANEL ================= */
        <div className="space-y-6">
          
          {/* Header Banner */}
          <div className="bg-white p-4 rounded-3xl border shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-center gap-3">
              <img src={sellerShop.logoUrl} className="w-12 h-12 rounded-xl object-cover border" alt="logo" />
              <div>
                <h2 className="text-lg font-black text-slate-900">{sellerShop.businessName}</h2>
                <p className="text-xs text-slate-500 leading-none mt-1">Authorized Seller Portal • {sellerShop.frame.toUpperCase()} TIER</p>
              </div>
            </div>

            <div className="flex gap-2 text-xs font-bold">
              <button 
                onClick={() => setShowAddPkg(true)}
                className="bg-amber-800 hover:bg-amber-900 text-white px-3 py-2 rounded-xl flex items-center gap-1.5 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add Package
              </button>
              <button 
                onClick={() => setShowUploadMedia(true)}
                className="bg-slate-900 hover:bg-slate-800 text-white px-3 py-2 rounded-xl flex items-center gap-1.5 transition-colors"
              >
                <ImageIcon className="w-4 h-4" />
                Upload Media
              </button>
            </div>
          </div>

          {/* Core Analytics Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-2xl border shadow-sm flex items-center gap-3">
              <div className="p-2.5 bg-sky-100 rounded-xl text-sky-700">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block font-bold uppercase">Customer Reach</span>
                <span className="text-lg font-black text-slate-900">1,424</span>
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border shadow-sm flex items-center gap-3">
              <div className="p-2.5 bg-amber-100 rounded-xl text-amber-700">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block font-bold uppercase">Total Bookings</span>
                <span className="text-lg font-black text-slate-900">{sellerBookings.length}</span>
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border shadow-sm flex items-center gap-3">
              <div className="p-2.5 bg-green-100 rounded-xl text-green-700">
                <DollarSign className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block font-bold uppercase">Wallet Earnings</span>
                <span className="text-lg font-black text-slate-900">₹{earnedRevenue.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border shadow-sm flex items-center gap-3">
              <div className="p-2.5 bg-red-100 rounded-xl text-red-700">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block font-bold uppercase">Monthly Rent Due</span>
                <span className="text-lg font-black text-slate-900">₹{sellerShop.rentAmount}</span>
              </div>
            </div>
          </div>

          {/* Submenu Tabs */}
          <div className="flex border-b border-slate-200">
            <button 
              onClick={() => setActiveTab('analytics')}
              className={`pb-3 px-4 text-xs font-bold transition-all border-b-2 ${activeTab === 'analytics' ? "border-amber-800 text-amber-900" : "border-transparent text-slate-400 hover:text-slate-800"}`}
            >
              Analytics Logs
            </button>
            <button 
              onClick={() => setActiveTab('bookings')}
              className={`pb-3 px-4 text-xs font-bold transition-all border-b-2 ${activeTab === 'bookings' ? "border-amber-800 text-amber-900" : "border-transparent text-slate-400 hover:text-slate-800"}`}
            >
              Customer Orders ({sellerBookings.length})
            </button>
            <button 
              onClick={() => setActiveTab('packages')}
              className={`pb-3 px-4 text-xs font-bold transition-all border-b-2 ${activeTab === 'packages' ? "border-amber-800 text-amber-900" : "border-transparent text-slate-400 hover:text-slate-800"}`}
            >
              Active Branches & Setup
            </button>
            <button 
              onClick={() => setActiveTab('growth-ai')}
              className={`pb-3 px-4 text-xs font-bold transition-all border-b-2 ${activeTab === 'growth-ai' ? "border-amber-800 text-amber-900" : "border-transparent text-slate-400 hover:text-slate-800"}`}
            >
              💬 Giggl Growth AI Advisor
            </button>
          </div>

          <div className="min-h-[220px]">
            
            {/* TAB A: ANALYTICS VISUALIZER */}
            {activeTab === 'analytics' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 bg-white p-5 rounded-3xl border shadow-sm space-y-3">
                  <h4 className="font-bold text-xs text-slate-800 uppercase tracking-wider flex items-center gap-1">
                    <BarChart3 className="w-4 h-4 text-amber-800" />
                    Customer Traffic Analytics (Daily Trends)
                  </h4>
                  
                  {/* Mock Chart Area */}
                  <div className="h-32 w-full flex items-end justify-between px-4 pt-4 border-b border-l border-slate-200">
                    <div className="w-6 bg-amber-500/30 rounded-t h-12 flex items-center justify-center text-[8px] text-amber-950 font-bold">142</div>
                    <div className="w-6 bg-amber-500/40 rounded-t h-20 flex items-center justify-center text-[8px] text-amber-950 font-bold">210</div>
                    <div className="w-6 bg-amber-500/50 rounded-t h-28 flex items-center justify-center text-[8px] text-amber-950 font-bold">340</div>
                    <div className="w-6 bg-amber-800/80 rounded-t h-32 flex items-center justify-center text-[8px] text-white font-bold">424</div>
                    <div className="w-6 bg-amber-500/40 rounded-t h-16 flex items-center justify-center text-[8px] text-amber-950 font-bold">180</div>
                    <div className="w-6 bg-amber-500/50 rounded-t h-24 flex items-center justify-center text-[8px] text-amber-950 font-bold">290</div>
                  </div>
                  <div className="flex justify-between text-[9px] text-slate-400 font-mono px-2">
                    <span>Mon</span>
                    <span>Tue</span>
                    <span>Wed</span>
                    <span>Thu</span>
                    <span>Fri</span>
                    <span>Sat</span>
                  </div>
                </div>

                <div className="bg-white p-5 rounded-3xl border shadow-sm space-y-3">
                  <h4 className="font-bold text-xs text-slate-800 uppercase tracking-wider flex items-center gap-1">
                    <Sparkles className="w-4 h-4 text-yellow-500" />
                    Business Level Benefits
                  </h4>
                  <div className="space-y-2 text-xs leading-relaxed text-slate-600">
                    <p>✓ Level Tier: <strong>{sellerShop.frame.toUpperCase()}</strong></p>
                    <p>✓ Active Districts: <strong>{branches.join(", ")}</strong></p>
                    <p className="text-[10px] text-slate-400 mt-2">
                      ⭐ Upgrade your Level anytime to lock better signboards and secure primary spots along the Tamil Nadu cultural streets!
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* TAB B: CUSTOMER BOOKINGS LIST */}
            {activeTab === 'bookings' && (
              <div className="space-y-3">
                {sellerBookings.length === 0 ? (
                  <p className="text-center text-xs text-slate-400 py-10">No customer orders yet. Use Giggl AI as a customer to book your shop!</p>
                ) : (
                  sellerBookings.map((bk) => (
                    <div key={bk.id} className="bg-white p-4 rounded-2xl border shadow-sm flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-slate-900">{bk.customerName}</span>
                          <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                            bk.status === 'confirmed' ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"
                          }`}>{bk.status.toUpperCase()}</span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">Package: {bk.packageName || "Custom Menu Plan"} • Event Date: {bk.eventDate}</p>
                        <p className="text-[10px] text-slate-400 font-mono mt-0.5">Transaction ID: {bk.paymentId || "N/A"}</p>
                      </div>

                      <div className="text-right flex items-center gap-3">
                        <div>
                          <span className="text-[9px] text-slate-400 block font-bold">ADVANCE RECEIVED</span>
                          <span className="text-sm font-black text-amber-800">₹{bk.advanceAmount.toLocaleString('en-IN')}</span>
                        </div>
                        
                        {bk.status === 'pending' && (
                          <div className="flex gap-1">
                            <button 
                              onClick={() => onUpdateBookingStatus(bk.id, 'accepted')}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 rounded text-[10px] font-bold"
                            >
                              Accept
                            </button>
                            <button 
                              onClick={() => onUpdateBookingStatus(bk.id, 'rejected')}
                              className="bg-red-600 hover:bg-red-700 text-white px-2.5 py-1 rounded text-[10px] font-bold"
                            >
                              Decline
                            </button>
                          </div>
                        )}

                        {bk.status === 'confirmed' && (
                          <button 
                            onClick={() => onUpdateBookingStatus(bk.id, 'completed')}
                            className="bg-amber-800 hover:bg-amber-900 text-white px-3 py-1 rounded-xl text-[10px] font-bold"
                          >
                            Mark Complete
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* TAB C: MANAGE BRANCHES & TIER UPGRADE */}
            {activeTab === 'packages' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="bg-white p-5 rounded-3xl border shadow-sm space-y-4">
                  <h4 className="font-bold text-xs text-slate-800 uppercase tracking-wider flex items-center gap-1">
                    <MapPin className="w-4 h-4 text-amber-800" />
                    Manage Branches ({branches.length})
                  </h4>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Open shops across multiple Tamil Nadu districts. Each extra branch charges an extra ₹100/mo on top of monthly rent.
                  </p>
                  
                  <div className="grid grid-cols-2 gap-2">
                    {districts.map(d => {
                      const isPrimary = d.id === sellerShop.districtId;
                      const hasBranch = branches.includes(d.id);
                      return (
                        <button
                          key={d.id}
                          disabled={isPrimary}
                          onClick={() => {
                            if (hasBranch) {
                              setBranches(branches.filter(id => id !== d.id));
                            } else {
                              setBranches([...branches, d.id]);
                            }
                          }}
                          className={`px-2 py-2 rounded-xl text-[10px] font-bold border transition-colors ${
                            isPrimary 
                              ? "bg-slate-200 text-slate-500 border-slate-300 cursor-not-allowed" 
                              : hasBranch 
                                ? "bg-amber-800 text-white border-amber-800" 
                                : "bg-white text-slate-600 hover:bg-slate-100 border-slate-200"
                          }`}
                        >
                          {d.name} {isPrimary ? "★" : ""}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-white p-5 rounded-3xl border shadow-sm space-y-3">
                  <h4 className="font-bold text-xs text-slate-800 uppercase tracking-wider">Configure Shop Tier Frame</h4>
                  <div className="space-y-3">
                    <select 
                      value={shopLevel}
                      onChange={(e: any) => setShopLevel(e.target.value)}
                      className="w-full px-3 py-2 border rounded-xl text-xs bg-slate-50 text-slate-800"
                    >
                      <option value="silver">Silver Level Frame (₹1,500/mo)</option>
                      <option value="gold">Gold Level Frame (₹3,000/mo)</option>
                      <option value="diamond">Diamond Level Frame (₹5,000/mo)</option>
                    </select>

                    <div className="p-3 bg-amber-50 border border-amber-100 rounded-xl text-[11px] text-amber-900 leading-relaxed">
                      ★ Active branches + shop tier level are recalculated immediately. Rent payments are adjusted into your weekly wallet payouts.
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB D: GIGGL ADVISOR AI CHAT */}
            {activeTab === 'growth-ai' && (
              <div className="bg-white rounded-3xl border shadow-sm flex flex-col h-[280px]">
                
                {/* Messages Panel */}
                <div className="flex-1 p-4 overflow-y-auto space-y-3">
                  {aiHistory.map((msg, index) => (
                    <div 
                      key={index}
                      className={`flex ${msg.sender === 'user' ? "justify-end" : "justify-start"}`}
                    >
                      <div className={`p-2.5 rounded-2xl max-w-[80%] text-xs shadow-sm leading-relaxed ${
                        msg.sender === 'user' 
                          ? "bg-amber-800 text-white rounded-tr-none" 
                          : "bg-slate-100 text-slate-800 rounded-tl-none border"
                      }`}>
                        {msg.text}
                      </div>
                    </div>
                  ))}
                  {isAiLoading && (
                    <div className="flex justify-start">
                      <div className="p-2.5 bg-slate-100 text-slate-800 rounded-2xl rounded-tl-none border text-xs flex items-center gap-1">
                        <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0s' }} />
                        <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                        <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
                      </div>
                    </div>
                  )}
                </div>

                {/* Input Panel */}
                <div className="p-2.5 border-t flex gap-2">
                  <input 
                    type="text"
                    placeholder="Ask business growth advisor..."
                    value={aiInput}
                    onChange={(e) => setAiInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSendAiMessage()}
                    className="flex-1 px-3 py-1.5 border rounded-full text-xs text-slate-800 focus:outline-amber-800"
                  />
                  <button 
                    onClick={handleSendAiMessage}
                    className="bg-amber-800 hover:bg-amber-900 text-white p-2 rounded-full"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>

              </div>
            )}

          </div>

          {/* ================= MODALS ================= */}

          {/* MODAL: ADD PACKAGE */}
          <AnimatePresence>
            {showAddPkg && (
              <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <motion.div 
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  className="bg-white rounded-3xl shadow-2xl border border-slate-100 w-full max-w-sm overflow-hidden"
                >
                  <form onSubmit={handleCreatePackage}>
                    <div className="bg-amber-900 text-white p-4 flex justify-between items-center">
                      <span className="font-bold text-xs flex items-center gap-1.5">
                        <Plus className="w-4 h-4" /> Add Service Package
                      </span>
                      <button type="button" onClick={() => setShowAddPkg(false)} className="text-white/60 hover:text-white text-xs">Close</button>
                    </div>

                    <div className="p-4 space-y-3 text-xs text-slate-700">
                      <div>
                        <label className="block text-[9px] text-slate-500 font-bold mb-1">PACKAGE NAME</label>
                        <input 
                          type="text" 
                          required
                          value={pkgName}
                          onChange={(e) => setPkgName(e.target.value)}
                          placeholder="e.g. Royal Wedding Feast"
                          className="w-full px-3 py-2 border rounded-xl"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[9px] text-slate-500 font-bold mb-1">PRICE (INR)</label>
                          <input 
                            type="number" 
                            required
                            value={pkgPrice}
                            onChange={(e) => setPkgPrice(e.target.value)}
                            placeholder="150000"
                            className="w-full px-3 py-2 border rounded-xl"
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] text-slate-500 font-bold mb-1">UNIT</label>
                          <input 
                            type="text" 
                            value={pkgUnit}
                            onChange={(e) => setPkgUnit(e.target.value)}
                            placeholder="per 100 guests"
                            className="w-full px-3 py-2 border rounded-xl"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-[9px] text-slate-500 font-bold mb-1">DESCRIPTION</label>
                        <textarea 
                          rows={2}
                          value={pkgDesc}
                          onChange={(e) => setPkgDesc(e.target.value)}
                          placeholder="Includes buffet starter + main dessert..."
                          className="w-full px-3 py-2 border rounded-xl"
                        />
                      </div>
                    </div>

                    <div className="p-3 border-t bg-slate-50 flex justify-end gap-2 text-xs">
                      <button type="button" onClick={() => setShowAddPkg(false)} className="px-3 py-1.5 rounded-lg border">Cancel</button>
                      <button type="submit" className="bg-amber-800 text-white px-4 py-1.5 rounded-lg font-bold">Publish Package</button>
                    </div>
                  </form>
                </motion.div>
              </div>
            )}
          </AnimatePresence>

          {/* MODAL: UPLOAD MEDIA */}
          <AnimatePresence>
            {showUploadMedia && (
              <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <motion.div 
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  className="bg-white rounded-3xl shadow-2xl border border-slate-100 w-full max-w-sm overflow-hidden"
                >
                  <form onSubmit={handleCreateMedia}>
                    <div className="bg-amber-900 text-white p-4 flex justify-between items-center">
                      <span className="font-bold text-xs flex items-center gap-1.5">
                        <ImageIcon className="w-4 h-4" /> Upload Creative Portfolio Media
                      </span>
                      <button type="button" onClick={() => setShowUploadMedia(false)} className="text-white/60 hover:text-white text-xs">Close</button>
                    </div>

                    <div className="p-4 space-y-3 text-xs text-slate-700">
                      <div>
                        <label className="block text-[9px] text-slate-500 font-bold mb-1">MEDIA TYPE</label>
                        <select 
                          value={mediaType}
                          onChange={(e: any) => setMediaType(e.target.value)}
                          className="w-full px-3 py-2 border rounded-xl"
                        >
                          <option value="photo">Photo (Pinterest Wall)</option>
                          <option value="video">Video (YouTube Player)</option>
                          <option value="reel">Reel (Instagram Vertical)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[9px] text-slate-500 font-bold mb-1">MEDIA SOURCE URL</label>
                        <input 
                          type="text" 
                          required
                          value={mediaUrl}
                          onChange={(e) => setMediaUrl(e.target.value)}
                          placeholder="https://example.com/photo.jpg"
                          className="w-full px-3 py-2 border rounded-xl"
                        />
                      </div>

                      {mediaType !== 'photo' && (
                        <div>
                          <label className="block text-[9px] text-slate-500 font-bold mb-1">COVER THUMBNAIL URL</label>
                          <input 
                            type="text" 
                            value={thumbUrl}
                            onChange={(e) => setThumbUrl(e.target.value)}
                            placeholder="https://example.com/thumbnail.jpg"
                            className="w-full px-3 py-2 border rounded-xl"
                          />
                        </div>
                      )}
                    </div>

                    <div className="p-3 border-t bg-slate-50 flex justify-end gap-2 text-xs">
                      <button type="button" onClick={() => setShowUploadMedia(false)} className="px-3 py-1.5 rounded-lg border">Cancel</button>
                      <button type="submit" className="bg-amber-800 text-white px-4 py-1.5 rounded-lg font-bold">Upload Portfolio</button>
                    </div>
                  </form>
                </motion.div>
              </div>
            )}
          </AnimatePresence>

        </div>
      )}

    </div>
  );
}
