import api from "@/utils/api";

const state = {
  lines: [],
  parts: [],
  selectedLineId: null,
};

const getters = {
  getLines: (state) => state.lines,
  getParts: (state) => state.parts,
  getSelectedLine: (state) =>
    state.lines.find((line) => line.id === state.selectedLineId),

  // Group parts by line
  partsByLine: (state) => {
    const grouped = {};
    state.parts.forEach((part) => {
      if (!grouped[part.line_id]) {
        grouped[part.line_id] = [];
      }
      grouped[part.line_id].push(part);
    });
    return grouped;
  },
};

const mutations = {
  SET_LINES(state, lines) {
    state.lines = lines;
  },

  SET_PARTS(state, parts) {
    state.parts = parts;
  },

  SET_SELECTED_LINE(state, lineId) {
    state.selectedLineId = lineId;
  },

  ADD_LINE(state, line) {
    state.lines.push(line);
  },

  UPDATE_LINE(state, updatedLine) {
    const index = state.lines.findIndex((line) => line.id === updatedLine.id);
    if (index !== -1) {
      state.lines.splice(index, 1, updatedLine);
    }
  },

  DELETE_LINE(state, lineId) {
    state.lines = state.lines.filter((line) => line.id !== lineId);
  },
};

const actions = {
  async loadLines({ commit }) {
    try {
      const response = await api.getLines();
      commit("SET_LINES", response);
    } catch (error) {
      console.error("Error loading lines:", error);
      throw error;
    }
  },

  async loadParts({ commit }) {
    try {
      const response = await api.getParts();
      commit("SET_PARTS", response);
    } catch (error) {
      console.error("Error loading parts:", error);
    }
  },

  async loadPartsByLine({ commit }, lineId) {
    try {
      const response = await api.getParts(lineId);
      return response;
    } catch (error) {
      console.error("Error loading parts by line:", error);
      throw error;
    }
  },

  selectLine({ commit }, lineId) {
    commit("SET_SELECTED_LINE", lineId);
  },
};

export default {
  namespaced: true,
  state,
  getters,
  mutations,
  actions,
};
