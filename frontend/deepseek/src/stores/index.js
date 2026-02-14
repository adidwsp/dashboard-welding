import Vue from "vue";
import Vuex from "vuex";
import production from "./modules/production.js";
import lines from "./modules/lines.js";

Vue.use(Vuex);

export default new Vuex.Store({
  state: {
    isLoading: false,
    error: null,
    lastUpdate: null,
  },
  mutations: {
    SET_LOADING(state, isLoading) {
      state.isLoading = isLoading;
    },
    SET_ERROR(state, error) {
      state.error = error;
    },
    SET_LAST_UPDATE(state) {
      state.lastUpdate = new Date().toLocaleTimeString("id-ID");
    },
    CLEAR_ERROR(state) {
      state.error = null;
    },
  },
  actions: {
    async loadInitialData({ dispatch }) {
      try {
        await Promise.all([
          dispatch("lines/loadLines"),
          dispatch("production/loadWeeklyAchievement"),
          dispatch("production/loadRecentProductions"),
        ]);
      } catch (error) {
        throw error;
      }
    },

    async refreshDashboard({ dispatch }) {
      try {
        await dispatch("production/loadWeeklyAchievement");
        await dispatch("production/loadRecentProductions");
      } catch (error) {
        throw error;
      }
    },
  },
  modules: {
    production,
    lines,
  },
});
