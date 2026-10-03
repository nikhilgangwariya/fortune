const Market = require("../models/Market");
const { settleBetsForMarket } = require("./settlementService");
const { SARA777_MARKETS, getMarketStatus, sumDigitsMod10 } = require("../config/markets");

const TARGET_URLS = [
  "https://sara777mtkh.shop/",
  "https://dpbossss.net/"
];

let lastSyncTime = null;
let isSyncing = false;

async function syncLiveResults() {
  if (isSyncing) return { success: false, message: "Sync already in progress" };
  isSyncing = true;

  try {
    const scrapedMap = new Map();

    for (const url of TARGET_URLS) {
      try {
        const response = await fetch(url, {
          headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"
          },
          signal: AbortSignal.timeout(10000)
        });

        if (!response.ok) continue;
        const html = await response.text();

        // Extract pattern: e.g. MARKET NAME ... 123 - 45 - 678
        // Or in card: <h3>MARKET NAME</h3> ... <span>10:40 AM</span> ... <span>123-45-678</span>
        for (const meta of SARA777_MARKETS) {
          const name = meta.gameName.toUpperCase().trim();
          if (scrapedMap.has(name)) continue;

          const idx = html.toUpperCase().indexOf(name);
          if (idx !== -1) {
            // Search next 500 characters for Pana-Jodi-Pana pattern
            const slice = html.substring(idx, Math.min(html.length, idx + 500));
            const match = /(\d{3}|\*{3})\s*-\s*(\d{2}|\d\*|\*\*)\s*-\s*(\d{3}|\*{3})/.exec(slice);
            if (match) {
              const openPana = match[1];
              const closedDigit = match[2];
              const closePana = match[3];
              const declared = (!openPana.includes("*") && !closedDigit.includes("*") && !closePana.includes("*"));

              scrapedMap.set(name, {
                gameName: meta.gameName,
                openPana,
                closedDigit,
                closePana,
                declared,
                openTime: meta.openTime,
                closeTime: meta.closeTime
              });
            }
          }
        }

        if (scrapedMap.size >= 10) break;
      } catch (scrapeErr) {
        console.warn(`[SCRAPER NOTICE] ${url}: ${scrapeErr.message}`);
      }
    }

    // Now update database and trigger settlements
    let updatedCount = 0;
    for (const meta of SARA777_MARKETS) {
      const name = meta.gameName;
      const scraped = scrapedMap.get(name.toUpperCase().trim());

      let market = await Market.findOne({ gameName: new RegExp(`^${name}$`, "i") });
      if (!market) {
        market = new Market({
          gameName: name,
          openTime: meta.openTime,
          closeTime: meta.closeTime,
          openPana: meta.openPana,
          closedDigit: meta.closedDigit,
          closePana: meta.closePana,
          status: getMarketStatus(meta.openTime, meta.closeTime),
          declared: meta.declared,
          enabled: true
        });
        await market.save();
      }

      if (scraped) {
        let changed = false;
        if (scraped.openPana && scraped.openPana !== market.openPana) {
          market.openPana = scraped.openPana;
          changed = true;
        }
        if (scraped.closedDigit && scraped.closedDigit !== market.closedDigit) {
          market.closedDigit = scraped.closedDigit;
          changed = true;
        }
        if (scraped.closePana && scraped.closePana !== market.closePana) {
          market.closePana = scraped.closePana;
          changed = true;
        }
        if (scraped.declared !== undefined && scraped.declared !== market.declared) {
          market.declared = scraped.declared;
          changed = true;
        }

        market.status = getMarketStatus(market.openTime, market.closeTime);

        if (changed) {
          market.lastDeclaredAt = new Date();
          market.updatedAt = new Date();
          await market.save();
          updatedCount++;

          // Settle bets for this updated market
          await settleBetsForMarket(market);
        }
      }
    }

    lastSyncTime = new Date();
    return {
      success: true,
      scrapedCount: scrapedMap.size,
      updatedCount,
      lastSyncTime
    };
  } catch (err) {
    console.error("[SCRAPER ERROR]", err);
    return { success: false, error: err.message };
  } finally {
    isSyncing = false;
  }
}

function getLastSyncTime() {
  return lastSyncTime;
}

module.exports = {
  syncLiveResults,
  getLastSyncTime
};
