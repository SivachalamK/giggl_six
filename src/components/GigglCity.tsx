import React, { useState, useEffect, useRef } from "react";
import { 
  Compass, MapPin, CloudRain, Sun, Snowflake, Cloud, 
  ChevronRight, ArrowLeft, Bus, FlameKindling, Ticket, 
  HelpCircle, UserCheck, ShieldCheck, DoorOpen 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { District, ServiceType, Shop, WeatherInfo } from "../types";

interface GigglCityProps {
  currentDistrict: District;
  onSelectDistrict: (d: District) => void;
  currentServiceType: ServiceType | null;
  onSelectServiceType: (st: ServiceType | null) => void;
  shops: Shop[];
  onEnterShop: (shop: Shop) => void;
  weather: WeatherInfo | null;
  onChangeDate: (date: string) => void;
  eventDate: string;
  isBusAnimating: boolean;
  setIsBusAnimating: (val: boolean) => void;
  districts: District[];
  serviceTypes: ServiceType[];
  triggerBusAnimation: (targetDistrict: District, callback: () => void) => void;
}

export default function GigglCity({
  currentDistrict,
  onSelectDistrict,
  currentServiceType,
  onSelectServiceType,
  shops,
  onEnterShop,
  weather,
  onChangeDate,
  eventDate,
  isBusAnimating,
  setIsBusAnimating,
  districts,
  serviceTypes,
  triggerBusAnimation
}: GigglCityProps) {
  const [showDistrictSelector, setShowDistrictSelector] = useState(false);
  const [showWeatherConfig, setShowWeatherConfig] = useState(false);
  const [activeShopDoorOpen, setActiveShopDoorOpen] = useState<string | null>(null);
  const [characterPosition, setCharacterPosition] = useState(20); // 0-100% along the street
  const streetContainerRef = useRef<HTMLDivElement>(null);

  // Keyboard navigation along the street (left & right arrow keys)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        setCharacterPosition(prev => Math.max(0, prev - 3));
      } else if (e.key === "ArrowRight") {
        setCharacterPosition(prev => Math.min(95, prev + 3));
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Filter approved shops in the active district
  const districtShops = shops.filter(shop => 
    shop.status === 'approved' && 
    (shop.districtId === currentDistrict.id || shop.branches?.includes(currentDistrict.id))
  );

  const filteredShops = currentServiceType 
    ? districtShops.filter(shop => shop.serviceTypeId === currentServiceType.id)
    : districtShops;

  // Render weather particle effects on canvas/CSS overlay
  const renderWeatherEffect = () => {
    if (!weather) return null;
    const cond = weather.condition;
    
    if (cond === 'rain') {
      return (
        <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
          {Array.from({ length: 40 }).map((_, i) => {
            const delay = Math.random() * 2;
            const left = Math.random() * 100;
            const duration = 0.5 + Math.random() * 0.5;
            return (
              <div 
                key={`rain-${i}`}
                className="absolute w-[1.5px] h-8 bg-blue-300/60 rounded"
                style={{
                  left: `${left}%`,
                  top: `-40px`,
                  animation: `fall ${duration}s linear infinite`,
                  animationDelay: `${delay}s`
                }}
              />
            );
          })}
          <style>{`
            @keyframes fall {
              to { transform: translateY(110vh) rotate(10deg); }
            }
          `}</style>
        </div>
      );
    }

    if (cond === 'winter') {
      return (
        <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden bg-slate-900/10">
          {Array.from({ length: 30 }).map((_, i) => {
            const delay = Math.random() * 5;
            const left = Math.random() * 100;
            const duration = 3 + Math.random() * 4;
            return (
              <div 
                key={`snow-${i}`}
                className="absolute w-2 h-2 bg-white rounded-full opacity-70 blur-[0.5px]"
                style={{
                  left: `${left}%`,
                  top: `-20px`,
                  animation: `snowfall ${duration}s linear infinite`,
                  animationDelay: `${delay}s`
                }}
              />
            );
          })}
          <style>{`
            @keyframes snowfall {
              to { transform: translateY(110vh) translateX(${Math.random() * 40 - 20}px); }
            }
          `}</style>
        </div>
      );
    }

    if (cond === 'summer') {
      return (
        <div className="absolute inset-0 pointer-events-none z-10 bg-amber-500/5 mix-blend-overlay">
          {/* Heat waves */}
          <div className="absolute top-0 right-10 w-48 h-48 bg-yellow-400/20 rounded-full blur-3xl animate-pulse" />
          <div className="absolute top-1/3 left-1/4 w-96 h-20 bg-yellow-300/5 rounded-full blur-2xl animate-pulse skew-y-6" />
        </div>
      );
    }

    if (cond === 'cloudy') {
      return (
        <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden bg-slate-500/5">
          <div className="absolute top-4 w-40 h-10 bg-white/40 rounded-full blur-md animate-cloud-drift-1" style={{ left: '-150px' }} />
          <div className="absolute top-12 w-60 h-14 bg-white/30 rounded-full blur-md animate-cloud-drift-2" style={{ left: '-250px' }} />
          <style>{`
            @keyframes drift {
              to { transform: translateX(115vw); }
            }
            .animate-cloud-drift-1 { animation: drift 45s linear infinite; }
            .animate-cloud-drift-2 { animation: drift 65s linear infinite; animation-delay: 15s; }
          `}</style>
        </div>
      );
    }

    return null;
  };

  const handleDoorPull = (shop: Shop) => {
    setActiveShopDoorOpen(shop.id);
    // Timeout to simulate transition after door pulls open
    setTimeout(() => {
      onEnterShop(shop);
      setActiveShopDoorOpen(null);
    }, 1200);
  };

  return (
    <div className="relative w-full h-[580px] bg-[#050505] bg-[url('https://www.transparenttextures.com/patterns/dark-matter.png')] bg-repeat rounded-3xl border border-[#222] shadow-2xl overflow-hidden font-sans">
      
      {/* Traditional Tamil Decor: Maavilai Thoranam (Mango Leaves Garland) in Dark Aesthetic */}
      <div className="absolute top-0 left-0 right-0 h-10 z-20 overflow-hidden flex justify-around pointer-events-none">
        {Array.from({ length: 18 }).map((_, i) => (
          <div key={`thoranam-${i}`} className="relative flex flex-col items-center">
            {/* Hanging chain */}
            <div className="w-[2px] h-2 bg-[#333]" />
            {/* Mango leaf shape */}
            <div className="w-4 h-8 bg-emerald-950 border border-emerald-500/20 rounded-b-full shadow-md flex items-center justify-center transform origin-top rotate-3 animate-wiggle">
              <div className="w-[1px] h-6 bg-emerald-700/60" />
            </div>
          </div>
        ))}
      </div>

      {/* Weather Particle Layer */}
      {renderWeatherEffect()}

      {/* Foreground Header Overlay */}
      <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-30">
        
        {/* District & Location Marker */}
        <div className="flex gap-2">
          <button 
            id="btn-district-selector"
            onClick={() => setShowDistrictSelector(!showDistrictSelector)}
            className="flex items-center gap-2 bg-[#0a0a0a]/95 hover:bg-[#111] text-white border border-[#333] hover:border-[#FF6321] px-4 py-2 rounded-2xl shadow-lg transition-all hover:scale-105 font-semibold text-sm"
          >
            <MapPin className="w-5 h-5 text-[#FF6321] animate-bounce" />
            <span>{currentDistrict.name} District</span>
            <ChevronRight className="w-4 h-4 text-[#FF6321]/60 rotate-90" />
          </button>

          {/* Quick Clear Service filter */}
          {currentServiceType && (
            <button 
              onClick={() => onSelectServiceType(null)}
              className="flex items-center gap-1.5 bg-red-950/80 hover:bg-red-900 text-red-200 px-3 py-1 rounded-full border border-red-800/40 text-xs font-semibold"
            >
              <span>{currentServiceType.name}</span>
              <span>×</span>
            </button>
          )}
        </div>

        {/* Weather Indicator & Date Picker */}
        <div className="flex gap-2 items-center">
          <button
            id="btn-weather-config"
            onClick={() => setShowWeatherConfig(!showWeatherConfig)}
            className="flex items-center gap-2 bg-[#0a0a0a]/95 hover:bg-[#111] text-white border border-[#333] hover:border-[#FF6321] px-4 py-2 rounded-2xl shadow-lg transition-all hover:scale-105 font-semibold text-sm"
          >
            {weather?.condition === 'rain' && <CloudRain className="w-5 h-5 text-blue-400 animate-pulse" />}
            {weather?.condition === 'summer' && <Sun className="w-5 h-5 text-amber-500 animate-spin" style={{ animationDuration: '8s' }} />}
            {weather?.condition === 'winter' && <Snowflake className="w-5 h-5 text-sky-400 animate-pulse" />}
            {weather?.condition === 'cloudy' && <Cloud className="w-5 h-5 text-slate-500" />}
            
            <span className="capitalize">{weather?.condition || 'Summer'} ({weather?.temperature}°C)</span>
          </button>
        </div>
      </div>

      {/* District Selector Slide-over Modal */}
      <AnimatePresence>
        {showDistrictSelector && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="absolute inset-x-6 top-16 bg-[#0a0a0a]/95 backdrop-blur-md rounded-3xl border border-[#222] shadow-2xl z-40 p-6"
          >
            <div className="flex justify-between items-center mb-4 border-b pb-2 border-[#222]">
              <h3 className="font-bold text-white text-base flex items-center gap-2">
                <Compass className="w-5 h-5 text-[#FF6321]" />
                Select Event District (38 Districts of Tamil Nadu)
              </h3>
              <button 
                onClick={() => setShowDistrictSelector(false)}
                className="text-[#666] hover:text-white font-bold transition-colors"
              >
                Close
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 max-h-[220px] overflow-y-auto pr-1">
              {districts.map((d) => (
                <button
                  key={d.id}
                  onClick={() => {
                    setShowDistrictSelector(false);
                    // Smooth transit
                    triggerBusAnimation(d, () => {
                      onSelectDistrict(d);
                    });
                  }}
                  className={`px-3 py-2.5 rounded-xl text-xs font-semibold text-center border transition-all ${
                    currentDistrict.id === d.id 
                      ? "bg-gradient-to-tr from-[#FF6321] to-[#F27D26] text-white border-[#FF6321] shadow-[0_0_15px_rgba(255,99,33,0.25)]" 
                      : "bg-[#111] text-[#888] hover:bg-[#1a1a1a] hover:text-white border-[#222]"
                  }`}
                >
                  {d.name}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-[#666] mt-3 text-center font-mono">
              ★ Choosing Coimbatore triggers the classic yellow Giggl bus to pickup & drop off!
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Weather Selector Modal */}
      <AnimatePresence>
        {showWeatherConfig && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute right-6 top-16 bg-[#0a0a0a] rounded-3xl border border-[#222] shadow-2xl z-40 p-5 w-80"
          >
            <div className="flex justify-between items-center mb-3">
              <h4 className="font-bold text-white text-sm">Event Date & Weather Plan</h4>
              <button onClick={() => setShowWeatherConfig(false)} className="text-[#666] hover:text-white text-xs">Close</button>
            </div>
            
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] text-[#888] font-semibold mb-1">YOUR EVENT DATE</label>
                <input 
                  type="date"
                  value={eventDate}
                  onChange={(e) => onChangeDate(e.target.value)}
                  className="w-full px-3 py-2 border border-[#222] rounded-xl text-xs text-white bg-[#111] focus:border-[#FF6321] focus:outline-none"
                />
              </div>

              <div className="bg-[#111] p-2.5 rounded-xl text-center border border-[#222]">
                <span className="text-[11px] text-[#FF6321] font-semibold block mb-1">Deterministic Forecast Result</span>
                <div className="flex justify-center items-center gap-1.5 text-xs text-white font-mono">
                  <span>Month: {new Date(eventDate).toLocaleString('default', { month: 'long' })}</span>
                  <span>•</span>
                  <span className="font-bold underline text-[#FF6321]">{weather?.condition?.toUpperCase()}</span>
                </div>
                <p className="text-[10px] text-[#666] mt-1 leading-snug">
                  Tamil Nadu seasons: Rainy in Nov-Dec, Winter in Jan-Feb, Summer in Mar-Jun, Cloudy in Jul-Sep.
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Background Cultural Artwork - Temple Tower silhouette, Coconut Trees */}
      <div className="absolute bottom-16 inset-x-0 h-48 pointer-events-none select-none z-0 opacity-20">
        <svg viewBox="0 0 1000 200" className="w-full h-full fill-[#111]/80">
          {/* Temple Gopuram silhouette */}
          <path d="M 120 200 L 120 120 L 135 120 L 135 100 L 150 100 L 150 80 L 165 80 L 165 60 L 180 60 L 180 40 L 195 40 L 195 20 L 205 20 L 205 40 L 220 40 L 220 60 L 235 60 L 235 80 L 250 80 L 250 100 L 265 100 L 265 120 L 280 120 L 280 200 Z" />
          {/* Distant mountains/hills */}
          <path d="M 0 200 Q 150 130 350 200 Q 550 140 750 200 Q 880 150 1000 200 Z" />
          {/* Coconut trees */}
          <path d="M 60 200 Q 65 170 80 150 M 80 150 Q 60 140 50 155 M 80 150 Q 70 130 90 135 M 80 150 Q 90 140 105 150 M 80 150 Q 100 160 90 165" stroke="#222" strokeWidth="2.5" fill="none" />
          <path d="M 850 200 Q 845 160 830 140 M 830 140 Q 810 135 800 150 M 830 140 Q 820 120 840 125 M 830 140 Q 845 130 855 145" stroke="#222" strokeWidth="2.5" fill="none" />
        </svg>
      </div>

      {/* Category streets indicator boards */}
      <div className="absolute bottom-28 left-4 bg-[#0a0a0a]/90 text-white p-2.5 rounded-xl border border-[#222] z-10 shadow-[0_4px_20px_rgba(0,0,0,0.6)] text-[10px] font-mono leading-tight">
        <p className="font-bold border-b border-[#222] pb-1 mb-1 text-center text-[#FF6321]">
          📍 {currentDistrict.name.toUpperCase()} STREETS
        </p>
        <p className="text-[#888]">Category: {currentServiceType ? currentServiceType.name : "All Streets"}</p>
        <p className="text-[#FF6321]">Total Shops: {filteredShops.length}</p>
      </div>

      {/* STREET GROUND AND CAROUSEL WRAPPER */}
      <div 
        ref={streetContainerRef}
        className="absolute bottom-0 left-0 right-0 h-44 bg-gradient-to-b from-[#111] via-[#0d0d0d] to-[#111] border-t-8 border-[#222] flex items-end px-10 pb-4 overflow-x-auto select-none overflow-y-hidden"
        style={{ scrollBehavior: "smooth" }}
      >
        
        {/* Street Lines / Traditional Kolam Drawing on road */}
        <div className="absolute inset-x-0 bottom-1 h-3 pointer-events-none opacity-10 flex justify-around">
          {Array.from({ length: 15 }).map((_, i) => (
            <div key={`kolam-${i}`} className="w-10 h-10 border border-zinc-800 rounded-full flex items-center justify-center transform rotate-45">
              <div className="w-4 h-4 border border-zinc-800" />
            </div>
          ))}
        </div>

        {/* Animated shops lined up on the street */}
        <div className="relative w-[1500px] h-full flex items-end gap-16 pb-1">
          
          {filteredShops.length === 0 ? (
            <div className="absolute inset-x-0 bottom-4 flex flex-col items-center justify-center text-[#666]">
              <p className="font-semibold text-sm">No active shops on this street yet.</p>
              <p className="text-xs opacity-70">Log in as a seller or use admin panel to onboard shops!</p>
            </div>
          ) : (
            filteredShops.map((shop) => {
              // Decide frame styles
              let frameBorder = "border-[#333] bg-[#0a0a0a] text-slate-300";
              let frameHeader = "bg-[#111] text-white";
              let levelBadge = "Silver Level";

              if (shop.frame === 'diamond') {
                frameBorder = "border-[#b9f2ff] ring-4 ring-[#b9f2ff]/20 bg-[#111] text-white shadow-[0_0_25px_rgba(185,242,255,0.15)]";
                frameHeader = "bg-gradient-to-r from-[#b9f2ff]/30 to-[#b9f2ff]/10 text-white font-bold";
                levelBadge = "💎 Diamond Level";
              } else if (shop.frame === 'gold') {
                frameBorder = "border-[#FFD700] ring-2 ring-[#FFD700]/20 bg-[#111] text-white shadow-[0_0_15px_rgba(255,215,0,0.1)]";
                frameHeader = "bg-gradient-to-r from-[#FFD700]/30 to-[#FFD700]/10 text-white font-semibold";
                levelBadge = "⭐ Gold Level";
              }

              const isDoorOpening = activeShopDoorOpen === shop.id;

              return (
                <div 
                  key={shop.id}
                  className="relative flex flex-col items-center justify-end w-[220px] h-32 transition-transform hover:scale-[1.03]"
                  style={{ left: `${shop.streetX * 10}px` }}
                >
                  
                  {/* Shop Flag / Sign Board */}
                  <div className={`absolute -top-12 z-10 px-2 py-1.5 rounded-lg border shadow-md text-center max-w-[170px] ${frameBorder} flex flex-col items-center`}>
                    <span className="text-[9px] font-bold tracking-wider leading-none text-[#FF6321] uppercase">
                      {serviceTypes.find(st => st.id === shop.serviceTypeId)?.name}
                    </span>
                    <span className="text-xs font-black truncate max-w-[150px] mt-0.5 text-white">
                      {shop.businessName}
                    </span>
                    <div className="flex items-center gap-1 mt-0.5">
                      <span className="text-[8px] bg-[#1a1a1a] px-1 py-0.5 text-white border border-[#333] font-bold rounded">
                        ★ {shop.ratingAvg.toFixed(1)}
                      </span>
                      {shop.branches && shop.branches.length > 1 && (
                        <span className="text-[7px] bg-blue-950 text-blue-300 px-1 py-0.5 border border-blue-900 rounded font-bold">
                          {shop.branches.length} Branches
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Physical shop building layout with decorative pillars */}
                  <div className={`w-full h-24 border-t-8 border-x-4 rounded-t-xl relative flex items-end justify-center shadow-lg ${frameBorder}`}>
                    
                    {/* Left Decorative Pillar */}
                    <div className="absolute left-0 bottom-0 top-0 w-3 bg-[#1a1a1a] border-r border-[#333] flex flex-col justify-around py-2">
                      <div className="h-1 bg-[#FF6321]" />
                      <div className="h-1 bg-[#FF6321]" />
                    </div>

                    {/* Right Decorative Pillar */}
                    <div className="absolute right-0 bottom-0 top-0 w-3 bg-[#1a1a1a] border-l border-[#333] flex flex-col justify-around py-2">
                      <div className="h-1 bg-[#FF6321]" />
                      <div className="h-1 bg-[#FF6321]" />
                    </div>

                    {/* Shop Roof/Canopy Accent */}
                    <div className="absolute -top-2 left-3 right-3 h-2 bg-gradient-to-r from-[#FF6321] via-[#F27D26] to-[#FF6321] rounded shadow-[0_0_10px_rgba(255,99,33,0.3)]" />

                    {/* Interactive Shop Door */}
                    <div className="relative w-14 h-16 bg-[#0a0a0a] border-t-2 border-x border-[#222] rounded-t-md overflow-hidden shadow-inner flex flex-col items-center justify-center">
                      
                      {/* Open state door panel */}
                      <motion.div 
                        animate={{ 
                          rotateY: isDoorOpening ? 95 : 0, 
                          originX: 0 
                        }}
                        transition={{ duration: 1 }}
                        className="absolute inset-0 bg-[#1a1a1a] border-l border-[#333] flex flex-col items-center justify-center cursor-pointer z-10 hover:bg-[#222]"
                        onClick={() => handleDoorPull(shop)}
                      >
                        {/* Door handle / "PULL" button */}
                        <div className="w-6 h-6 bg-gradient-to-tr from-[#FF6321] to-[#F27D26] rounded-full border border-[#ff7a3d] flex items-center justify-center text-[7px] text-white font-black shadow-md animate-pulse">
                          PULL
                        </div>
                        <span className="text-[6px] text-[#FF6321] font-mono tracking-widest uppercase mt-1">OPEN</span>
                      </motion.div>

                      {/* Inside Door Glow View (Opens to another page) */}
                      <div className="w-full h-full bg-gradient-to-t from-[#FF6321]/80 to-[#F27D26]/60 flex flex-col items-center justify-center p-1 text-center">
                        <DoorOpen className="w-6 h-6 text-white animate-bounce" />
                        <span className="text-[6px] text-white font-bold leading-none">ENTER</span>
                      </div>
                    </div>

                    {/* Shop Windows with interior lights */}
                    <div className="absolute left-5 bottom-4 w-6 h-8 bg-yellow-400/15 rounded border border-[#FF6321]/30 shadow-[0_0_10px_rgba(255,215,0,0.1)] flex items-center justify-center">
                      <div className="w-full h-[1px] bg-[#FF6321]/20" />
                    </div>
                    <div className="absolute right-5 bottom-4 w-6 h-8 bg-yellow-400/15 rounded border border-[#FF6321]/30 shadow-[0_0_10px_rgba(255,215,0,0.1)] flex items-center justify-center">
                      <div className="w-full h-[1px] bg-[#FF6321]/20" />
                    </div>
                    
                    {/* Level Level badge on shop window */}
                    <span className="absolute bottom-1 right-1 text-[6px] bg-[#1a1a1a] text-[#888] px-1 py-0.2 rounded font-semibold font-mono border border-[#222]">
                      {shop.frame.toUpperCase()}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* GIGGL BUS PICKUP & TRAVEL ANIMATION SEQUENCE */}
      <AnimatePresence>
        {isBusAnimating && (
          <motion.div 
            initial={{ x: "-100%" }}
            animate={{ x: "100%" }}
            exit={{ x: "200%" }}
            transition={{ duration: 3, ease: "easeInOut" }}
            className="absolute inset-0 bg-black/60 backdrop-blur-[4px] z-50 flex items-center justify-center pointer-events-none"
          >
            {/* The Giggl Bus vehicle graphics */}
            <div className="flex flex-col items-center relative transform -translate-y-8">
              <div className="flex items-center gap-1 mb-2 bg-[#111] p-2 rounded-full border border-[#FF6321] shadow-[0_0_15px_rgba(255,99,33,0.3)] animate-bounce">
                <Bus className="w-10 h-10 text-[#FF6321]" />
                <div className="text-left font-sans">
                  <p className="text-[9px] font-black tracking-widest text-white uppercase leading-none">GIGGL EXPRESS</p>
                  <p className="text-[12px] font-bold text-[#FF6321] leading-none mt-1">Driving to {currentDistrict.name}...</p>
                </div>
              </div>

              {/* The Dark Bus model in CSS */}
              <div className="w-96 h-36 bg-[#111] border-2 border-[#222] rounded-3xl relative p-4 flex flex-col justify-between shadow-2xl">
                {/* Double Decker upper windows */}
                <div className="flex justify-around gap-2 h-8">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <div key={`win-u-${idx}`} className="w-12 bg-[#1a1a1a] border border-[#333] rounded-lg flex items-center justify-center overflow-hidden shadow-inner">
                      <div className="w-2 h-4 bg-white/10 transform rotate-12" />
                    </div>
                  ))}
                </div>

                {/* Destination sign board */}
                <div className="bg-black text-[#FF6321] font-mono text-[9px] font-bold px-3 py-1 rounded border border-[#FF6321] text-center w-44 mx-auto uppercase tracking-widest shadow-[0_0_10px_rgba(255,99,33,0.3)]">
                  🚍 NEXT STOP: {currentDistrict.name}
                </div>

                {/* Lower deck windows */}
                <div className="flex justify-around gap-2 h-8">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <div key={`win-l-${idx}`} className="w-12 bg-[#1a1a1a] border border-[#333] rounded-lg flex items-center justify-center overflow-hidden shadow-inner">
                      <div className="w-2 h-4 bg-white/10 transform rotate-12" />
                    </div>
                  ))}
                </div>

                {/* Headlights */}
                <div className="absolute right-0 bottom-8 w-4 h-4 bg-yellow-100 rounded-l border-y-2 border-l-2 border-[#222] shadow-[0_0_15px_rgba(253,224,71,1)]" />
                <div className="absolute left-0 bottom-8 w-4 h-4 bg-red-500 rounded-r border-y-2 border-r-2 border-[#222]" />

                {/* Wheels */}
                <div className="absolute -bottom-6 left-12 w-12 h-12 bg-[#1a1a1a] border-2 border-[#333] rounded-full flex items-center justify-center animate-spin">
                  <div className="w-4 h-4 bg-zinc-800 rounded-full" />
                </div>
                <div className="absolute -bottom-6 right-12 w-12 h-12 bg-[#1a1a1a] border-2 border-[#333] rounded-full flex items-center justify-center animate-spin">
                  <div className="w-4 h-4 bg-zinc-800 rounded-full" />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Traditional Street Lamps with interactive glowing halos */}
      <div className="absolute bottom-32 left-1/4 pointer-events-none select-none z-10 flex flex-col items-center">
        <div className="w-6 h-6 bg-amber-400 rounded-full border border-orange-500 shadow-[0_0_25px_rgba(255,165,0,0.8)]" />
        <div className="w-1 h-20 bg-[#222]" />
      </div>
      <div className="absolute bottom-32 right-1/4 pointer-events-none select-none z-10 flex flex-col items-center">
        <div className="w-6 h-6 bg-amber-400 rounded-full border border-orange-500 shadow-[0_0_25px_rgba(255,165,0,0.8)]" />
        <div className="w-1 h-20 bg-[#222]" />
      </div>

    </div>
  );
}
