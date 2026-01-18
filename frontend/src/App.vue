<template>
  <div id="app">
    <!-- Loading Global -->
    <loading-spinner v-if="isLoading" />

    <!-- Main Layout -->
    <div class="app-container" :class="{ 'sidebar-collapsed': sidebarCollapsed }">
      <!-- Sidebar Navigation -->
      <sidebar :collapsed="sidebarCollapsed" @toggle-sidebar="toggleSidebar" @navigate="handleNavigation" />

      <!-- Main Content -->
      <div class="main-content">
        <!-- Header -->
        <app-header :title="pageTitle" :current-view="currentView" @refresh="refreshData" @export="exportData" />

        <!-- Content Area -->
        <div class="content-wrapper">
          <router-view :key="$route.fullPath" @update-title="updatePageTitle" />
        </div>
      </div>
    </div>

    <!-- Line Detail Modal -->
    <line-detail-modal :line-id="selectedLineId" :line-name="selectedLineName" @close="closeLineDetail" />
  </div>
</template>

<script>
import { mapState, mapActions } from "vuex";
import Sidebar from "@/components/common/Sidebar.vue";
import AppHeader from "@/components/common/Header.vue";
import LoadingSpinner from "@/components/common/LoadingSpinner.vue";
import LineDetailModal from "@/components/common/LineDetailModal.vue";

export default {
  name: "App",

  components: {
    Sidebar,
    AppHeader,
    LoadingSpinner,
    LineDetailModal,
  },

  data() {
    return {
      sidebarCollapsed: false,
      pageTitle: "Dashboard",
      currentView: "dashboard",
      selectedLineId: null,
      selectedLineName: "",
    };
  },

  /* =======================
   * COMPUTED (STATE)
   * ======================= */
  computed: {
    // root state
    ...mapState(["isLoading"]),

    // lines module
    ...mapState("lines", {
      lines: (state) => state.lines || [],
    }),
  },

  /* =======================
   * LIFECYCLE
   * ======================= */
  async created() {
    console.log("STORE =", this.$store);
    console.log("VUE =", this);
    try {
      await this.initializeApp();
    } catch (e) {
      console.error("App init error:", e);
    }
  },

  /* =======================
   * METHODS
   * ======================= */
  methods: {
    /* ===== Vuex Actions ===== */
    ...mapActions("lines", ["loadLines"]),
    ...mapActions("production", [
      "loadWeeklyAchievement",
      "loadRecentProductions",
    ]),

    /* ===== App Init ===== */
    async initializeApp() {
      await Promise.all([
        this.loadLines(),
        this.loadWeeklyAchievement(),
        this.loadRecentProductions(),
      ]);

      this.setupAutoRefresh();
    },

    async refreshData() {
      await Promise.all([
        this.loadWeeklyAchievement(),
        this.loadRecentProductions(),
      ]);
    },

    setupAutoRefresh() {
      setInterval(() => {
        this.loadWeeklyAchievement();
        this.loadRecentProductions();
      }, 5 * 60 * 1000);
    },

    /* ===== UI Logic ===== */
    toggleSidebar() {
      this.sidebarCollapsed = !this.sidebarCollapsed;
    },

    handleNavigation(view) {
      this.currentView = view;
      this.$router.push({ name: view });
    },

    updatePageTitle(title) {
      this.pageTitle = title;
    },

    exportData() {
      this.$emit("export-data");
    },

    openLineDetail(lineId) {
      if (!this.lines.length) return;

      this.selectedLineId = lineId;
      const line = this.lines.find((l) => l.id === lineId);
      this.selectedLineName = line
        ? line.nama_line
        : `Line ${lineId}`;
    },

    closeLineDetail() {
      this.selectedLineId = null;
      this.selectedLineName = "";
    },
  },
};
</script>

<style lang="scss">
#app {
  font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
    Oxygen, Ubuntu, sans-serif;
  color: #2c3e50;
  height: 100vh;
  overflow: hidden;
}

.app-container {
  display: flex;
  height: 100vh;
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  margin-left: 250px;
  transition: margin-left 0.3s ease;
}

.app-container.sidebar-collapsed .main-content {
  margin-left: 70px;
}

.content-wrapper {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  background-color: #f8fafc;
}

/* Responsive */
@media (max-width: 768px) {
  .main-content {
    margin-left: 0;
  }

  .app-container.sidebar-collapsed .main-content {
    margin-left: 0;
  }

  .content-wrapper {
    padding: 15px;
  }
}
</style>
