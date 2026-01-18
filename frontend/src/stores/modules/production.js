import api from "@/utils/api";

const state = {
  weeklyAchievement: [],
  monthlyData: [],
  recentProductions: [],
  kpiData: {},
  recommendations: [],
  trendData: [],
  filters: {
    // week: new Date().getWeek(),
    week: new Date(),
    year: new Date().getFullYear(),
    month: 12,
    startDate: null,
    endDate: null,
  },
};

const getters = {
  getWeeklyAchievement: (state) => state.weeklyAchievement,
  getMonthlyData: (state) => state.monthlyData,
  getRecentProductions: (state) => state.recentProductions,
  getKpiData: (state) => state.kpiData,
  getRecommendations: (state) => state.recommendations,
  getTrendData: (state) => state.trendData,
  getFilters: (state) => state.filters,

  // Computed KPIs
  avgAchievement: (state) => {
    if (!state.weeklyAchievement.length) return 0;
    const total = state.weeklyAchievement.reduce(
      (sum, line) => sum + line.achievement_rate,
      0
    );
    return total / state.weeklyAchievement.length;
  },

  totalProduction: (state) => {
    return state.weeklyAchievement.reduce(
      (sum, line) => sum + line.total_actual,
      0
    );
  },

  totalDowntime: (state) => {
    return state.weeklyAchievement.reduce(
      (sum, line) => sum + line.total_downtime,
      0
    );
  },

  criticalLines: (state) => {
    return state.weeklyAchievement.filter((line) => line.achievement_rate < 70);
  },
};

const mutations = {
  SET_WEEKLY_ACHIEVEMENT(state, data) {
    state.weeklyAchievement = data;
  },

  SET_MONTHLY_DATA(state, data) {
    state.monthlyData = data;
  },

  SET_RECENT_PRODUCTIONS(state, data) {
    state.recentProductions = data;
  },

  SET_KPI_DATA(state, data) {
    state.kpiData = data;
  },

  SET_RECOMMENDATIONS(state, data) {
    state.recommendations = data;
  },

  SET_TREND_DATA(state, data) {
    state.trendData = data;
  },

  UPDATE_FILTERS(state, filters) {
    state.filters = { ...state.filters, ...filters };
  },

  CLEAR_PRODUCTION_DATA(state) {
    state.weeklyAchievement = [];
    state.monthlyData = [];
    state.recentProductions = [];
    state.kpiData = {};
    state.recommendations = [];
    state.trendData = [];
  },
};

const actions = {
  async loadMonthlyData({ commit, state }) {
    try {
      commit("SET_LOADING", true, { root: true });

      const response = await api.getMonthlyAchievement(
        state.filters.month,
        state.filters.year
      );

      commit("SET_MONTHLY_DATA", response.data || response);
      commit("CLEAR_ERROR", null, { root: true });
    } catch (error) {
      commit("SET_ERROR", error.message, { root: true });
      throw error;
    } finally {
      commit("SET_LOADING", false, { root: true });
    }
  },

  async loadProductionHistory({ commit }, { startDate, endDate }) {
    try {
      commit("SET_LOADING", true, { root: true });

      const response = await api.getDailyProduction(null, startDate, endDate);

      commit("SET_PRODUCTION_DATA", response.data || response);
      commit("CLEAR_ERROR", null, { root: true });
    } catch (error) {
      commit("SET_ERROR", error.message, { root: true });
      throw error;
    } finally {
      commit("SET_LOADING", false, { root: true });
    }
  },

  async loadWeeklyAchievement({ commit, state }) {
    try {
      commit("SET_LOADING", true, { root: true });

      const response = await api.getWeeklyAchievement(
        state.filters.week,
        state.filters.year
      );

      commit("SET_WEEKLY_ACHIEVEMENT", response.data || response);
      commit("CLEAR_ERROR", null, { root: true });
    } catch (error) {
      commit("SET_ERROR", error.message, { root: true });
      throw error;
    } finally {
      commit("SET_LOADING", false, { root: true });
    }
  },


  async loadDailyProduction({ commit }, { lineId, startDate, endDate }) {
    try {
      const response = await api.getDailyProduction(lineId, startDate, endDate);
      return response.data || response;
    } catch (error) {
      console.error("Error loading daily production:", error);
      throw error;
    }
  },

  async loadRecentProductions({ commit }) {
    try {
      commit("SET_LOADING", true, { root: true });

      const endDate = new Date().toISOString().split("T")[0];
      const startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0];

      const response = await api.getDailyProduction(null, startDate, endDate);

      commit("SET_RECENT_PRODUCTIONS", response.slice(0, 10));
      commit("CLEAR_ERROR", null, { root: true });
    } catch (error) {
      commit("SET_ERROR", error.message, { root: true });
      throw error;
    } finally {
      commit("SET_LOADING", false, { root: true });
    }
  },


  async saveProduction({ commit, dispatch }, productionData) {
    try {
      commit("SET_LOADING", true, { root: true });

      await api.saveProduction(productionData);

      await Promise.all([
        dispatch("loadWeeklyAchievement"),
        dispatch("loadRecentProductions"),
      ]);

      commit("CLEAR_ERROR", null, { root: true });
      return { success: true, message: "Data berhasil disimpan" };
    } catch (error) {
      commit("SET_ERROR", error.message, { root: true });
      throw error;
    } finally {
      commit("SET_LOADING", false, { root: true });
    }
  },

  async loadTrendData({ commit }, { lineId, weeks = 8 }) {
    try {
      commit("SET_LOADING", true, { root: true });

      const response = await api.getTrendData(lineId, weeks);
      commit("SET_TREND_DATA", response);
      commit("CLEAR_ERROR", null, { root: true });
    } catch (error) {
      commit("SET_ERROR", error.message, { root: true });
      throw error;
    } finally {
      commit("SET_LOADING", false, { root: true });
    }
  },

  updateFilters({ commit }, filters) {
    commit("UPDATE_FILTERS", filters);
  },
};

export default {
  namespaced: true,
  state,
  getters,
  mutations,
  actions,
};
