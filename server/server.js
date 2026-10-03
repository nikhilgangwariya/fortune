require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const mongoose = require("mongoose");

const authRoutes = require("./routes/authRoutes");
const gameRoutes = require("./routes/gameRoutes");
const walletRoutes = require("./routes/walletRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const adminRoutes = require("./routes/adminRoutes");

const Setting = require("./models/Setting");
const Market = require("./models/Market");
const User = require("./models/User");
const { SARA777_MARKETS, getMarketStatus } = require("./config/markets");
const { syncLiveResults } = require("./services/scraperService");

const app = express();
const PORT = process.env.PORT || 8000;

app.use(cors());
app.use(express.json());

// Serve Static Frontend Assets & Uploads
const fs = require("fs");
const possibleDistPaths = [
  path.join(__dirname, "../client/dist"),
  path.join(__dirname, "dist"),
  path.join(process.cwd(), "client/dist"),
  path.join(process.cwd(), "dist")
];

const distFolder = possibleDistPaths.find(p => fs.existsSync(path.join(p, "index.html"))) || path.join(__dirname, "../client/dist");
console.log(`📦 Serving Frontend Static files from: ${distFolder}`);

app.use(express.static(distFolder));
app.use("/public", express.static(path.join(__dirname, "public")));

// Mount API Routes
app.use("/api/auth", authRoutes);
app.use("/api/games", gameRoutes);
app.use("/api/wallet", walletRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/admin", adminRoutes);

// Health Check API
app.get("/api/health", (req, res) => {
  res.json({
    status: "online",
    timestamp: new Date(),
    service: "FORTUNE Premier MERN Platform"
  });
});

// Single Page Application Fallback for React Router
app.get("*", (req, res) => {
  for (const p of possibleDistPaths) {
    const indexPath = path.join(p, "index.html");
    if (fs.existsSync(indexPath)) {
      return res.sendFile(indexPath);
    }
  }
  return res.json({
    message: "FORTUNE MERN Backend Running. Please build or start the React client in client/ directory.",
    apiEndpoints: [
      "/api/auth/login",
      "/api/games/all",
      "/api/wallet/balance",
      "/api/admin/dashboard/stats"
    ]
  });
});

// Connect to MongoDB Atlas & Initialize
const MONGODB_URI = process.env.MONGODB_URI || "mongodb+srv://nikhilgangwariya1:fortune123@cluster0.b4ioqsf.mongodb.net/fortune?retryWrites=true&w=majority&appName=Cluster0";

mongoose
  .connect(MONGODB_URI)
  .then(async () => {
    console.log("✅ [FORTUNE MERN] MongoDB Atlas Connected Successfully!");
    await initializeDatabase();
    startBackgroundScraper();
  })
  .catch((err) => {
    console.error("❌ MongoDB Atlas Connection Error:", err.message);
  });

async function initializeDatabase() {
  try {
    // 1. Settings
    let settings = await Setting.findOne({ key: "main" });
    if (!settings) {
      settings = await Setting.create({ key: "main" });
      console.log("⚡ [SEED] Default Settings created in MongoDB Atlas");
    }

    // 2. Master Admin Account
    let admin = await User.findOne({ mobile: "9672204837", role: "admin" });
    if (!admin) {
      admin = await User.create({
        name: "Master Admin",
        mobile: "9672204837",
        password: "rana0123",
        role: "admin",
        balance: 0,
        status: "active"
      });
      console.log("⚡ [SEED] Master Admin Account initialized: 9672204837");
    }

    // 3. Markets Seeding
    const marketCount = await Market.countDocuments();
    if (marketCount === 0) {
      for (const m of SARA777_MARKETS) {
        await Market.create({
          gameName: m.gameName,
          openTime: m.openTime,
          closeTime: m.closeTime,
          openPana: m.openPana,
          closedDigit: m.closedDigit,
          closePana: m.closePana,
          status: getMarketStatus(m.openTime, m.closeTime),
          declared: m.declared,
          enabled: true
        });
      }
      console.log(`⚡ [SEED] Successfully seeded ${SARA777_MARKETS.length} Official Fortune Markets!`);
    }
  } catch (err) {
    console.error("DB Initialization Error:", err.message);
  }
}

// Automatic DPBoss Scraper Interval (Every 30 seconds)
function startBackgroundScraper() {
  console.log("🔄 Starting DPBoss Automated Live Result Engine (30s interval)...");
  // Immediate initial run
  setTimeout(() => {
    syncLiveResults().catch((e) => console.warn("Initial scraper sync notice:", e.message));
  }, 2000);

  // Periodic interval
  setInterval(() => {
    syncLiveResults().catch((e) => console.warn("Scraper interval notice:", e.message));
  }, 30000);
}

app.listen(PORT, () => {
  console.log(`\n🚀 [FORTUNE MERN SERVER] Running on port ${PORT}`);
  console.log(`📡 URL: http://localhost:${PORT}`);
  console.log(`🛡️ Admin API: http://localhost:${PORT}/api/admin\n`);
});
