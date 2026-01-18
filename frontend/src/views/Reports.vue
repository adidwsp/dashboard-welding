<template>
  <div class="reports-view">
    <!-- Page Header -->
    <div class="page-header mb-4">
      <h2 class="page-title">Laporan Produksi</h2>
      <p class="page-subtitle">
        Analisis data produksi per bulan dan riwayat produksi harian
      </p>
    </div>

    <!-- Monthly Report -->
    <div class="row mb-4">
      <div class="col-12">
        <div class="card">
          <div class="card-header">
            <h5 class="mb-0">Laporan Bulanan</h5>
            <div class="card-actions">
              <select
                class="form-select form-select-sm"
                v-model="selectedMonth"
                @change="loadMonthlyData"
              >
                <option
                  v-for="month in months"
                  :value="month.value"
                  :key="month.value"
                >
                  {{ month.label }}
                </option>
              </select>
            </div>
          </div>
          <div class="card-body">
            <div v-if="loading" class="text-center py-5">
              <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Loading...</span>
              </div>
            </div>
            <div v-else>
              <div class="table-responsive">
                <table class="table table-hover">
                  <thead>
                    <tr>
                      <th>Line</th>
                      <th>Target Bulanan</th>
                      <th>Aktual Bulanan</th>
                      <th>Achievement</th>
                      <th>Rata-rata Harian</th>
                      <th>Min Achievement</th>
                      <th>Max Achievement</th>
                      <th>Std Dev</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="line in monthlyData" :key="line.line_id">
                      <td>
                        <strong>{{ line.nama_line }}</strong
                        ><br />
                        <small class="text-muted">{{ line.kategori }}</small>
                      </td>
                      <td>{{ formatNumber(line.monthly_target) }}</td>
                      <td>{{ formatNumber(line.monthly_actual) }}</td>
                      <td>
                        <span
                          :class="getAchievementClass(line.monthly_achievement)"
                        >
                          {{ formatPercentage(line.monthly_achievement) }}
                        </span>
                      </td>
                      <td>{{ formatNumber(line.avg_daily_actual) }}/hari</td>
                      <td>{{ formatPercentage(line.min_achievement) }}</td>
                      <td>{{ formatPercentage(line.max_achievement) }}</td>
                      <td>{{ line.std_achievement.toFixed(2) }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <!-- Chart for Monthly Data -->
              <div class="mt-4">
                <h6>Grafik Achievement Bulanan</h6>
                <div class="chart-container">
                  <bar-chart
                    v-if="monthlyChartData"
                    :data="monthlyChartData"
                    :options="monthlyChartOptions"
                    :height="250"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Production History -->
    <div class="row">
      <div class="col-12">
        <div class="card">
          <div class="card-header">
            <h5 class="mb-0">Riwayat Produksi Harian</h5>
            <div class="card-actions">
              <div class="input-group input-group-sm" style="width: 300px">
                <input type="date" class="form-control" v-model="startDate" />
                <span class="input-group-text">s/d</span>
                <input type="date" class="form-control" v-model="endDate" />
                <button
                  class="btn btn-primary"
                  type="button"
                  @click="loadProductionHistory"
                >
                  <i class="bi bi-filter"></i>
                </button>
              </div>
            </div>
          </div>
          <div class="card-body">
            <div v-if="loading" class="text-center py-5">
              <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Loading...</span>
              </div>
            </div>
            <div v-else>
              <div class="table-responsive">
                <table class="table table-sm table-striped">
                  <thead>
                    <tr>
                      <th>Tanggal</th>
                      <th>Line</th>
                      <th>Shift</th>
                      <th>Target</th>
                      <th>Aktual</th>
                      <th>Achievement</th>
                      <th>Downtime</th>
                      <th>Operator</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="item in productionData" :key="item.id">
                      <td>{{ formatDate(item.tanggal) }}</td>
                      <td>{{ getLineName(item.line_id) }}</td>
                      <td>{{ item.shift }}</td>
                      <td>{{ formatNumber(item.target_qty) }}</td>
                      <td>{{ formatNumber(item.actual_qty) }}</td>
                      <td>
                        <span
                          :class="
                            getAchievementClass(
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

              <div
                class="d-flex justify-content-between align-items-center mt-3"
              >
                <div>
                  <small class="text-muted">
                    Menampilkan {{ productionData.length }} data
                  </small>
                </div>
                <div>
                  <button
                    class="btn btn-sm btn-outline-primary"
                    @click="exportHistory"
                  >
                    <i class="bi bi-download me-2"></i>Export CSV
                  </button>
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
import BarChart from "@/components/charts/BarChart.vue";
import {
  formatNumber,
  formatDate,
  formatPercentage,
  getAchievementClass,
  getAchievementColor,
} from "@/utils/helpers";

export default {
  name: "ReportsView",
  components: {
    BarChart,
  },
  data() {
    const today = new Date();
    const lastMonth = new Date(
      today.getFullYear(),
      today.getMonth() - 1,
      today.getDate()
    );

    return {
      selectedMonth: today.getMonth() + 1,
      months: [
        { value: 1, label: "Januari" },
        { value: 2, label: "Februari" },
        { value: 3, label: "Maret" },
        { value: 4, label: "April" },
        { value: 5, label: "Mei" },
        { value: 6, label: "Juni" },
        { value: 7, label: "Juli" },
        { value: 8, label: "Agustus" },
        { value: 9, label: "September" },
        { value: 10, label: "Oktober" },
        { value: 11, label: "November" },
        { value: 12, label: "Desember" },
      ],
      startDate: lastMonth.toISOString().split("T")[0],
      endDate: today.toISOString().split("T")[0],
      loading: false,
    };
  },
  computed: {
    ...mapState("lines", ["lines"]),
    ...mapState("production", ["monthlyData", "productionData"]),

    monthlyChartData() {
      if (!this.monthlyData || this.monthlyData.length === 0) return null;

      return {
        labels: this.monthlyData.map((line) => line.nama_line),
        datasets: [
          {
            label: "Achievement (%)",
            data: this.monthlyData.map((line) => line.monthly_achievement),
            backgroundColor: this.monthlyData.map((line) =>
              getAchievementColor(line.monthly_achievement)
            ),
            borderColor: "#ffffff",
            borderWidth: 2,
            borderRadius: 5,
          },
        ],
      };
    },

    monthlyChartOptions() {
      return {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false,
          },
          tooltip: {
            callbacks: {
              label: (context) => {
                return `${context.label}: ${context.raw.toFixed(1)}%`;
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
    this.$emit("update-title", "Laporan Produksi");
    this.loadMonthlyData();
    this.loadProductionHistory();
  },
  methods: {
    ...mapActions("production", ["loadMonthlyData"]),

    formatNumber,
    formatDate,
    formatPercentage,
    getAchievementClass,

    getLineName(lineId) {
      const line = this.lines.find((l) => l.id === lineId);
      return line ? line.nama_line : "-";
    },

    async loadMonthlyData() {
      this.loading = true;
      try {
        await this.$store.dispatch("production/loadMonthlyData");
      } catch (error) {
        console.error("Error loading monthly data:", error);
        this.$notify({
          type: "error",
          title: "Error",
          text: "Gagal memuat data bulanan",
        });
      } finally {
        this.loading = false;
      }
    },

    async loadProductionHistory() {
      this.loading = true;
      try {
        const response = await this.$store.dispatch(
          "production/loadProductionHistory",
          {
            startDate: this.startDate,
            endDate: this.endDate,
          }
        );
      } catch (error) {
        console.error("Error loading production history:", error);
        this.$notify({
          type: "error",
          title: "Error",
          text: "Gagal memuat riwayat produksi",
        });
      } finally {
        this.loading = false;
      }
    },

    exportHistory() {
      const exportData = this.productionData.map((item) => ({
        Tanggal: item.tanggal,
        Line: this.getLineName(item.line_id),
        Shift: item.shift,
        Target: item.target_qty,
        Aktual: item.actual_qty,
        Achievement:
          ((item.actual_qty / item.target_qty) * 100).toFixed(1) + "%",
        Downtime: item.downtime + " jam",
        Operator: item.operator_name || "-",
      }));

      const filename = `riwayat-produksi-${this.startDate}-${this.endDate}.csv`;
      this.$helpers.exportToCSV(exportData, filename);
    },
  },
};
</script>

<style lang="scss" scoped>
.reports-view {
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

    h5 {
      margin: 0;
      font-weight: 600;
      color: #1e293b;
    }
  }

  .card-body {
    padding: 20px;
  }
}

.card-actions {
  display: flex;
  gap: 10px;
  align-items: center;

  .form-select {
    width: auto;
    min-width: 150px;
  }

  .input-group {
    .form-control {
      height: 31px;
      font-size: 0.875rem;
    }

    .input-group-text {
      height: 31px;
      font-size: 0.875rem;
    }

    .btn {
      height: 31px;
      padding: 0 10px;
    }
  }
}

.table {
  th {
    background-color: #f8fafc;
    color: #64748b;
    font-weight: 600;
    border-bottom: 2px solid #e2e8f0;
    font-size: 0.875rem;
  }

  td {
    font-size: 0.875rem;
    vertical-align: middle;
  }

  tbody tr:hover {
    background-color: #f8fafc;
  }
}

.chart-container {
  position: relative;
  height: 250px;
  margin-top: 20px;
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
