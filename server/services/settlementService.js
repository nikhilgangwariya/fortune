const Bet = require("../models/Bet");
const User = require("../models/User");
const Notification = require("../models/Notification");
const { BET_RATES, sumDigitsMod10 } = require("../config/markets");

async function settleBetsForMarket(market) {
  try {
    const cleanName = market.gameName;
    const mOpenPana = (market.openPana || "").trim();
    const mClosePana = (market.closePana || "").trim();
    const mClosedDigit = (market.closedDigit || "").trim();
    const isFinalDeclared = market.declared === true;

    const isOpenPanaDeclared = mOpenPana.length === 3 && !mOpenPana.includes("*");
    const isClosePanaDeclared = mClosePana.length === 3 && !mClosePana.includes("*");
    const isJodiDeclared = mClosedDigit.length === 2 && !mClosedDigit.includes("*");

    const openDigit = isJodiDeclared ? mClosedDigit[0] : (isOpenPanaDeclared ? sumDigitsMod10(mOpenPana) : (mClosedDigit.length >= 1 && mClosedDigit[0] !== "*" ? mClosedDigit[0] : null));
    const closeDigit = isJodiDeclared ? mClosedDigit[1] : (isClosePanaDeclared ? sumDigitsMod10(mClosePana) : (mClosedDigit.length === 2 && mClosedDigit[1] !== "*" ? mClosedDigit[1] : null));

    const pendingBets = await Bet.find({ gameName: cleanName, status: "Pending" });
    if (pendingBets.length === 0) return { settledCount: 0, wonCount: 0 };

    let settledCount = 0;
    let wonCount = 0;

    for (const bet of pendingBets) {
      let isWin = false;
      let isSettled = false;
      const betType = bet.betType || "Single";
      const bSession = (bet.session || "Open").toLowerCase();
      const betDigit = (bet.digit || "").trim();
      const rate = BET_RATES[betType] || BET_RATES[betType.replace(/\s+/g, "")] || 9.5;

      if (betType === "Single" || betType === "Single Digit" || betType === "SingleDigit") {
        if (bSession === "open") {
          if (openDigit !== null) {
            isSettled = true;
            isWin = (betDigit === openDigit.toString());
          }
        } else {
          if (closeDigit !== null) {
            isSettled = true;
            isWin = (betDigit === closeDigit.toString());
          } else if (isFinalDeclared) {
            isSettled = true;
            isWin = false;
          }
        }
      } else if (betType === "Jodi" || betType === "Jodi Digit" || betType === "Jodi Digits" || betType === "JodiDigit" || betType === "JodiDigits") {
        if (isJodiDeclared) {
          isSettled = true;
          isWin = (betDigit === mClosedDigit);
        } else if (isFinalDeclared) {
          isSettled = true;
          isWin = false;
        }
      } else if (betType.includes("Pana")) {
        if (bSession === "open") {
          if (isOpenPanaDeclared) {
            isSettled = true;
            isWin = (betDigit === mOpenPana);
          }
        } else {
          if (isClosePanaDeclared) {
            isSettled = true;
            isWin = (betDigit === mClosePana);
          } else if (isFinalDeclared) {
            isSettled = true;
            isWin = false;
          }
        }
      } else if (betType === "HalfSangamA" || betType === "Half Sangam A") {
        if (openDigit !== null && isClosePanaDeclared) {
          isSettled = true;
          const expected = `${openDigit}${mClosePana}`;
          isWin = (betDigit.replace(/\s+/g, "") === expected);
        } else if (isFinalDeclared) {
          isSettled = true;
          isWin = false;
        }
      } else if (betType === "HalfSangamB" || betType === "Half Sangam B") {
        if (isOpenPanaDeclared && closeDigit !== null) {
          isSettled = true;
          const expected = `${mOpenPana}${closeDigit}`;
          isWin = (betDigit.replace(/\s+/g, "") === expected);
        } else if (isFinalDeclared) {
          isSettled = true;
          isWin = false;
        }
      } else if (betType === "FullSangam" || betType === "Full Sangam") {
        if (isOpenPanaDeclared && isClosePanaDeclared) {
          isSettled = true;
          const expected = `${mOpenPana}-${mClosePana}`;
          const cleanBet = betDigit.replace(/\s+/g, "").replace("/", "-");
          isWin = (cleanBet === expected || cleanBet === `${mOpenPana}${mClosePana}`);
        } else if (isFinalDeclared) {
          isSettled = true;
          isWin = false;
        }
      }

      if (isSettled) {
        settledCount++;
        if (isWin) {
          wonCount++;
          const winAmount = Math.round(bet.amount * rate);
          bet.status = "Won";
          bet.winAmount = winAmount;
          await bet.save();

          const user = await User.findOne({ mobile: bet.mobile });
          if (user) {
            user.balance += winAmount;
            await user.save();
          }

          await Notification.create({
            id: "notif_win_" + Date.now() + "_" + Math.random().toString(36).substr(2, 4),
            mobile: bet.mobile,
            title: "🎉 Congratulations! You Won!",
            message: `You won ₹${winAmount} on ${market.gameName} (${betType}: ${bet.digit}). Winnings added to wallet!`,
            read: false
          });
        } else {
          bet.status = "Lost";
          bet.winAmount = 0;
          await bet.save();
        }
      }
    }

    return { settledCount, wonCount };
  } catch (err) {
    console.error("Error settling bets for market:", market.gameName, err.message);
    return { settledCount: 0, wonCount: 0, error: err.message };
  }
}

module.exports = {
  settleBetsForMarket
};
