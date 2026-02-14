<template>
  <div class="trends-view">
    <!-- Page Header -->
    <div class="page-header mb-4">
      <h2 class="page-title">Analisis Trend</h2>
      <p class="page-subtitle">
        Analisis perkembangan achievement produksi dalam beberapa minggu
        terakhir
      </p>
    </div>

    <!-- Trend Controls -->
    <div class="card mb-4">
      <div class="card-body">
        <div class="row g-3 align-items-center">
          <div class="col-md-4">
            <label class="form-label">Pilih Line</label>
            <select
              class="form-select"
              v-model="selectedLineId"
              @change="loadTrendData"
            >
              <option value="">Semua Line</option>
              <option v-for="line in lines" :value="line.id" :key="line.id">
                {{ line.nama_line }} ({{ line.kategori }})
              </option>
            </select>
          </div>

          <div class="col-md-3">
            <label class="form-label">Periode Analisis</label>
            <select
              class="form-select"
              v-model="selectedWeeks"
              @change="loadTrendData"
            >
              <option value="4">4 Minggu</option>
              <option value="8">8 Minggu</option>
              <option value="12">12 Minggu</option>
              <option value="16">16 Minggu</option>
            </select>
          </div>

          <div class="col-md-3">
            <label class="form-label">Tampilan Grafik</label>
            <select
              class="form-select"
              v-model="chartType"
              @change="updateChartType"
            >
              <option value="line">Garis</option>
              <option value="bar">Batang</option>
            </select>
          </div>

          <div class="col-md-2">
            <label class="form-label">&nbsp;</label>
            <button
              class="btn btn-primary w-100"
              @click="loadTrendData"
              :disabled="loading"
            >
              <i
                class="bi"
                :class="loading ? 'bi-arrow-clockwise spin' : 'bi-graph-up'"
              ></i>
              Analisis
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Trend Chart -->
    <div class="row mb-4">
      <div class="col-12">
        <div class="card">
          <div class="card-header">
            <h5 class="mb-0">Grafik Trend Achievement</h5>
            <div class="card-actions">
              <button
                class="btn btn-sm btn-outline-primary"
                @click="exportChart"
              >
                <i class="bi bi-download"></i>
              </button>
            </div>
          </div>
          <div class="card-body">
            <div v-if="loading" class="text-center py-5">
              <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Loading...</span>
              </div>
            </div>
            <div v-else-if="trendData.length === 0" class="text-center py-5">
              <i class="bi bi-graph-up text-muted" style="font-size: 3rem"></i>
              <p class="text-muted mt-2">
                Pilih line untuk melihat analisis trend
              </p>
            </div>
            <div v-else>
              <div class="chart-container">
                <line-chart
                  v-if="chartType === 'line'"
                  :data="trendChartData"
                  :options="trendChartOptions"
                  :height="350"
                />

                <bar-chart
                  v-else
                  :data="trendChartData"
                  :options="trendChartOptions"
                  :height="350"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Trend Statistics -->
    <div class="row" v-if="trendData.length > 0">
      <div class="col-md-6 mb-4">
        <div class="card">
          <div class="card-header">
            <h6 class="mb-0">Statistik Trend</h6>
          </div>
          <div class="card-body">
            <div class="row text-center">
              <div class="col-6 mb-3">
                <div class="stat-card">
                  <div class="stat-label">Rata-rata</div>
                  <div
                    class="stat-value"
                    :class="getAchievementClass(averageAchievement)"
                  >
                    {{ formatPercentage(averageAchievement) }}
                  </div>
                </div>
              </div>

              <div class="col-6 mb-3">
                <div class="stat-card">
                  <div class="stat-label">Trend</div>
                  <div class="stat-value" :class="trendDirectionClass">
                    <i :class="trendDirectionIcon"></i>
                    {{ trendDirection }}
                  </div>
                </div>
              </div>

              <div class="col-6 mb-3">
                <div class="stat-card">
                  <div class="stat-label">Min</div>
                  <div class="stat-value">
                    {{ formatPercentage(minAchievement) }}
                  </div>
                </div>
              </div>

              <div class="col-6 mb-3">
                <div class="stat-card">
                  <div class="stat-label">Max</div>
                  <div class="stat-value">
                    {{ formatPercentage(maxAchievement) }}
                  </div>
                </div>
              </div>
            </div>

            <div class="mt-3">
              <div class="progress" style="height: 8px">
                <div
                  class="progress-bar"
                  :class="getAchievementClass(averageAchievement)"
                  :style="{ width: Math.min(averageAchievement, 100) + '%' }"
                ></div>
              </div>
              <div class="d-flex justify-content-between mt-2">
                <small class="text-muted">Rendah</small>
                <small class="text-muted">Tinggi</small>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="col-md-6 mb-4">
        <div class="card">
          <div class="card-header">
            <h6 class="mb-0">Detail per Minggu</h6>
          </div>
          <div class="card-body">
            <div class="table-responsive" style="max-height: 300px">
              <table class="table table-sm">
                <thead>
                  <tr>
                    <th>Minggu</th>
                    <th>Target</th>
                    <th>Aktual</th>
                    <th>Achievement</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in trendData" :key="item.week">
                    <td>{{ item.label }}</td>
                    <td>{{ formatNumber(item.target) }}</td>
                    <td>{{ formatNumber(item.actual) }}</td>
                    <td>
                      <span :class="getAchievementBadgeClass(item.achievement)">
                        {{ formatPercentage(item.achievement) }}
                      </span>
                    </td>
                    <td>
                      <i :class="getTrendIcon(item.achievement)"></i>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Prediction -->
    <div class="row" v-if="trendData.length > 0">
      <div class="col-12">
        <div class="card">
          <div class="card-header">
            <h6 class="mb-0">
              <i class="bi bi-lightbulb me-2"></i>
              Prediksi Minggu Depan
            </h6>
          </div>
          <div class="card-body">
            <div class="row">
              <div class="col-md-4">
                <div class="prediction-card">
                  <div class="prediction-label">Prediksi Achievement</div>
                  <div
                    class="prediction-value"
                    :class="getAchievementClass(predictedAchievement)"
                  >
                    {{ formatPercentage(predictedAchievement) }}
                  </div>
                  <div class="prediction-note">
                    Berdasarkan trend {{ trendDirection.toLowerCase() }}
                  </div>
                </div>
              </div>

              <div class="col-md-8">
                <div class="prediction-details">
                  <h6>Rekomendasi:</h6>
                  <p v-if="predictedAchievement >= 85" class="text-success">
                    <i class="bi bi-check-circle me-2"></i>
                    Pertahankan performa yang sudah baik. Lakukan maintenance
                    rutin untuk mencegah downtime.
                  </p>
                  <p
                    v-else-if="predictedAchievement >= 70"
                    class="text-warning"
                  >
                    <i class="bi bi-exclamation-triangle me-2"></i>
                    Perlu monitoring lebih ketat. Cek potensi bottleneck dan
                    siapkan rencana recovery.
                  </p>
                  <p v-else class="text-danger">
                    <i class="bi bi-exclamation-octagon me-2"></i>
                    Perlu intervensi segera. Evaluasi penyebab rendahnya
                    achievement dan siapkan recovery weekend.
                  </p>

                  <div class="mt-3">
                    <small class="text-muted">
                      <i class="bi bi-info-circle me-1"></i>
                      Prediksi berdasarkan rata-rata tertimbang 4 minggu
                      terakhir
                    </small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapState, mapActions } from "vuex";
import LineChart from "@/components/charts/LineChart.vue";
import BarChart from "@/components/charts/BarChart.vue";
import {
  formatNumber,
  formatPercentage,
  getAchievementClass,
  getAchievementBadgeClass,
  getAchievementColor,
} from "@/utils/helpers";

export default {
  name: "TrendsView",
  components: {
    LineChart,
    BarChart,
  },
  data() {
    return {
      selectedLineId: "",
      selectedWeeks: 8,
      chartType: "line",
      loading: false,
    };
  },
  computed: {
    ...mapState("lines", ["lines"]),
    ...mapState("production", ["trendData"]),

    averageAchievement() {
      if (this.trendData.length === 0) return 0;
      const sum = this.trendData.reduce(
        (acc, item) => acc + item.achievement,
        0
      );
      return sum / this.trendData.length;
    },

    minAchievement() {
      if (this.trendData.length === 0) return 0;
      return Math.min(...this.trendData.map((item) => item.achievement));
    },

    maxAchievement() {
      if (this.trendData.length === 0) return 0;
      return Math.max(...this.trendData.map((item) => item.achievement));
    },

    trendDirection() {
      if (this.trendData.length < 2) return "Stabil";

      const first = this.trendData[0].achievement;
      const last = this.trendData[this.trendData.length - 1].achievement;
      const diff = last - first;

      if (diff > 5) return "Meningkat";
      if (diff < -5) return "Menurun";
      return "Stabil";
    },

    trendDirectionClass() {
      if (this.trendDirection === "Meningkat") return "text-success";
      if (this.trendDirection === "Menurun") return "text-danger";
      return "text-warning";
    },

    trendDirectionIcon() {
      if (this.trendDirection === "Meningkat") return "bi-arrow-up";
      if (this.trendDirection === "Menurun") return "bi-arrow-down";
      return "bi-arrow-right";
    },

    predictedAchievement() {
      if (this.trendData.length < 2) return this.averageAchievement;

      // Simple prediction: weighted average of last 4 weeks
      const recentWeeks = this.trendData.slice(-4);
      let weightedSum = 0;
      let weightSum = 0;

      recentWeeks.forEach((week, index) => {
        const weight = index + 1; // More weight to recent weeks
        weightedSum += week.achievement * weight;
        weightSum += weight;
      });

      const weightedAvg = weightedSum / weightSum;

      // Adjust based on trend direction
      if (this.trendDirection === "Meningkat") {
        return weightedAvg * 1.02;
      } else if (this.trendDirection === "Menurun") {
        return weightedAvg * 0.98;
      }

      return weightedAvg;
    },

    trendChartData() {
      if (this.trendData.length === 0) return null;

      return {
        labels: this.trendData.map((item) => item.label),
        datasets: [
          {
            label: "Achievement (%)",
            data: this.trendData.map((item) => item.achievement),
            borderColor: getAchievementColor(this.averageAchievement),
            backgroundColor:
              this.chartType === "line"
                ? "rgba(59, 130, 246, 0.1)"
                : this.trendData.map((item) =>
                    getAchievementColor(item.achievement)
                  ),
            borderWidth: 3,
            fill: this.chartType === "line",
            tension: 0.4,
          },
          {
            label: "Target (85%)",
            data: Array(this.trendData.length).fill(85),
            borderColor: "#10b981",
            borderWidth: 1,
            borderDash: [5, 5],
            fill: false,
          },
          {
            label: "Warning (70%)",
            data: Array(this.trendData.length).fill(70),
            borderColor: "#f59e0b",
            borderWidth: 1,
            borderDash: [5, 5],
            fill: false,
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
            position: "top",
          },
          tooltip: {
            callbacks: {
              label: (context) => {
                return `${context.dataset.label}: ${context.raw.toFixed(1)}%`;
              },
            },
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            max: 100,
            ticks: {
              callback: (value) => `${value}%`,
            },
          },
        },
      };
    },
  },
  created() {
    this.$emit("update-title", "Analisis Trend");
  },
  methods: {
    ...mapActions("production", ["loadTrendData"]),

    formatNumber,
    formatPercentage,
    getAchievementClass,
    getAchievementBadgeClass,

    getTrendIcon(achievement) {
      if (achievement >= 95) return "bi-check-circle text-success";
      if (achievement >= 85) return "bi-check text-primary";
      if (achievement >= 70) return "bi-exclamation text-warning";
      return "bi-x-circle text-danger";
    },

    async loadTrendData() {
      if (!this.selectedLineId) {
        this.$notify({
          type: "warning",
          title: "Perhatian",
          text: "Harap pilih line terlebih dahulu",
        });
        return;
      }

      this.loading = true;
      try {
        await this.$store.dispatch("production/loadTrendData", {
          lineId: this.selectedLineId,
          weeks: this.selectedWeeks,
        });
      } catch (error) {
        console.error("Error loading trend data:", error);
        this.$notify({
          type: "error",
          title: "Error",
          text: "Gagal memuat data trend",
        });
      } finally {
        this.loading = false;
      }
    },

    updateChartType() {
      // Chart will update automatically due to computed property
    },

    exportChart() {
      if (!this.trendData.length) return;

      const lineName =
        this.lines.find((l) => l.id == this.selectedLineId)?.nama_line ||
        "AllLines";
      const filename = `trend-${lineName}-${this.selectedWeeks}minggu.png`;

      // In a real implementation, you would export the chart image
      console.log("Export chart:", filename);
      this.$notify({
        type: "info",
        title: "Ekspor",
        text: "Fitur ekspor chart akan diimplementasikan",
      });
    },
  },
};
</script>

<style lang="scss" scoped>
.trends-view {
  animation: fadeIn 0.5s ease-out;
}

.page-header {
  .page-title {
    font-size: 1.75rem;
    font-weight: 700;
    color: #1e293b;
    margin-bottom: 0.5rem;
  }

  .page-subtitle {
    color: #64748b;
    font-size: 0.9rem;
  }
}

.card {
  border: none;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  margin-bottom: 20px;
  overflow: hidden;

  .card-header {
    background: white;
    border-bottom: 1px solid #e2e8f0;
    padding: 15px 20px;
    display: flex;
    align-items: center;
    justify-content: space-between;

    h5,
    h6 {
      margin: 0;
      font-weight: 600;
      color: #1e293b;
    }
  }

  .card-body {
    padding: 20px;
  }
}

.form-label {
  font-weight: 500;
  color: #475569;
  margin-bottom: 5px;
}

.form-select {
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  padding: 10px 15px;
  transition: all 0.3s;

  &:focus {
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;

  &:hover {
    background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
  }
}

.chart-container {
  position: relative;
  height: 350px;
  width: 100%;
}

.stat-card {
  background-color: #f8fafc;
  border-radius: 8px;
  padding: 15px;
  text-align: center;
}

.stat-label {
  font-size: 0.75rem;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 5px;
}

.stat-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1e293b;

  i {
    font-size: 1.25rem;
  }
}

.table {
  th {
    background-color: #f8fafc;
    color: #64748b;
    font-weight: 600;
    border-bottom: 2px solid #e2e8f0;
    font-size: 0.75rem;
    padding: 10px;
  }

  td {
    font-size: 0.75rem;
    padding: 10px;
    vertical-align: middle;
  }
}

.prediction-card {
  background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
  border-radius: 12px;
  padding: 20px;
  text-align: center;
  height: 100%;
}

.prediction-label {
  font-size: 0.875rem;
  color: #64748b;
  margin-bottom: 10px;
}

.prediction-value {
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 10px;
}

.prediction-note {
  font-size: 0.75rem;
  color: #94a3b8;
}

.prediction-details {
  h6 {
    color: #475569;
    margin-bottom: 10px;
  }

  p {
    margin-bottom: 0;
    font-size: 0.9rem;

    i {
      font-size: 1rem;
    }
  }
}

.badge {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 0.7rem;
  font-weight: 600;
}

.progress {
  height: 8px;
  border-radius: 4px;
  background-color: #e2e8f0;
}

.progress-bar {
  border-radius: 4px;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
