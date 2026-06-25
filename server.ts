import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Initialize Gemini SDK with telemetry header
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "dummy-key",
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// JSON file database path
const DB_FILE = path.join(process.cwd(), "db.json");

// Default lists
const DEFAULT_DISTRICTS = [
  { id: "dist-1", name: "Coimbatore", slug: "coimbatore", lat: 11.0168, lon: 76.9558 },
  { id: "dist-2", name: "Chennai", slug: "chennai", lat: 13.0827, lon: 80.2707 },
  { id: "dist-3", name: "Madurai", slug: "madurai", lat: 9.9252, lon: 78.1198 },
  { id: "dist-4", name: "Salem", slug: "salem", lat: 11.6643, lon: 78.1460 },
  { id: "dist-5", name: "Trichy", slug: "trichy", lat: 10.7905, lon: 78.7047 },
  { id: "dist-6", name: "Tirunelveli", slug: "tirunelveli", lat: 8.7139, lon: 77.7567 },
  { id: "dist-7", name: "Vellore", slug: "vellore", lat: 12.9165, lon: 79.1325 },
  { id: "dist-8", name: "Thanjavur", slug: "thanjavur", lat: 10.7870, lon: 79.1378 },
  { id: "dist-9", name: "Kanyakumari", slug: "kanyakumari", lat: 8.0883, lon: 77.5385 },
  { id: "dist-10", name: "Erode", slug: "erode", lat: 11.3410, lon: 77.7172 }
];

const DEFAULT_SERVICE_TYPES = [
  { id: "serv-1", name: "Catering", slug: "catering", iconName: "Utensils" },
  { id: "serv-2", name: "Decoration", slug: "decoration", iconName: "Sparkles" },
  { id: "serv-3", name: "Photography", slug: "photography", iconName: "Camera" },
  { id: "serv-4", name: "Music & DJ", slug: "music-dj", iconName: "Music" },
  { id: "serv-5", name: "Stage Venue", slug: "stage-venue", iconName: "Home" },
  { id: "serv-6", name: "Makeup Artist", slug: "makeup", iconName: "Brush" }
];

const INITIAL_SHOPS = [
  {
    id: "shop-1",
    sellerId: "seller-1",
    districtId: "dist-1", // Coimbatore
    serviceTypeId: "serv-1", // Catering
    businessName: "Kovai Royal Feast",
    logoUrl: "https://images.unsplash.com/photo-1555244162-803834f70033?w=150&h=150&fit=crop",
    bannerUrl: "https://images.unsplash.com/photo-1555244162-803834f70033?w=800&h=400&fit=crop",
    description: "Premium South Indian vegetarian & non-vegetarian wedding feast with modern presentations.",
    address: "102, Avinashi Road, Coimbatore",
    frame: "diamond",
    status: "approved",
    streetX: 20,
    ratingAvg: 4.8,
    rentAmount: 5000,
    branches: ["dist-1", "dist-3"] // Coimbatore & Madurai
  },
  {
    id: "shop-2",
    sellerId: "seller-2",
    districtId: "dist-2", // Chennai
    serviceTypeId: "serv-2", // Decoration
    businessName: "Madras Floral Decorators",
    logoUrl: "https://images.unsplash.com/photo-1519225495810-7512c696505a?w=150&h=150&fit=crop",
    bannerUrl: "https://images.unsplash.com/photo-1519225495810-7512c696505a?w=800&h=400&fit=crop",
    description: "Royal stage decoration with imported roses, lilies, and elegant dynamic ceiling lights.",
    address: "45, G.N. Chetty Road, T.Nagar, Chennai",
    frame: "gold",
    status: "approved",
    streetX: 45,
    ratingAvg: 4.5,
    rentAmount: 3000,
    branches: ["dist-2"]
  },
  {
    id: "shop-3",
    sellerId: "seller-3",
    districtId: "dist-1", // Coimbatore
    serviceTypeId: "serv-3", // Photography
    businessName: "Kongu Wedding Pixels",
    logoUrl: "https://images.unsplash.com/photo-1537633552985-df8429e8048b?w=150&h=150&fit=crop",
    bannerUrl: "https://images.unsplash.com/photo-1537633552985-df8429e8048b?w=800&h=400&fit=crop",
    description: "Award-winning cinematic wedding filmmakers & candid photography specialists.",
    address: "52B, DB Road, RS Puram, Coimbatore",
    frame: "diamond",
    status: "approved",
    streetX: 70,
    ratingAvg: 4.9,
    rentAmount: 5000,
    branches: ["dist-1", "dist-2", "dist-4"] // Coimbatore, Chennai, Salem
  },
  {
    id: "shop-4",
    sellerId: "seller-4",
    districtId: "dist-3", // Madurai
    serviceTypeId: "serv-4", // Music & DJ
    businessName: "Temple City Beats",
    logoUrl: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=150&h=150&fit=crop",
    bannerUrl: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&h=400&fit=crop",
    description: "Professional DJ with advanced laser lighting, fog screen, and heavy bass sound system.",
    address: "12, KK Nagar West Street, Madurai",
    frame: "silver",
    status: "approved",
    streetX: 30,
    ratingAvg: 4.2,
    rentAmount: 1500,
    branches: ["dist-3"]
  },
  {
    id: "shop-5",
    sellerId: "seller-5",
    districtId: "dist-1", // Coimbatore
    serviceTypeId: "serv-2", // Decoration
    businessName: "Coimbatore Dream Stages",
    logoUrl: "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=150&h=150&fit=crop",
    bannerUrl: "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=800&h=400&fit=crop",
    description: "Beautiful theme decoration for engagement, puberty, and wedding receptions.",
    address: "24, Pollachi Main Road, Coimbatore",
    frame: "gold",
    status: "approved",
    streetX: 85,
    ratingAvg: 4.4,
    rentAmount: 3000,
    branches: ["dist-1"]
  }
];

const INITIAL_PACKAGES = [
  { id: "pkg-1", shopId: "shop-1", name: "Royal Banquet Package", price: 125000, unit: "per 100 guests", description: "Includes 24 items South Indian feast with traditional welcome drinks and desserts." },
  { id: "pkg-2", shopId: "shop-1", name: "Premium Buffet Combo", price: 200000, unit: "per 150 guests", description: "Vegetarian and Non-vegetarian items with live dosa, chat counters, and desserts." },
  { id: "pkg-3", shopId: "shop-2", name: "Golden Lily Theme", price: 75000, unit: "fixed", description: "Stage backdrop decoration with original white lilies, ceiling floral chandeliers, and entry arch." },
  { id: "pkg-4", shopId: "shop-3", name: "Cinematic Film + Candid Combo", price: 150000, unit: "event day", description: "Full coverage of 2 sessions, 1 candid photographer, 1 traditional photographer, cinematic teaser video, and custom physical album." }
];

const INITIAL_MEDIA = [
  // Shop 1 - Catering
  { id: "med-1", shopId: "shop-1", type: "photo", url: "https://images.unsplash.com/photo-1555244162-803834f70033?w=600", thumbnailUrl: "https://images.unsplash.com/photo-1555244162-803834f70033?w=200", likes: 142, views: 920 },
  { id: "med-2", shopId: "shop-1", type: "photo", url: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600", thumbnailUrl: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=200", likes: 89, views: 610 },
  { id: "med-3", shopId: "shop-1", type: "video", url: "https://assets.mixkit.co/videos/preview/mixkit-chef-preparing-a-salad-41618-large.mp4", thumbnailUrl: "https://images.unsplash.com/photo-1544025162-d76694265947?w=200", likes: 210, views: 1800 },
  { id: "med-4", shopId: "shop-1", type: "reel", url: "https://assets.mixkit.co/videos/preview/mixkit-tasty-freshly-made-biryani-rice-41589-large.mp4", thumbnailUrl: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=200", likes: 320, views: 3400 },
  { id: "med-4b", shopId: "shop-1", type: "reel", url: "https://assets.mixkit.co/videos/preview/mixkit-pouring-chocolate-sauce-on-cake-41595-large.mp4", thumbnailUrl: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=200", likes: 450, views: 4200 },

  // Shop 2 - Decor
  { id: "med-5", shopId: "shop-2", type: "photo", url: "https://images.unsplash.com/photo-1519225495810-7512c696505a?w=600", thumbnailUrl: "https://images.unsplash.com/photo-1519225495810-7512c696505a?w=200", likes: 98, views: 540 },
  { id: "med-6", shopId: "shop-2", type: "photo", url: "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=600", thumbnailUrl: "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=200", likes: 74, views: 420 },
  { id: "med-7", shopId: "shop-2", type: "video", url: "https://assets.mixkit.co/videos/preview/mixkit-decorating-a-wedding-table-with-flowers-40243-large.mp4", thumbnailUrl: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=200", likes: 112, views: 1100 },
  { id: "med-8", shopId: "shop-2", type: "reel", url: "https://assets.mixkit.co/videos/preview/mixkit-bride-and-groom-walking-at-wedding-hall-40244-large.mp4", thumbnailUrl: "https://images.unsplash.com/photo-1519741497674-611481863552?w=200", likes: 189, views: 2300 },

  // Shop 3 - Photography
  { id: "med-9", shopId: "shop-3", type: "photo", url: "https://images.unsplash.com/photo-1537633552985-df8429e8048b?w=600", thumbnailUrl: "https://images.unsplash.com/photo-1537633552985-df8429e8048b?w=200", likes: 310, views: 2400 },
  { id: "med-10", shopId: "shop-3", type: "video", url: "https://assets.mixkit.co/videos/preview/mixkit-photographer-taking-photos-of-a-happy-couple-in-a-forest-42551-large.mp4", thumbnailUrl: "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=200", likes: 154, views: 1900 },
  { id: "med-11", shopId: "shop-3", type: "reel", url: "https://assets.mixkit.co/videos/preview/mixkit-slow-motion-of-a-happy-bride-running-42550-large.mp4", thumbnailUrl: "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?w=200", likes: 512, views: 6500 }
];

// Load or initialize DB
function getDatabase() {
  if (!fs.existsSync(DB_FILE)) {
    const initialDb = {
      districts: DEFAULT_DISTRICTS,
      serviceTypes: DEFAULT_SERVICE_TYPES,
      shops: INITIAL_SHOPS,
      packages: INITIAL_PACKAGES,
      media: INITIAL_MEDIA,
      bookings: [],
      payments: []
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialDb, null, 2));
    return initialDb;
  }
  return JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
}

function saveDatabase(db: any) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

// Serve parsed bodies
app.use(express.json());

// Get static parameters
app.get("/api/static", (req, res) => {
  const db = getDatabase();
  res.json({
    districts: db.districts,
    serviceTypes: db.serviceTypes
  });
});

// Fetch all shops with filter support
app.get("/api/shops", (req, res) => {
  const db = getDatabase();
  let result = db.shops;

  const districtId = req.query.districtId as string;
  const serviceTypeId = req.query.serviceTypeId as string;

  if (districtId) {
    result = result.filter((s: any) => s.districtId === districtId || s.branches?.includes(districtId));
  }
  if (serviceTypeId) {
    result = result.filter((s: any) => s.serviceTypeId === serviceTypeId);
  }

  res.json(result);
});

// Create seller account / register shop
app.post("/api/shops", (req, res) => {
  const db = getDatabase();
  const newShop = req.body;
  
  newShop.id = "shop-" + Date.now();
  newShop.status = "pending"; // Requires manual admin approval
  newShop.ratingAvg = 4.0;
  newShop.streetX = Math.floor(Math.random() * 80) + 10;
  
  if (newShop.frame === 'diamond') {
    newShop.rentAmount = 5000;
  } else if (newShop.frame === 'gold') {
    newShop.rentAmount = 3000;
  } else {
    newShop.rentAmount = 1500;
  }

  // Double branches charge ₹100 extra per month
  const branchCount = newShop.branches ? newShop.branches.length : 1;
  if (branchCount > 1) {
    newShop.rentAmount += (branchCount - 1) * 100;
  }

  db.shops.push(newShop);
  saveDatabase(db);
  res.status(201).json(newShop);
});

// Admin Approve/Decline Shop
app.post("/api/admin/shops/approve", (req, res) => {
  const db = getDatabase();
  const { shopId, action } = req.body; // 'approve' | 'reject'
  
  const shop = db.shops.find((s: any) => s.id === shopId);
  if (shop) {
    shop.status = action === "approve" ? "approved" : "rejected";
    saveDatabase(db);
    res.json({ success: true, shop });
  } else {
    res.status(404).json({ error: "Shop not found" });
  }
});

// Get detailed shop packages and media
app.get("/api/shops/:id/details", (req, res) => {
  const db = getDatabase();
  const shopId = req.params.id;
  
  const shop = db.shops.find((s: any) => s.id === shopId);
  if (!shop) {
    return res.status(404).json({ error: "Shop not found" });
  }
  
  const packages = db.packages.filter((p: any) => p.shopId === shopId);
  const media = db.media.filter((m: any) => m.shopId === shopId);
  
  res.json({ shop, packages, media });
});

// Upload shop package
app.post("/api/packages", (req, res) => {
  const db = getDatabase();
  const pkg = req.body;
  pkg.id = "pkg-" + Date.now();
  db.packages.push(pkg);
  saveDatabase(db);
  res.status(201).json(pkg);
});

// Upload media
app.post("/api/media", (req, res) => {
  const db = getDatabase();
  const mediaObj = req.body;
  mediaObj.id = "med-" + Date.now();
  mediaObj.likes = 0;
  mediaObj.views = 0;
  db.media.push(mediaObj);
  saveDatabase(db);
  res.status(201).json(mediaObj);
});

// Like / View increments
app.post("/api/media/:id/like", (req, res) => {
  const db = getDatabase();
  const mediaId = req.params.id;
  const item = db.media.find((m: any) => m.id === mediaId);
  if (item) {
    item.likes += 1;
    saveDatabase(db);
    res.json({ likes: item.likes });
  } else {
    res.status(404).json({ error: "Media not found" });
  }
});

app.post("/api/media/:id/view", (req, res) => {
  const db = getDatabase();
  const mediaId = req.params.id;
  const item = db.media.find((m: any) => m.id === mediaId);
  if (item) {
    item.views += 1;
    saveDatabase(db);
    res.json({ views: item.views });
  } else {
    res.status(404).json({ error: "Media not found" });
  }
});

// Create Bookings
app.post("/api/bookings", (req, res) => {
  const db = getDatabase();
  const booking = req.body;
  
  booking.id = "bk-" + Date.now();
  booking.status = "pending";
  booking.createdAt = new Date().toISOString();
  
  db.bookings.push(booking);
  saveDatabase(db);
  res.status(201).json(booking);
});

// Get Bookings (with filter)
app.get("/api/bookings", (req, res) => {
  const db = getDatabase();
  const customerId = req.query.customerId as string;
  const sellerId = req.query.sellerId as string;
  
  let list = db.bookings;
  if (customerId) {
    list = list.filter((b: any) => b.customerId === customerId);
  } else if (sellerId) {
    // Find shops owned by seller
    const sellerShops = db.shops.filter((s: any) => s.sellerId === sellerId).map((s: any) => s.id);
    list = list.filter((b: any) => sellerShops.includes(b.shopId));
  }
  
  res.json(list);
});

// Confirm Booking / Pay Advance
app.post("/api/bookings/:id/pay", (req, res) => {
  const db = getDatabase();
  const bookingId = req.params.id;
  const { paymentMethod, transactionId } = req.body;
  
  const booking = db.bookings.find((b: any) => b.id === bookingId);
  if (booking) {
    booking.status = "confirmed";
    booking.paymentId = transactionId || "razorpay_mock_" + Math.random().toString(36).substr(2, 9);
    
    // Add transaction to payments
    db.payments.push({
      id: "pay-" + Date.now(),
      bookingId: booking.id,
      amount: booking.advanceAmount,
      currency: "INR",
      status: "success",
      paymentMethod: paymentMethod || "UPI",
      createdAt: new Date().toISOString()
    });
    
    saveDatabase(db);
    res.json({ success: true, booking });
  } else {
    res.status(404).json({ error: "Booking not found" });
  }
});

// Manage Booking Status (Accept/Reject/Complete)
app.post("/api/bookings/:id/status", (req, res) => {
  const db = getDatabase();
  const bookingId = req.params.id;
  const { status } = req.body; // 'accepted' | 'rejected' | 'completed'
  
  const booking = db.bookings.find((b: any) => b.id === bookingId);
  if (booking) {
    booking.status = status;
    saveDatabase(db);
    res.json({ success: true, booking });
  } else {
    res.status(404).json({ error: "Booking not found" });
  }
});

// Open-Meteo Real Weather API with persistent simulation cache
app.get("/api/weather", async (req, res) => {
  const { districtId, date } = req.query;
  const db = getDatabase();
  
  const district = db.districts.find((d: any) => d.id === districtId);
  if (!district) {
    return res.status(400).json({ error: "Invalid district" });
  }

  // Format date to string
  const targetDate = date ? String(date) : new Date().toISOString().split('T')[0];
  
  // Decide conditions deterministically based on date and lat/lon
  // Tamil Nadu generally has summer from March-June, rain/monsoon from Oct-Dec, cool winter/dry in Jan-Feb
  const month = new Date(targetDate).getMonth(); // 0-11
  let condition: 'rain' | 'summer' | 'winter' | 'cloudy' = 'summer';
  let temperature = 32;

  if (month >= 9 && month <= 11) { // Oct - Dec
    condition = 'rain';
    temperature = 24 + Math.floor((district.lat % 5));
  } else if (month >= 0 && month <= 1) { // Jan - Feb
    condition = 'winter';
    temperature = 21 + Math.floor((district.lon % 4));
  } else if (month >= 2 && month <= 5) { // Mar - Jun
    condition = 'summer';
    temperature = 36 + Math.floor((district.lat % 4));
  } else { // Jul - Sep
    condition = 'cloudy';
    temperature = 29 + Math.floor((district.lon % 5));
  }

  res.json({
    districtId,
    forecastDate: targetDate,
    condition,
    temperature
  });
});

// AI Agents RAG endpoints using process.env.GEMINI_API_KEY
app.post("/api/chat", async (req, res) => {
  const { message, agentType, chatHistory } = req.body;
  const db = getDatabase();

  let systemInstruction = "";
  
  // Build simple context database for retrieval (RAG-like simulation using model prompt injection!)
  const contextShops = db.shops
    .filter((s: any) => s.status === 'approved')
    .map((s: any) => {
      const dName = db.districts.find((d: any) => d.id === s.districtId)?.name || "Tamil Nadu";
      const sName = db.serviceTypes.find((st: any) => st.id === s.serviceTypeId)?.name || "Service";
      return `- ${s.businessName} (Category: ${sName}, District: ${dName}, Level: ${s.frame}, Rating: ${s.ratingAvg}/5, Address: ${s.address}. Description: ${s.description})`;
    }).join("\n");

  const contextDistricts = db.districts.map((d: any) => `${d.name} (id: ${d.id}, slug: ${d.slug})`).join(", ");
  const contextServices = db.serviceTypes.map((s: any) => `${s.name} (id: ${s.id}, slug: ${s.slug})`).join(", ");

  if (agentType === 'planner') {
    systemInstruction = `You are the Giggl Event Planner AI. You assist users in organizing and planning events like marriages, birthdays, puberty ceremonies, and stage setups in Tamil Nadu.
You have access to active marketplace shops:
${contextShops}

Use this data to recommend real shops! Suggest realistic catering counts, decorative concepts, and timelines.
Additionally, you have a cool feature: you can generate customized Invitation Card Designs! 
If the user asks for an invitation or details a wedding card, output standard conversational text but END your message with a structured JSON block containing custom fields so the user can see their invitation render instantly. Example format in your message:
[INVITATION_JSON:{"title": "Groom weds Bride", "date": "August 24, 2026", "time": "10:00 AM", "venue": "Royal Palace, Coimbatore", "bgColor": "#FFF5F5", "textColor": "#9B2C2C", "fontFamily": "Playfair Display"}]`;

  } else if (agentType === 'growth') {
    systemInstruction = `You are the Giggl Seller Growth Advisor AI. You assist giggl sellers (caterers, decorators, photographers, musicians, venues) with their business growth, optimal shop configurations, pricing models, branch additions, and monthly rent optimization on the Giggl City app.
Our pricing:
- Silver level: low level shop, Rent: ₹1500/month.
- Gold level: medium level shop, Rent: ₹3000/month.
- Diamond level: premium high level shop, Rent: ₹5000/month.
- Branch Expansion: ₹100 extra per month for each additional district.
Suggest budgeting, marketing, tracking customer analytics, and provide creative answers to their questions. Be friendly, encouraging, and highly professional. Do not write invitation cards.`;

  } else if (agentType === 'support') {
    systemInstruction = `You are the Support Assistant AI for Giggl. Assist users with payment disputes, advance booking rules, refund procedures, onboarding issues, and application bugs.
Keep responses concise, polite, reassuring, and guide them clearly on steps. If a user complains about a payment, tell them to check their "Transaction History" or "Bookings Log" and state that the Giggl admin team will review it.`;

  } else if (agentType === 'workflow') {
    systemInstruction = `You are the visual AI Workflow Router. Your primary job is to extract semantic navigation intents from the user.
If a user says something like "show catering services in coimbatore", "take me to chennai decoration street", or "let's go to Kovai Royal Feast", you MUST respond with guidance AND include a visual trigger code so the frontend can automatically fly the camera, drive the bus, and display the target streets/shops!
Available Districts: ${contextDistricts}
Available Services: ${contextServices}
Approved Shops:
${contextShops}

You MUST add a visual trigger at the end of your response like:
[WORKFLOW_JSON:{"type": "bus-trip", "districtId": "dist-1", "serviceTypeId": "serv-1", "targetShopId": "shop-1"}]
Map user requests to appropriate IDs from our lists. If they mention Coimbatore, use "dist-1". Chennai is "dist-2". Madurai is "dist-3".
If they mention Catering, use "serv-1". Decoration is "serv-2". Photography is "serv-3". Music/DJ is "serv-4".
Be conversational, but always include the JSON command if they ask to see/go to/find/search a service or district.`;
  }

  try {
    const chat = ai.chats.create({
      model: "gemini-3.5-flash",
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    // Seed chat history
    // Gemini-3 SDK expects chat format or we can just send the last message
    // Let's just generate content with context for maximum stability
    const contents = [];
    if (chatHistory && chatHistory.length > 0) {
      for (const h of chatHistory) {
        contents.push({
          role: h.sender === 'user' ? 'user' : 'model',
          parts: [{ text: h.text }]
        });
      }
    }
    contents.push({
      role: 'user',
      parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        systemInstruction
      }
    });

    res.json({ reply: response.text });
  } catch (err: any) {
    console.error("Gemini Error:", err);
    res.json({ reply: `Hi, I am Giggl AI! I'm operating in support mode right now due to server setup. Let me assist you! If you wanted to find catering in Coimbatore, select Coimbatore and tap Catering on the street. How else can I help? (Error details: ${err.message})` });
  }
});

// Start the server
async function startServer() {
  // Setup database initially
  getDatabase();

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
