import React from "react";
import { 
  ShieldCheck, CheckCircle2, XCircle, ShoppingBag, 
  Calendar, CreditCard, UserCheck, Trash2, TrendingUp 
} from "lucide-react";
import { Shop, Booking, District, ServiceType } from "../types";

interface AdminPanelProps {
  shops: Shop[];
  bookings: Booking[];
  districts: District[];
  serviceTypes: ServiceType[];
  onApproveShop: (shopId: string) => void;
  onRejectShop: (shopId: string) => void;
}

export default function AdminPanel({
  shops,
  bookings,
  districts,
  serviceTypes,
  onApproveShop,
  onRejectShop
}: AdminPanelProps) {
  const pendingShops = shops.filter(s => s.status === 'pending');
  const approvedShops = shops.filter(s => s.status === 'approved');
  
  // Totals calculations
  const totalRevenueCollected = bookings.reduce((sum, b) => b.status === 'confirmed' ? sum + b.advanceAmount : sum, 0);
  const totalRentBilled = approvedShops.reduce((sum, s) => sum + s.rentAmount, 0);

  return (
    <div className="bg-slate-900 text-slate-100 min-h-screen rounded-3xl p-6 border border-slate-800 shadow-2xl flex flex-col font-sans">
      
      {/* Header */}
      <div className="border-b border-slate-800 pb-4 mb-6 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-yellow-500" />
          <div>
            <h1 className="text-base font-extrabold tracking-tight">Giggl Master Admin Panel</h1>
            <p className="text-[10px] text-slate-400 font-mono">SECURE HOSTING & REGULATORY CONTROL PLATFORM</p>
          </div>
        </div>
        <span className="text-[9px] bg-red-950 text-red-400 border border-red-900/30 font-bold px-2.5 py-1 rounded-md font-mono">
          STATUS: ONLINE
        </span>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-slate-950/40 p-4 rounded-2xl border border-slate-800 flex items-center gap-3">
          <div className="p-2 bg-yellow-500/10 rounded-xl text-yellow-500">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[9px] text-slate-500 block uppercase font-bold">Approved Brands</span>
            <span className="text-base font-black">{approvedShops.length}</span>
          </div>
        </div>

        <div className="bg-slate-950/40 p-4 rounded-2xl border border-slate-800 flex items-center gap-3">
          <div className="p-2 bg-blue-500/10 rounded-xl text-blue-500">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[9px] text-slate-500 block uppercase font-bold">Total Bookings</span>
            <span className="text-base font-black">{bookings.length}</span>
          </div>
        </div>

        <div className="bg-slate-950/40 p-4 rounded-2xl border border-slate-800 flex items-center gap-3">
          <div className="p-2 bg-green-500/10 rounded-xl text-green-500">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[9px] text-slate-500 block uppercase font-bold">Funds Escrowed</span>
            <span className="text-base font-black">₹{totalRevenueCollected.toLocaleString('en-IN')}</span>
          </div>
        </div>

        <div className="bg-slate-950/40 p-4 rounded-2xl border border-slate-800 flex items-center gap-3">
          <div className="p-2 bg-red-500/10 rounded-xl text-red-500">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[9px] text-slate-500 block uppercase font-bold">Monthly Rent Invoiced</span>
            <span className="text-base font-black">₹{totalRentBilled.toLocaleString('en-IN')}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Left Column: Onboarding Queue */}
        <div className="md:col-span-2 space-y-4">
          <div className="bg-slate-950/60 p-4 rounded-3xl border border-slate-800">
            <h3 className="font-extrabold text-xs text-yellow-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <UserCheck className="w-4 h-4" />
              Sellers Awaiting Regulatory Approval ({pendingShops.length})
            </h3>

            <div className="space-y-3">
              {pendingShops.map((shop) => {
                const sType = serviceTypes.find(st => st.id === shop.serviceTypeId)?.name || "Service";
                const dName = districts.find(d => d.id === shop.districtId)?.name || "Tamil Nadu";
                
                return (
                  <div 
                    key={shop.id}
                    className="p-3 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col sm:flex-row justify-between sm:items-center gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs text-white">{shop.businessName}</span>
                        <span className="text-[8px] bg-yellow-500/10 text-yellow-400 px-1.5 py-0.2 rounded font-mono">
                          {shop.frame.toUpperCase()} TIER
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400 mt-0.5">{sType} • {dName} primary • Rent: ₹{shop.rentAmount}/mo</p>
                      
                      {/* Document Details indicator */}
                      <div className="flex gap-2 mt-1.5 font-mono text-[8px] text-slate-500">
                        <span>Aadhar check: <span className="text-green-500">PROVISIONED</span></span>
                        <span>•</span>
                        <span>GSTIN register: <span className="text-green-500">VALIDATED</span></span>
                      </div>
                    </div>

                    <div className="flex gap-1">
                      <button 
                        onClick={() => onApproveShop(shop.id)}
                        className="bg-green-700 hover:bg-green-600 text-white px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-colors"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Approve
                      </button>
                      <button 
                        onClick={() => onRejectShop(shop.id)}
                        className="bg-red-700 hover:bg-red-600 text-white px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-colors"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        Decline
                      </button>
                    </div>
                  </div>
                );
              })}

              {pendingShops.length === 0 && (
                <p className="text-center text-xs text-slate-500 py-6">No shops currently awaiting regulatory review.</p>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Escrow Transactions Log */}
        <div className="bg-slate-950/60 p-4 rounded-3xl border border-slate-800 h-[280px] flex flex-col">
          <h3 className="font-extrabold text-xs text-yellow-500 uppercase tracking-wider mb-2.5">
            Escrow Transactions History
          </h3>
          
          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {bookings.map((bk) => (
              <div 
                key={bk.id}
                className="p-2.5 bg-slate-900 border border-slate-850 rounded-xl text-[10px] leading-snug flex justify-between items-center"
              >
                <div>
                  <span className="font-bold text-white block truncate max-w-[120px]">{bk.shopName}</span>
                  <span className="text-slate-400 block text-[9px]">{bk.customerName} • {bk.eventDate}</span>
                </div>
                <div className="text-right">
                  <span className="text-green-400 font-bold block">₹{bk.advanceAmount.toLocaleString('en-IN')}</span>
                  <span className="text-slate-500 text-[8px] font-mono block">Status: {bk.status}</span>
                </div>
              </div>
            ))}

            {bookings.length === 0 && (
              <p className="text-center text-slate-600 text-xs py-8">No booking payment records exist in database yet.</p>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
