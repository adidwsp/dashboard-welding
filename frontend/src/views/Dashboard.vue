<template>
  <div class="input-data-view">
    <!-- Page Header -->
    <div class="page-header mb-4">
      <h2 class="page-title">Input Data Produksi Harian</h2>
      <p class="page-subtitle">
        Masukkan data produksi harian untuk setiap line welding
      </p>
    </div>

    <!-- Input Form -->
    <div class="card mb-4">
      <div class="card-header">
        <h5 class="mb-0">Form Input Produksi</h5>
      </div>
      <div class="card-body">
        <form @submit.prevent="handleSubmit">
          <div class="row g-3 mb-4">
            <div class="col-md-3">
              <label class="form-label">Tanggal Produksi</label>
              <input
                type="date"
                class="form-control"
                v-model="form.tanggal"
                :max="maxDate"
                required
              />
            </div>

            <div class="col-md-3">
              <label class="form-label">Line Welding</label>
              <select
                class="form-control"
                v-model="form.line_id"
                @change="onLineChange"
                required
              >
                <option value="">Pilih Line</option>
                <option v-for="line in lines" :value="line.id" :key="line.id">
                  {{ line.nama_line }} ({{ line.kategori }})
                </option>
              </select>
            </div>

            <div class="col-md-3">
              <label class="form-label">Shift</label>
              <select class="form-control" v-model="form.shift" required>
                <option value="Shift 1">Shift 1 (06:00 - 14:00)</option>
                <option value="Shift 2">Shift 2 (14:00 - 22:00)</option>
                <option value="Shift 3">Shift 3 (22:00 - 06:00)</option>
              </select>
            </div>

            <div class="col-md-3">
              <label class="form-label">Operator</label>
              <input
                type="text"
                class="form-control"
                v-model="form.operator_name"
                placeholder="Nama Operator"
              />
            </div>
          </div>

          <div class="row g-3 mb-4">
            <div class="col-md-4">
              <label class="form-label">Target Produksi</label>
              <div class="input-group">
                <input
                  type="number"
                  class="form-control"
                  v-model="form.target_qty"
                  min="0"
                  step="1"
                  required
                />
                <span class="input-group-text">unit</span>
              </div>
              <small class="text-muted">
                Target standar: {{ selectedLineTarget }} unit/shift
              </small>
            </div>

            <div class="col-md-4">
              <label class="form-label">Aktual Produksi</label>
              <div class="input-group">
                <input
                  type="number"
                  class="form-control"
                  v-model="form.actual_qty"
                  min="0"
                  step="1"
                  required
                />
                <span class="input-group-text">unit</span>
              </div>
              <div class="mt-2">
                <span :class="achievementClass">
                  <i class="bi" :class="achievementIcon"></i>
                  Achievement: {{ calculateAchievement() }}%
                </span>
              </div>
            </div>

            <div class="col-md-4">
              <label class="form-label">Downtime</label>
              <div class="input-group">
                <input
                  type="number"
                  class="form-control"
                  v-model="form.downtime"
                  min="0"
                  max="24"
                  step="0.1"
                />
                <span class="input-group-text">jam</span>
              </div>
              <small class="text-muted">Maksimal 24 jam</small>
            </div>
          </div>

          <!-- Line Information -->
          <div
            class="alert alert-info"
            v-if="selectedLine && selectedLineParts.length > 0"
          >
            <i class="bi bi-info-circle me-2"></i>
            <strong>Informasi Line:</strong>
            {{ selectedLine.nama_line }} memiliki
            {{ selectedLineParts.length }} part number dengan packing standard
            20 unit/box.
          </div>

          <!-- Form Actions -->
          <div class="d-flex justify-content-between mt-4">
            <button
              type="button"
              class="btn btn-secondary"
              @click="$router.push('/dashboard')"
            >
              <i class="bi bi-arrow-left me-2"></i>
              Kembali ke Dashboard
            </button>

            <div>
              <button
                type="button"
                class="btn btn-outline-secondary me-2"
                @click="resetForm"
              >
                <i class="bi bi-arrow-clockwise me-2"></i>
                Reset
              </button>

              <button
                type="submit"
                class="btn btn-primary"
                :disabled="isSubmitting"
              >
                <i
                  class="bi me-2"
                  :class="isSubmitting ? 'bi-arrow-clockwise spin' : 'bi-save'"
                >
                </i>
                {{ isSubmitting ? "Menyimpan..." : "Simpan Data" }}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>

    <!-- Recent Productions -->
    <div class="card">
      <div class="card-header">
        <h5 class="mb-0">Data Input Terakhir</h5>
      </div>
      <div class="card-body">
        <div class="table-responsive">
          <table class="table table-sm table-hover">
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
                <th>Waktu</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in recentProductions" :key="item.id">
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
                <td>{{ formatTime(item.created_at) }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="text-center mt-3" v-if="recentProductions.length === 0">
          <i class="bi bi-inbox text-muted" style="font-size: 3rem"></i>
          <p class="text-muted mt-2">Belum ada data produksi</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapState, mapActions } from "vuex";
import {
  formatNumber,
  formatDate,
  formatTime,
  formatPercentage,
  getAchievementClass,
} from "@/utils/helpers";

export default {
  name: "InputDataView",
  data() {
    const today = new Date().toISOString().split("T")[0];

    return {
      form: {
        line_id: "",
        tanggal: today,
        shift: "Shift 1",
        target_qty: 0,
        actual_qty: 0,
        downtime: 0,
        operator_name: "",
      },
      selectedLine: null,
      selectedLineParts: [],
      isSubmitting: false,
      maxDate: today,
    };
  },
  computed: {
    ...mapState("lines", ["lines", "parts"]),
    ...mapState("production", ["recentProductions"]),

    selectedLineTarget() {
      return this.selectedLine ? this.selectedLine.target_harian_per_shift : 0;
    },

    achievementClass() {
      const achievement = this.calculateAchievement();
      if (achievement >= 95) return "text-success fw-bold";
      if (achievement >= 85) return "text-primary fw-bold";
      if (achievement >= 70) return "text-warning fw-bold";
      return "text-danger fw-bold";
    },

    achievementIcon() {
      const achievement = this.calculateAchievement();
      if (achievement >= 95) return "bi-check-circle-fill";
      if (achievement >= 85) return "bi-check-circle";
      if (achievement >= 70) return "bi-exclamation-circle";
      return "bi-x-circle";
    },
  },
  created() {
    this.$emit("update-title", "Input Data Produksi");
  },
  methods: {
    ...mapActions("production", ["saveProduction", "loadRecentProductions"]),
    ...mapActions("lines", ["loadPartsByLine"]),

    formatNumber,
    formatDate,
    formatTime,
    formatPercentage,
    getAchievementClass,

    calculateAchievement() {
      if (!this.form.target_qty || this.form.target_qty === 0) return 0;
      return ((this.form.actual_qty / this.form.target_qty) * 100).toFixed(1);
    },

    async onLineChange() {
      if (this.form.line_id) {
        this.selectedLine = this.lines.find(
          (line) => line.id === this.form.line_id
        );

        if (this.selectedLine) {
          this.form.target_qty = this.selectedLine.target_harian_per_shift;

          // Load parts for this line
          try {
            this.selectedLineParts = await this.loadPartsByLine(
              this.form.line_id
            );
          } catch (error) {
            console.error("Error loading parts:", error);
          }
        }
      } else {
        this.selectedLine = null;
        this.selectedLineParts = [];
        this.form.target_qty = 0;
      }
    },

    getLineName(lineId) {
      const line = this.lines.find((l) => l.id === lineId);
      return line ? line.nama_line : "-";
    },

    async handleSubmit() {
      // Validation
      if (!this.validateForm()) return;

      this.isSubmitting = true;

      try {
        const productionData = {
          ...this.form,
          target_qty: parseInt(this.form.target_qty),
          actual_qty: parseInt(this.form.actual_qty),
          downtime: parseFloat(this.form.downtime) || 0,
        };

        const result = await this.saveProduction(productionData);

        if (result.success) {
          this.$notify({
            type: "success",
            title: "Sukses",
            text: result.message,
          });

          this.resetForm();
          await this.loadRecentProductions();
        }
      } catch (error) {
        this.$notify({
          type: "error",
          title: "Gagal",
          text: error.message || "Gagal menyimpan data",
        });
      } finally {
        this.isSubmitting = false;
      }
    },

    validateForm() {
      if (!this.form.line_id) {
        this.$notify({
          type: "warning",
          title: "Perhatian",
          text: "Harap pilih line welding",
        });
        return false;
      }

      if (!this.form.tanggal) {
        this.$notify({
          type: "warning",
          title: "Perhatian",
          text: "Harap isi tanggal produksi",
        });
        return false;
      }

      if (this.form.target_qty <= 0) {
        this.$notify({
          type: "warning",
          title: "Perhatian",
          text: "Target produksi harus lebih dari 0",
        });
        return false;
      }

      if (this.form.actual_qty < 0) {
        this.$notify({
          type: "warning",
          title: "Perhatian",
          text: "Aktual produksi tidak boleh negatif",
        });
        return false;
      }

      if (this.form.downtime < 0 || this.form.downtime > 24) {
        this.$notify({
          type: "warning",
          title: "Perhatian",
          text: "Downtime harus antara 0-24 jam",
        });
        return false;
      }

      return true;
    },

    resetForm() {
      this.form = {
        line_id: "",
        tanggal: new Date().toISOString().split("T")[0],
        shift: "Shift 1",
        target_qty: 0,
        actual_qty: 0,
        downtime: 0,
        operator_name: "",
      };
      this.selectedLine = null;
      this.selectedLineParts = [];
    },
  },
};
</script>

<style lang="scss" scoped>
.input-data-view {
  animation: fadeIn 0.5s ease-out;
}

.form-label {
  font-weight: 500;
  color: #475569;
  margin-bottom: 5px;
}

.form-control,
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

.input-group {
  .form-control {
    border-right: none;
  }

  .input-group-text {
    background-color: #f8fafc;
    border: 1px solid #cbd5e1;
    border-left: none;
    color: #64748b;
  }
}

.btn {
  border-radius: 8px;
  padding: 10px 20px;
  font-weight: 500;

  i {
    font-size: 1rem;
  }
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;

  &:hover {
    background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
  }
}

.btn-secondary {
  background-color: #64748b;
  border: none;

  &:hover {
    background-color: #475569;
  }
}

.alert {
  border-radius: 8px;
  border: none;
  padding: 15px 20px;

  &.alert-info {
    background-color: rgba(59, 130, 246, 0.1);
    color: #1e40af;

    i {
      color: #3b82f6;
    }
  }
}

.table {
  border-collapse: separate;
  border-spacing: 0;

  th {
    background-color: #f8fafc;
    color: #64748b;
    font-weight: 600;
    border-bottom: 2px solid #e2e8f0;
    padding: 12px 15px;
    font-size: 0.875rem;
  }

  td {
    padding: 12px 15px;
    font-size: 0.875rem;
    vertical-align: middle;
  }

  tbody tr {
    transition: background-color 0.2s;

    &:hover {
      background-color: #f8fafc;
    }
  }
}

.bi.spin {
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
