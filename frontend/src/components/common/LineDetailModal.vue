<template>
  <div class="modal fade" id="lineDetailModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-lg">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">
            <i class="bi bi-info-circle me-2"></i>
            Detail Performance {{ lineName }}
          </h5>
          <button
            type="button"
            class="btn-close"
            data-bs-dismiss="modal"
            aria-label="Close"
          ></button>
        </div>
        <div class="modal-body">
          <div v-if="loading" class="text-center py-5">
            <div class="spinner-border text-primary" role="status">
              <span class="visually-hidden">Loading...</span>
            </div>
          </div>
          <div v-else>
            <!-- Weekly Summary -->
            <div class="row mb-4">
              <div class="col-md-6">
                <div class="card">
                  <div class="card-body">
                    <h6 class="card-title">Summary Mingguan</h6>
                    <div class="summary-grid">
                      <div class="summary-item">
                        <div class="summary-label">Target</div>
                        <div class="summary-value">
                          {{ formatNumber(weeklySummary.total_target) }}
                        </div>
                      </div>
                      <div class="summary-item">
                        <div class="summary-label">Aktual</div>
                        <div class="summary-value">
                          {{ formatNumber(weeklySummary.total_actual) }}
                        </div>
                      </div>
                      <div class="summary-item">
                        <div class="summary-label">Achievement</div>
                        <div
                          class="summary-value"
                          :class="
                            getAchievementClass(weeklySummary.achievement_rate)
                          "
                        >
                          {{ formatPercentage(weeklySummary.achievement_rate) }}
                        </div>
                      </div>
                      <div class="summary-item">
                        <div class="summary-label">Downtime</div>
                        <div class="summary-value">
                          {{ weeklySummary.total_downtime }} jam
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div class="col-md-6">
                <div class="card">
                  <div class="card-body">
                    <h6 class="card-title">Trend 8 Minggu</h6>
                    <div class="chart-container">
                      <line-chart
                        v-if="trendChartData"
                        :data="trendChartData"
                        :options="trendChartOptions"
                        :height="150"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Daily Production -->
            <div class="mb-4">
              <h6>Produksi Harian</h6>
              <div class="table-responsive">
                <table class="table table-sm table-striped">
                  <thead>
                    <tr>
                      <th>Tanggal</th>
                      <th>Shift</th>
                      <th>Target</th>
                      <th>Aktual</th>
                      <th>Achievement</th>
                      <th>Downtime</th>
                      <th>Operator</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="item in dailyData" :key="item.id">
                      <td>{{ formatDate(item.tanggal) }}</td>
                      <td>{{ item.shift }}</td>
                      <td>{{ item.target_qty }}</td>
                      <td>{{ item.actual_qty }}</td>
                      <td>
                        <span
                          :class="
                            getAchievementBadgeClass(
                              (item.actual_qty / item.target_qty) * 100
                            )
                          "
                        >
                          {{
                            formatPercentage(
                              (item.actual_qty / item.target_qty) * 100
                            )
                          }}
                        </span>
                      </td>
                      <td>{{ item.downtime }} jam</td>
                      <td>{{ item.operator_name || "-" }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <!-- Part Numbers -->
            <div v-if="parts.length > 0">
              <h6>Part Number</h6>
              <div class="row">
                <div
                  class="col-md-6"
                  v-for="part in parts.slice(0, 4)"
                  :key="part.id"
                >
                  <div class="part-card">
                    <div class="part-number">{{ part.part_no }}</div>
                    <div class="part-info">
                      <span class="badge bg-info"
                        >{{ part.packing_std }} unit/box</span
                      >
                    </div>
                  </div>
                </div>
                <div class="col-md-6" v-if="parts.length > 4">
                  <div class="part-card more-card">
                    <div class="more-text">
                      +{{ parts.length - 4 }} part lainnya
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button
            type="button"
            class="btn btn-secondary"
            data-bs-dismiss="modal"
          >
            Tutup
          </button>
          <button
            type="button"
            class="btn btn-primary"
            @click="exportLineReport"
          >
            <i class="bi bi-download me-2"></i>Export Report
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapState, mapActions } from "vuex";
import LineChart from "@/components/charts/LineChart.vue";
import {
  formatNumber,
  formatDate,
  formatPercentage,
  getAchievementClass,
  getAchievementBadgeClass,
  getAchievementColor,
} from "@/utils/helpers";

export default {
  name: "LineDetailModal",
  components: {
    LineChart,
  },
  props: {
    lineId: {
      type: Number,
      default: null,
    },
    lineName: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      loading: false,
      weeklySummary: {},
      dailyData: [],
      parts: [],
      trendData: [],
    };
  },
  computed: {
    ...mapState("lines", ["lines"]),
    ...mapState("production", ["weeklyAchievement"]),

    trendChartData() {
      if (this.trendData.length === 0) return null;

      return {
        labels: this.trendData.map((item) => item.label),
        datasets: [
          {
            label: "Achievement",
            data: this.trendData.map((item) => item.achievement),
            borderColor: getAchievementColor(
              this.trendData[this.trendData.length - 1]?.achievement || 0
            ),
            backgroundColor: "rgba(59, 130, 246, 0.1)",
            borderWidth: 2,
            fill: true,
            tension: 0.4,
          },
        ],
      };
    },

    trendChartOptions() {
      return {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false,
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            max: 100,
            ticks: {
              callback: (value) => `${value}%`,
              font: {
                size: 10,
              },
            },
          },
          x: {
            ticks: {
              font: {
                size: 10,
              },
            },
          },
        },
      };
    },
  },
  watch: {
    lineId: {
      immediate: true,
      handler(newVal) {
        if (newVal) {
          this.loadLineData();
        }
      },
    },
  },
  methods: {
    ...mapActions("production", ["loadTrendData"]),
    ...mapActions("lines", ["loadPartsByLine"]),

    formatNumber,
    formatDate,
    formatPercentage,
    getAchievementClass,
    getAchievementBadgeClass,

    async loadLineData() {
      if (!this.lineId) return;

      this.loading = true;

      try {
        // Load weekly summary
        const weekly = this.weeklyAchievement.find(
          (line) => line.line_id === this.lineId
        );
        this.weeklySummary = weekly || {};

        // Load daily data
        const today = new Date();
        const lastWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
        const response = await this.$store.dispatch(
          "production/loadDailyProduction",
          {
            lineId: this.lineId,
            startDate: lastWeek.toISOString().split("T")[0],
            endDate: today.toISOString().split("T")[0],
          }
        );
        this.dailyData = response;

        // Load parts
        const partsResponse = await this.loadPartsByLine(this.lineId);
        this.parts = partsResponse;

        // Load trend data
        await this.loadTrendData({
          lineId: this.lineId,
          weeks: 8,
        });
        this.trendData = this.$store.state.production.trendData;
      } catch (error) {
        console.error("Error loading line data:", error);
      } finally {
        this.loading = false;
      }
    },

    exportLineReport() {
      const exportData = {
        line: this.lineName,
        weeklySummary: this.weeklySummary,
        dailyData: this.dailyData,
        parts: this.parts,
        trendData: this.trendData,
      };

      const filename = `line-report-${this.lineName}-${
        new Date().toISOString().split("T")[0]
      }.json`;
      const dataStr = JSON.stringify(exportData, null, 2);
      const dataUri =
        "data:application/json;charset=utf-8," + encodeURIComponent(dataStr);

      const link = document.createElement("a");
      link.setAttribute("href", dataUri);
      link.setAttribute("download", filename);
      link.click();
    },
  },
};
</script>

<style lang="scss" scoped>
.modal-content {
  border: none;
  border-radius: 12px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
}

.modal-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 12px 12px 0 0;
  padding: 20px;
  border-bottom: none;

  .modal-title {
    font-weight: 600;
    margin: 0;
  }

  .btn-close {
    filter: brightness(0) invert(1);
    opacity: 0.8;

    &:hover {
      opacity: 1;
    }
  }
}

.modal-body {
  padding: 20px;
  max-height: 70vh;
  overflow-y: auto;
}

.card {
  border: none;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  height: 100%;

  .card-body {
    padding: 15px;
  }

  .card-title {
    font-size: 0.875rem;
    font-weight: 600;
    color: #64748b;
    margin-bottom: 15px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.summary-item {
  text-align: center;

  .summary-label {
    font-size: 0.75rem;
    color: #64748b;
    margin-bottom: 4px;
  }

  .summary-value {
    font-size: 1rem;
    font-weight: 600;
    color: #1e293b;
  }
}

.chart-container {
  height: 150px;
  width: 100%;
}

.table {
  th {
    background-color: #f8fafc;
    color: #64748b;
    font-weight: 600;
    border-bottom: 2px solid #e2e8f0;
    font-size: 0.75rem;
    padding: 8px 10px;
  }

  td {
    font-size: 0.75rem;
    padding: 8px 10px;
    vertical-align: middle;
  }
}

.part-card {
  background-color: #f8fafc;
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 10px;

  .part-number {
    font-weight: 600;
    color: #1e293b;
    margin-bottom: 5px;
    font-size: 0.875rem;
  }

  .part-info {
    display: flex;
    align-items: center;
    gap: 5px;
  }

  &.more-card {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
    min-height: 65px;

    .more-text {
      color: #64748b;
      font-size: 0.875rem;
    }
  }
}

.badge {
  padding: 3px 6px;
  border-radius: 4px;
  font-size: 0.625rem;
  font-weight: 600;

  &.bg-info {
    background-color: rgba(6, 182, 212, 0.1) !important;
    color: #0e7490;
  }
}

.modal-footer {
  border-top: 1px solid #e2e8f0;
  padding: 15px 20px;

  .btn {
    border-radius: 6px;
    padding: 8px 16px;
    font-weight: 500;

    i {
      font-size: 0.875rem;
    }
  }

  .btn-primary {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border: none;

    &:hover {
      background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
    }
  }
}
</style>
