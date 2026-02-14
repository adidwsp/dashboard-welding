<template>
  <header class="app-header">
    <div class="container-fluid">
      <div class="row align-items-center">
        <div class="col">
          <h1 class="page-title">{{ title }}</h1>
          <nav aria-label="breadcrumb" v-if="$route.meta.breadcrumb">
            <ol class="breadcrumb">
              <li class="breadcrumb-item">
                <router-link to="/dashboard">Home</router-link>
              </li>
              <li class="breadcrumb-item active">{{ title }}</li>
            </ol>
          </nav>
        </div>

        <div class="col-auto">
          <div class="header-controls">
            <div class="filter-group me-3">
              <select
                class="form-select form-select-sm"
                v-model="selectedYear"
                @change="updateYear"
              >
                <option v-for="year in years" :value="year" :key="year">
                  {{ year }}
                </option>
              </select>
            </div>

            <div class="filter-group me-3" v-if="showWeekFilter">
              <select
                class="form-select form-select-sm"
                v-model="selectedWeek"
                @change="updateWeek"
              >
                <option v-for="week in weeks" :value="week" :key="week">
                  Minggu {{ week }}
                </option>
              </select>
            </div>

            <button
              class="btn btn-sm btn-outline-primary me-2"
              @click="$emit('refresh')"
              :disabled="loading"
            >
              <i class="bi bi-arrow-clockwise" :class="{ spin: loading }"></i>
            </button>

            <button
              class="btn btn-sm btn-outline-secondary"
              @click="$emit('export')"
            >
              <i class="bi bi-download"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>

<script>
import { mapState } from "vuex";
import { generateWeekOptions, generateYearOptions } from "@/utils/helpers";

export default {
  name: "AppHeader",
  props: {
    title: {
      type: String,
      default: "Dashboard",
    },
    currentView: {
      type: String,
      default: "dashboard",
    },
    loading: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      selectedYear: new Date().getFullYear(),
      selectedWeek: this.getCurrentWeek(),
      years: generateYearOptions(),
      showWeekFilter: true,
    };
  },
  computed: {
    ...mapState(["lastUpdate"]),

    weeks() {
      return generateWeekOptions(this.selectedYear);
    },
  },
  watch: {
    currentView: {
      immediate: true,
      handler(view) {
        this.showWeekFilter = ["dashboard", "trends"].includes(view);
      },
    },
  },
  methods: {
    getCurrentWeek() {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() + 3 - ((date.getDay() + 6) % 7));
      const week1 = new Date(date.getFullYear(), 0, 4);
      return (
        1 +
        Math.round(
          ((date.getTime() - week1.getTime()) / 86400000 -
            3 +
            ((week1.getDay() + 6) % 7)) /
            7
        )
      );
    },

    updateYear() {
      this.$store.dispatch("production/updateFilters", {
        year: this.selectedYear,
      });
      this.$emit("year-change", this.selectedYear);
    },

    updateWeek() {
      this.$store.dispatch("production/updateFilters", {
        week: this.selectedWeek,
      });
      this.$emit("week-change", this.selectedWeek);
    },
  },
};
</script>

<style lang="scss" scoped>
.app-header {
  background: white;
  padding: 15px 20px;
  border-bottom: 1px solid #e2e8f0;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.page-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 0.5rem;
}

.breadcrumb {
  background: transparent;
  padding: 0;
  margin: 0;
  font-size: 0.875rem;

  .breadcrumb-item {
    a {
      color: #64748b;
      text-decoration: none;

      &:hover {
        color: #3b82f6;
      }
    }

    &.active {
      color: #3b82f6;
    }
  }
}

.header-controls {
  display: flex;
  align-items: center;
}

.filter-group {
  min-width: 120px;
}

.btn {
  border-radius: 6px;
  padding: 6px 12px;

  i {
    font-size: 1rem;
  }
}

.btn-outline-primary {
  border: 1px solid #3b82f6;
  color: #3b82f6;

  &:hover {
    background-color: #3b82f6;
    color: white;
  }
}

.btn-outline-secondary {
  border: 1px solid #64748b;
  color: #64748b;

  &:hover {
    background-color: #64748b;
    color: white;
  }
}

.bi-arrow-clockwise.spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}

// Responsive
@media (max-width: 768px) {
  .app-header {
    padding: 10px 15px;
  }

  .page-title {
    font-size: 1.25rem;
  }

  .header-controls {
    flex-wrap: wrap;
    justify-content: flex-end;
  }

  .filter-group {
    width: 100%;
    margin-bottom: 10px;
  }
}
</style>
