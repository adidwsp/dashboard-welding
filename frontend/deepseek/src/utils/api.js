import axios from "axios";

// const API_BASE_URL =
//   process.env.VUE_APP_API_URL ||
  // "http://localhost/dashboard-welding/backend/api";
const API_BASE_URL =
  "http://localhost/dashboard-welding/backend/api";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Request interceptor
apiClient.interceptors.request.use(
  (config) => {
    // Add loading indicator
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("api:request:start"));
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
apiClient.interceptors.response.use(
  (response) => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("api:request:end"));
    }
    return response;
  },
  (error) => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("api:request:error"));
    }

    let errorMessage = "Terjadi kesalahan";

    if (error.response) {
      switch (error.response.status) {
        case 400:
          errorMessage = "Data tidak valid";
          break;
        case 401:
          errorMessage = "Tidak terotorisasi";
          break;
        case 404:
          errorMessage = "Endpoint tidak ditemukan";
          break;
        case 500:
          errorMessage = "Kesalahan server";
          break;
        default:
          errorMessage = error.response.data?.message || "Terjadi kesalahan";
      }
    } else if (error.request) {
      errorMessage = "Tidak ada koneksi ke server";
    } else {
      errorMessage = error.message;
    }

    return Promise.reject(new Error(errorMessage));
  }
);

const api = {
  // Dashboard
  getDashboardKPI(week, year) {
    return apiClient.get("/dashboard-kpi", { params: { week, year } });
  },

  // Lines
  getLines() {
    return apiClient.get("/lines");
  },

  // Production
  getWeeklyAchievement(week, year) {
    return apiClient.get("/weekly-achievement", { params: { week, year } });
  },

  getMonthlyAchievement(month, year) {
    return apiClient.get("/monthly-achievement", { params: { month, year } });
  },

  getDailyProduction(lineId = null, startDate, endDate) {
    const params = { start_date: startDate, end_date: endDate };
    if (lineId) params.line_id = lineId;
    return apiClient.get("/daily-production", { params });
  },

  saveProduction(data) {
    return apiClient.post("/save-production", data);
  },

  // Parts
  getParts(lineId = null) {
    const params = lineId ? { line_id: lineId } : {};
    return apiClient.get("/parts", { params });
  },

  // Trends
  getTrendData(lineId, weeks = 8) {
    return apiClient.get(`/trend/${lineId}`, { params: { weeks } });
  },

  // Recommendations
  generateRecommendation(week, year) {
    return apiClient.get("/generate-recommendation", {
      params: { week, year },
    });
  },

  // Chart data
  getAchievementChartData(week, year) {
    return apiClient.get("/achievement-chart", { params: { week, year } });
  },

  // Backlog
  getBacklogData(week, year) {
    return apiClient.get("/backlog", { params: { week, year } });
  },
};

export default api;
