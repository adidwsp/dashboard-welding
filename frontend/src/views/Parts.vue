<template>
  <div class="parts-view">
    <!-- Page Header -->
    <div class="page-header mb-4">
      <h2 class="page-title">Master Part Number</h2>
      <p class="page-subtitle">Daftar part number untuk setiap line welding</p>
    </div>

    <!-- Parts Filter -->
    <div class="card mb-4">
      <div class="card-body">
        <div class="row g-3 align-items-center">
          <div class="col-md-4">
            <label class="form-label">Filter Berdasarkan Line</label>
            <select
              class="form-select"
              v-model="selectedLineId"
              @change="filterParts"
            >
              <option value="">Semua Line</option>
              <option v-for="line in lines" :value="line.id" :key="line.id">
                {{ line.nama_line }} ({{ line.kategori }})
              </option>
            </select>
          </div>

          <div class="col-md-4">
            <label class="form-label">Cari Part Number</label>
            <input
              type="text"
              class="form-control"
              v-model="searchQuery"
              placeholder="Masukkan part number..."
              @input="filterParts"
            />
          </div>

          <div class="col-md-4">
            <label class="form-label">&nbsp;</label>
            <button class="btn btn-outline-primary w-100" @click="exportParts">
              <i class="bi bi-download me-2"></i>
              Export Data
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Parts Summary -->
    <div class="row mb-4">
      <div class="col-md-3 col-sm-6 mb-3">
        <div class="summary-card">
          <div class="summary-icon bg-primary">
            <i class="bi bi-box"></i>
          </div>
          <div class="summary-details">
            <div class="summary-value">{{ filteredParts.length }}</div>
            <div class="summary-label">Total Part Number</div>
          </div>
        </div>
      </div>

      <div class="col-md-3 col-sm-6 mb-3">
        <div class="summary-card">
          <div class="summary-icon bg-success">
            <i class="bi bi-diagram-3"></i>
          </div>
          <div class="summary-details">
            <div class="summary-value">{{ uniqueLines.length }}</div>
            <div class="summary-label">Line Aktif</div>
          </div>
        </div>
      </div>

      <div class="col-md-3 col-sm-6 mb-3">
        <div class="summary-card">
          <div class="summary-icon bg-warning">
            <i class="bi bi-box-seam"></i>
          </div>
          <div class="summary-details">
            <div class="summary-value">{{ avgPacking }}</div>
            <div class="summary-label">Rata-rata Packing</div>
          </div>
        </div>
      </div>

      <div class="col-md-3 col-sm-6 mb-3">
        <div class="summary-card">
          <div class="summary-icon bg-info">
            <i class="bi bi-speedometer2"></i>
          </div>
          <div class="summary-details">
            <div class="summary-value">{{ formatNumber(totalCapacity) }}</div>
            <div class="summary-label">Kapasitas Total/hari</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Parts Table -->
    <div class="card">
      <div class="card-header">
        <h5 class="mb-0">Daftar Part Number</h5>
        <div class="card-actions">
          <small class="text-muted">
            Menampilkan {{ filteredParts.length }} dari {{ parts.length }} part
          </small>
        </div>
      </div>
      <div class="card-body">
        <div class="table-responsive">
          <table class="table table-hover">
            <thead>
              <tr>
                <th>#</th>
                <th>Part Number</th>
                <th>Line</th>
                <th>Kategori</th>
                <th>Packing Standard</th>
                <th>Target Harian</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(part, index) in filteredParts" :key="part.id">
                <td>{{ index + 1 }}</td>
                <td>
                  <strong>{{ part.part_no }}</strong>
                </td>
                <td>
                  <span class="badge bg-primary">{{ part.nama_line }}</span>
                </td>
                <td>{{ part.kode_line }}</td>
                <td>
                  <span class="badge bg-info">
                    {{ part.packing_std }} unit/box
                  </span>
                </td>
                <td>{{ getLineTarget(part.line_id) }} unit/hari</td>
                <td>
                  <span class="badge bg-success">
                    <i class="bi bi-check me-1"></i>Aktif
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Empty State -->
        <div v-if="filteredParts.length === 0" class="text-center py-5">
          <i class="bi bi-box text-muted" style="font-size: 3rem"></i>
          <h5 class="mt-3">Tidak ada data</h5>
          <p class="text-muted">Coba gunakan filter yang berbeda</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapState } from "vuex";
import { formatNumber } from "@/utils/helpers";

export default {
  name: "PartsView",
  data() {
    return {
      selectedLineId: "",
      searchQuery: "",
      filteredParts: [],
    };
  },
  computed: {
    ...mapState("lines", ["lines", "parts"]),

    uniqueLines() {
      const lineIds = [
        ...new Set(this.filteredParts.map((part) => part.line_id)),
      ];
      return lineIds
        .map((id) => this.lines.find((line) => line.id === id))
        .filter(Boolean);
    },

    avgPacking() {
      if (this.filteredParts.length === 0) return 0;
      const sum = this.filteredParts.reduce(
        (acc, part) => acc + part.packing_std,
        0
      );
      return Math.round(sum / this.filteredParts.length);
    },

    totalCapacity() {
      return this.uniqueLines.reduce(
        (acc, line) => acc + (line.target_harian || 0),
        0
      );
    },
  },
  watch: {
    parts: {
      immediate: true,
      handler() {
        this.filterParts();
      },
    },
  },
  created() {
    this.$emit("update-title", "Master Part Number");
  },
  methods: {
    formatNumber,

    getLineTarget(lineId) {
      const line = this.lines.find((l) => l.id === lineId);
      return line ? line.target_harian : 0;
    },

    filterParts() {
      let filtered = [...this.parts];

      // Filter by line
      if (this.selectedLineId) {
        filtered = filtered.filter(
          (part) => part.line_id == this.selectedLineId
        );
      }

      // Filter by search query
      if (this.searchQuery) {
        const query = this.searchQuery.toLowerCase();
        filtered = filtered.filter(
          (part) =>
            part.part_no.toLowerCase().includes(query) ||
            (part.nama_line && part.nama_line.toLowerCase().includes(query))
        );
      }

      this.filteredParts = filtered;
    },

    exportParts() {
      const exportData = this.filteredParts.map((part) => ({
        "Part Number": part.part_no,
        Line: part.nama_line,
        Kategori: part.kode_line,
        "Packing Standard": `${part.packing_std} unit/box`,
        "Target Harian": `${this.getLineTarget(part.line_id)} unit/hari`,
        Status: "Aktif",
      }));

      const filename = `part-number-${
        new Date().toISOString().split("T")[0]
      }.csv`;

      // In a real implementation, use a CSV export utility
      console.log("Export data:", exportData);
      this.$notify({
        type: "info",
        title: "Ekspor",
        text: `Data ${filename} siap diunduh`,
      });
    },
  },
};
</script>

<style lang="scss" scoped>
.parts-view {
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

.btn-outline-primary {
  border: 1px solid #3b82f6;
  color: #3b82f6;

  &:hover {
    background-color: #3b82f6;
    color: white;
  }
}

.summary-card {
  display: flex;
  align-items: center;
  gap: 15px;
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  height: 100%;
}

.summary-icon {
  width: 50px;
  height: 50px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  color: white;
}

.summary-details {
  flex: 1;
}

.summary-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1e293b;
  line-height: 1;
}

.summary-label {
  font-size: 0.75rem;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-top: 5px;
}

.table {
  th {
    background-color: #f8fafc;
    color: #64748b;
    font-weight: 600;
    border-bottom: 2px solid #e2e8f0;
    font-size: 0.875rem;
    padding: 12px 15px;
  }

  td {
    padding: 12px 15px;
    font-size: 0.875rem;
    vertical-align: middle;
  }

  tbody tr:hover {
    background-color: #f8fafc;
  }
}

.badge {
  padding: 5px 10px;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 600;

  &.bg-primary {
    background-color: rgba(59, 130, 246, 0.1) !important;
    color: #1e40af;
  }

  &.bg-info {
    background-color: rgba(6, 182, 212, 0.1) !important;
    color: #0e7490;
  }

  &.bg-success {
    background-color: rgba(16, 185, 129, 0.1) !important;
    color: #065f46;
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
