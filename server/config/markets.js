const BET_RATES = {
  Single: 9.5,
  SingleDigit: 9.5,
  "Single Digit": 9.5,
  Jodi: 95,
  JodiDigit: 95,
  "Jodi Digit": 95,
  JodiDigits: 95,
  "Jodi Digits": 95,
  SinglePana: 140,
  "Single Pana": 140,
  DoublePana: 280,
  "Double Pana": 280,
  TriplePana: 700,
  "Triple Pana": 700,
  HalfSangamA: 1000,
  "Half Sangam A": 1000,
  HalfSangamB: 1000,
  "Half Sangam B": 1000,
  FullSangam: 10000,
  "Full Sangam": 10000
};

const SARA777_MARKETS = [
  { gameName: "SITA MORNING", openTime: "09:45 AM", closeTime: "10:45 AM", openPana: "230", closedDigit: "59", closePana: "379", status: "Running", declared: true, enabled: true },
  { gameName: "KARNATAKA DAY", openTime: "10:00 AM", closeTime: "11:00 AM", openPana: "680", closedDigit: "44", closePana: "130", status: "Running", declared: true, enabled: true },
  { gameName: "SRIDEVI MORNING", openTime: "10:00 AM", closeTime: "11:00 AM", openPana: "688", closedDigit: "20", closePana: "677", status: "Running", declared: true, enabled: true },
  { gameName: "TULSI MORNING", openTime: "10:20 AM", closeTime: "11:20 AM", openPana: "660", closedDigit: "20", closePana: "389", status: "Running", declared: true, enabled: true },
  { gameName: "MILAN MORNING", openTime: "10:30 AM", closeTime: "11:30 AM", openPana: "346", closedDigit: "38", closePana: "260", status: "Running", declared: true, enabled: true },
  { gameName: "ANDHRA MORNING", openTime: "10:40 AM", closeTime: "11:40 AM", openPana: "256", closedDigit: "37", closePana: "278", status: "Running", declared: true, enabled: true },
  { gameName: "TIME BAZAR MORNING", openTime: "11:10 AM", closeTime: "12:10 PM", openPana: "480", closedDigit: "28", closePana: "125", status: "Running", declared: true, enabled: true },
  { gameName: "MADHUR MORNING", openTime: "11:30 AM", closeTime: "12:30 PM", openPana: "349", closedDigit: "60", closePana: "479", status: "Running", declared: true, enabled: true },
  { gameName: "SRIDEVI", openTime: "11:35 AM", closeTime: "12:35 PM", openPana: "469", closedDigit: "93", closePana: "670", status: "Running", declared: true, enabled: true },
  { gameName: "KALYAN MORNING", openTime: "11:40 AM", closeTime: "12:40 PM", openPana: "129", closedDigit: "22", closePana: "480", status: "Running", declared: true, enabled: true },
  { gameName: "PADMAVATHI", openTime: "11:40 AM", closeTime: "12:40 PM", openPana: "579", closedDigit: "15", closePana: "366", status: "Running", declared: true, enabled: true },
  { gameName: "MADHURI", openTime: "11:45 AM", closeTime: "12:45 PM", openPana: "789", closedDigit: "45", closePana: "140", status: "Running", declared: true, enabled: true },
  { gameName: "WORLI MORNING", openTime: "12:05 PM", closeTime: "01:05 PM", openPana: "167", closedDigit: "47", closePana: "368", status: "Running", declared: true, enabled: true },
  { gameName: "MAHARANI", openTime: "12:15 PM", closeTime: "02:15 PM", openPana: "178", closedDigit: "63", closePana: "490", status: "Running", declared: true, enabled: true },
  { gameName: "TIME BAZAR", openTime: "01:00 PM", closeTime: "02:00 PM", openPana: "249", closedDigit: "53", closePana: "247", status: "Running", declared: true, enabled: true },
  { gameName: "JANTA MORNING", openTime: "01:00 PM", closeTime: "02:00 PM", openPana: "126", closedDigit: "92", closePana: "147", status: "Running", declared: true, enabled: true },
  { gameName: "MADHUR DAY", openTime: "01:30 PM", closeTime: "02:30 PM", openPana: "168", closedDigit: "52", closePana: "390", status: "Running", declared: true, enabled: true },
  { gameName: "WORLI MUMBAI DAY", openTime: "01:30 PM", closeTime: "02:30 PM", openPana: "379", closedDigit: "90", closePana: "578", status: "Running", declared: true, enabled: true },
  { gameName: "TARA MUMBAI DAY", openTime: "01:35 PM", closeTime: "03:00 PM", openPana: "389", closedDigit: "02", closePana: "480", status: "Running", declared: true, enabled: true },
  { gameName: "SITA DAY", openTime: "01:45 PM", closeTime: "02:45 PM", openPana: "349", closedDigit: "65", closePana: "780", status: "Running", declared: true, enabled: true },
  { gameName: "CENTRAL MUMBAI", openTime: "02:00 PM", closeTime: "03:00 PM", openPana: "235", closedDigit: "04", closePana: "149", status: "Running", declared: true, enabled: true },
  { gameName: "MILAN DAY", openTime: "03:00 PM", closeTime: "05:00 PM", openPana: "120", closedDigit: "38", closePana: "260", status: "Running", declared: true, enabled: true },
  { gameName: "CENTRAL BOMBAY", openTime: "03:00 PM", closeTime: "04:00 PM", openPana: "148", closedDigit: "30", closePana: "569", status: "Running", declared: true, enabled: true },
  { gameName: "RAJDHANI DAY", openTime: "03:15 PM", closeTime: "05:15 PM", openPana: "135", closedDigit: "99", closePana: "469", status: "Running", declared: true, enabled: true },
  { gameName: "SUPREME DAY", openTime: "03:35 PM", closeTime: "05:35 PM", openPana: "289", closedDigit: "92", closePana: "147", status: "Running", declared: true, enabled: true },
  { gameName: "KALYAN", openTime: "04:00 PM", closeTime: "06:00 PM", openPana: "170", closedDigit: "88", closePana: "134", status: "Running", declared: true, enabled: true },
  { gameName: "MAHARANI DAY", openTime: "05:15 PM", closeTime: "07:15 PM", openPana: "160", closedDigit: "78", closePana: "189", status: "Running", declared: true, enabled: true },
  { gameName: "MADHURI NIGHT", openTime: "06:45 PM", closeTime: "07:45 PM", openPana: "569", closedDigit: "03", closePana: "148", status: "Running", declared: true, enabled: true },
  { gameName: "SITA NIGHT", openTime: "06:45 PM", closeTime: "07:45 PM", openPana: "278", closedDigit: "75", closePana: "168", status: "Running", declared: true, enabled: true },
  { gameName: "SRIDEVI NIGHT", openTime: "07:15 PM", closeTime: "08:15 PM", openPana: "245", closedDigit: "10", closePana: "389", status: "Running", declared: true, enabled: true },
  { gameName: "PADMAVATHI NIGHT", openTime: "07:45 PM", closeTime: "08:45 PM", openPana: "248", closedDigit: "40", closePana: "280", status: "Running", declared: true, enabled: true },
  { gameName: "WORLI NIGHT", openTime: "08:05 PM", closeTime: "09:05 PM", openPana: "579", closedDigit: "10", closePana: "145", status: "Running", declared: true, enabled: true },
  { gameName: "MADHUR NIGHT", openTime: "08:30 PM", closeTime: "10:30 PM", openPana: "147", closedDigit: "20", closePana: "479", status: "Running", declared: true, enabled: true },
  { gameName: "TARA MUMBAI NIGHT", openTime: "08:30 PM", closeTime: "10:30 PM", openPana: "235", closedDigit: "09", closePana: "180", status: "Running", declared: true, enabled: true },
  { gameName: "SUPREME NIGHT", openTime: "08:45 PM", closeTime: "10:45 PM", openPana: "489", closedDigit: "12", closePana: "129", status: "Running", declared: true, enabled: true },
  { gameName: "WORLI MUMBAI", openTime: "09:00 PM", closeTime: "11:00 PM", openPana: "179", closedDigit: "71", closePana: "489", status: "Running", declared: true, enabled: true },
  { gameName: "MILAN NIGHT", openTime: "09:05 PM", closeTime: "11:05 PM", openPana: "167", closedDigit: "49", closePana: "450", status: "Running", declared: true, enabled: true },
  { gameName: "KALYAN NIGHT", openTime: "09:30 PM", closeTime: "11:30 PM", openPana: "127", closedDigit: "06", closePana: "367", status: "Running", declared: true, enabled: true },
  { gameName: "RAJDHANI NIGHT", openTime: "09:35 PM", closeTime: "11:45 PM", openPana: "128", closedDigit: "13", closePana: "689", status: "Running", declared: true, enabled: true },
  { gameName: "RATAN KHATRI", openTime: "09:40 PM", closeTime: "11:40 PM", openPana: "389", closedDigit: "09", closePana: "180", status: "Running", declared: true, enabled: true },
  { gameName: "MAIN BAZAR", openTime: "10:00 PM", closeTime: "11:59 PM", openPana: "579", closedDigit: "15", closePana: "348", status: "Running", declared: true, enabled: true }
];

function sumDigitsMod10(panaStr) {
  if (!panaStr || panaStr.length < 3 || panaStr.includes("*")) return null;
  const sum = String(panaStr).split("").reduce((acc, c) => acc + (parseInt(c, 10) || 0), 0);
  return (sum % 10).toString();
}

function parseTimeToMinutes(timeStr) {
  if (!timeStr) return null;
  const match = /(\d{1,2}):(\d{2})\s*(AM|PM)/i.exec(timeStr.trim());
  if (!match) return null;
  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const period = match[3].toUpperCase();
  if (period === "PM" && hours !== 12) hours += 12;
  if (period === "AM" && hours === 12) hours = 0;
  return hours * 60 + minutes;
}

function getMarketStatus(openTime, closeTime) {
  const istString = new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" });
  const now = new Date(istString);
  const openMins = parseTimeToMinutes(openTime);
  let closeMins = parseTimeToMinutes(closeTime);
  if (openMins === null || closeMins === null) return "Running";
  if (closeMins < openMins) closeMins += 24 * 60;
  const nowMins = now.getHours() * 60 + now.getMinutes();
  let relative = nowMins;
  if (relative < openMins && closeMins > 24 * 60) relative += 24 * 60;
  if (relative >= openMins && relative < closeMins) return "Running";
  return "Closed";
}

function checkBettingPermission(market, session, betType) {
  const istString = new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" });
  const now = new Date(istString);
  const nowMins = now.getHours() * 60 + now.getMinutes();

  const openMins = parseTimeToMinutes(market.openTime);
  let closeMins = parseTimeToMinutes(market.closeTime);
  if (openMins === null || closeMins === null) return { allowed: true };

  if (closeMins < openMins) closeMins += 24 * 60;
  let currentMins = nowMins;
  if (currentMins < openMins && closeMins > 24 * 60) currentMins += 24 * 60;

  const bSession = (session || "Open").toLowerCase();
  const bType = (betType || "").toLowerCase();

  const isFullSession = bType.includes("jodi") || bType.includes("sangam");

  if (isFullSession) {
    if (currentMins >= openMins) {
      return { allowed: false, message: `Bidding for ${market.gameName} (Jodi/Sangam) is CLOSED because Open time (${market.openTime}) has passed!` };
    }
  } else if (bSession === "open") {
    if (currentMins >= openMins) {
      return { allowed: false, message: `Bidding for ${market.gameName} (Open Session) is CLOSED because Open time (${market.openTime}) has passed!` };
    }
  } else if (bSession === "close") {
    if (currentMins >= closeMins) {
      return { allowed: false, message: `Bidding for ${market.gameName} is COMPLETELY CLOSED for today!` };
    }
  }

  return { allowed: true };
}

module.exports = {
  BET_RATES,
  SARA777_MARKETS,
  sumDigitsMod10,
  parseTimeToMinutes,
  getMarketStatus,
  checkBettingPermission
};
