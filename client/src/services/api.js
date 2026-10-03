const API_BASE = "/api";

function getToken() {
  return localStorage.getItem("sara_token") || "";
}

async function request(endpoint, options = {}) {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      // Auto-clear invalid token on 401
      if (res.status === 401) {
        localStorage.removeItem("sara_token");
      }
      return {
        success: false,
        message: data.message || `Request failed (${res.status})`,
        status: res.status,
        ...data
      };
    }
    return data;
  } catch (err) {
    return {
      success: false,
      message: err.message || "Network connection error"
    };
  }
}

export const api = {
  // Auth
  register: (body) => request("/auth/register", { method: "POST", body: JSON.stringify(body) }),
  login: (body) => request("/auth/login", { method: "POST", body: JSON.stringify(body) }),
  getMe: () => request("/auth/me"),
  changePassword: (body) => request("/auth/change-password", { method: "POST", body: JSON.stringify(body) }),
  sendOtp: (mobile) => request("/auth/send-otp", { method: "POST", body: JSON.stringify({ mobile }) }),
  verifyOtp: (mobile, otp) => request("/auth/verify-otp", { method: "POST", body: JSON.stringify({ mobile, otp }) }),
  forgotPassword: (body) => request("/auth/forgot-password", { method: "POST", body: JSON.stringify(body) }),

  // Games
  getGames: () => request("/games/all"),
  placeBet: (body) => request("/games/bet", { method: "POST", body: JSON.stringify(body) }),
  getMyBets: (status) => request(`/games/my-bets${status ? `?status=${status}` : ""}`),
  getCharts: (gameName) => request(`/games/charts/${encodeURIComponent(gameName)}`),
  syncLiveResults: () => request("/games/sync-live", { method: "POST" }),

  // Wallet
  getBalance: () => request("/wallet/balance"),
  deposit: (body) => request("/wallet/deposit", { method: "POST", body: JSON.stringify(body) }),
  withdraw: (body) => request("/wallet/withdraw", { method: "POST", body: JSON.stringify(body) }),
  getRequests: () => request("/wallet/requests"),
  getBank: () => request("/wallet/bank"),
  saveBank: (body) => request("/wallet/bank/save", { method: "POST", body: JSON.stringify(body) }),
  getPaymentInfo: () => request("/wallet/payment-info"),

  // Notifications
  getNotifications: () => request("/notifications"),
  markNotificationRead: (id) => request(`/notifications/${id}/read`, { method: "POST" }),
  markAllNotificationsRead: () => request("/notifications/mark-all-read", { method: "POST" }),

  // Admin
  adminLogin: (body) => request("/admin/login", { method: "POST", body: JSON.stringify(body) }),
  getAdminStats: () => request("/admin/dashboard/stats"),
  getAdminUsers: () => request("/admin/users"),
  adjustUserBalance: (mobile, body) => request(`/admin/users/${mobile}/balance`, { method: "POST", body: JSON.stringify(body) }),
  resetUserPassword: (mobile, body) => request(`/admin/users/${mobile}/reset-password`, { method: "POST", body: JSON.stringify(body) }),
  toggleUserStatus: (mobile) => request(`/admin/users/${mobile}/toggle-status`, { method: "POST" }),
  getAdminTransactions: (type, status) => request(`/admin/transactions?type=${type || "all"}&status=${status || "all"}`),
  processTransaction: (id, body) => request(`/admin/transactions/${id}/process`, { method: "POST", body: JSON.stringify(body) }),
  getAdminBets: (query = "") => request(`/admin/bets${query ? `?${query}` : ""}`),
  voidBet: (id, body) => request(`/admin/bets/${id}/void`, { method: "POST", body: JSON.stringify(body) }),
  getAdminMarkets: () => request("/admin/markets"),
  saveAdminMarket: (body) => request("/admin/markets/save", { method: "POST", body: JSON.stringify(body) }),
  declareMarketResult: (body) => request("/admin/markets/declare-result", { method: "POST", body: JSON.stringify(body) }),
  getAdminSettings: () => request("/admin/settings"),
  saveAdminSettings: (body) => request("/admin/settings/save", { method: "POST", body: JSON.stringify(body) }),
  broadcastNotification: (body) => request("/admin/notifications/broadcast", { method: "POST", body: JSON.stringify(body) })
};
