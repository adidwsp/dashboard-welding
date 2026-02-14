<template>
  <div class="performance-table">
    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
    </div>

    <div v-else-if="!data || data.length === 0" class="text-center py-5">
      <i class="bi bi-table text-muted" style="font-size: 3rem"></i>
      <p class="text-muted mt-2">Tidak ada data performance</p>
    </div>

    <div v-else>
      <table class="table table-hover">
        <thead>
          <tr>
            <th>Line</th>
            <th>Kategori</th>
            <th>Target</th>
            <th>Aktual</th>
            <th>Achievement</th>
            <th>Downtime</th>
            <th>Status</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="line in data" :key="line.line_id">
            <td>
              <div class="line-info">
                <div class="line-name">{{ line.nama_line }}</div>
                <div class="line-code">{{ line.kode_line }}</div>
              </div>
            </td>
            <td>{{ line.kategori }}</td>
            <td>
              <div class="number-cell">
                {{ formatNumber(line.total_target) }}
                <div class="cell-subtext">unit</div>
              </div>
            </td>
            <td>
              <div class="number-cell">
                {{ formatNumber(line.total_actual) }}
                <div class="cell-subtext">unit</div>
              </div>
            </td>
            <td>
              <div class="achievement-cell">
                <div class="progress-wrapper">
                  <div class="progress" style="height: 8px">
                    <div
                      class="progress-bar"
                      :class="getAchievementClass(line.achievement_rate)"
                      :style="{
                        width: Math.min(line.achievement_rate, 100) + '%',
                      }"
                    ></div>
                  </div>
                  <div class="achievement-value">
                    {{ formatPercentage(line.achievement_rate) }}
                  </div>
                </div>
              </div>
            </td>
            <td>
              <div class="downtime-cell">
                <i class="bi bi-clock-history me-1"></i>
                {{ line.total_downtime.toFixed(1) }} jam
              </div>
            </td>
            <td>
              <span
                class="status-badge"
                :class="getStatusClass(line.achievement_rate)"
              >
                <i :class="getStatusIcon(line.achievement_rate)"></i>
                {{ getStatusText(line.achievement_rate) }}
              </span>
            </td>
            <td>
              <button
                class="btn btn-sm btn-outline-primary"
                @click="$emit('view-detail', line.line_id)"
                title="Lihat Detail"
              >
                <i class="bi bi-eye"></i>
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script>
import {
  formatNumber,
  formatPercentage,
  getAchievementClass,
} from "@/utils/helpers";

export default {
  name: "PerformanceTable",
  props: {
    data: {
      type: Array,
      default: () => [],
    },
    loading: {
      type: Boolean,
      default: false,
    },
  },
  methods: {
    formatNumber,
    formatPercentage,
    getAchievementClass,

    getStatusClass(achievement) {
      if (achievement >= 95) return "status-excellent";
      if (achievement >= 85) return "status-good";
      if (achievement >= 70) return "status-warning";
      return "status-danger";
    },

    getStatusIcon(achievement) {
      if (achievement >= 95) return "bi-check-circle-fill";
      if (achievement >= 85) return "bi-check-circle";
      if (achievement >= 70) return "bi-exclamation-circle";
      return "bi-x-circle";
    },

    getStatusText(achievement) {
      if (achievement >= 95) return "Excellent";
      if (achievement >= 85) return "Good";
      if (achievement >= 70) return "Warning";
      return "Critical";
    },
  },
};
</script>

<style lang="scss" scoped>
.performance-table {
  .table {
    border-collapse: separate;
    border-spacing: 0;

    th {
      background-color: #f8fafc;
      color: #64748b;
      font-weight: 600;
      border-bottom: 2px solid #e2e8f0;
      font-size: 0.875rem;
      padding: 12px 15px;
      white-space: nowrap;
    }

    td {
      padding: 12px 15px;
      font-size: 0.875rem;
      vertical-align: middle;
      border-bottom: 1px solid #e2e8f0;
    }

    tbody tr {
      transition: background-color 0.2s;

      &:hover {
        background-color: #f8fafc;
      }

      &:last-child td {
        border-bottom: none;
      }
    }
  }
}

.line-info {
  .line-name {
    font-weight: 600;
    color: #1e293b;
  }

  .line-code {
    font-size: 0.75rem;
    color: #64748b;
  }
}

.number-cell {
  .cell-subtext {
    font-size: 0.75rem;
    color: #94a3b8;
    margin-top: 2px;
  }
}

.achievement-cell {
  min-width: 150px;
}

.progress-wrapper {
  display: flex;
  align-items: center;
  gap: 10px;

  .progress {
    flex: 1;
    background-color: #e2e8f0;
    border-radius: 4px;
    overflow: hidden;
  }

  .achievement-value {
    font-weight: 600;
    min-width: 50px;
    text-align: right;
  }
}

.downtime-cell {
  display: flex;
  align-items: center;
  color: #f59e0b;

  i {
    font-size: 0.875rem;
  }
}

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;

  i {
    font-size: 0.875rem;
  }

  &.status-excellent {
    background-color: rgba(16, 185, 129, 0.1);
    color: #065f46;
  }

  &.status-good {
    background-color: rgba(59, 130, 246, 0.1);
    color: #1e40af;
  }

  &.status-warning {
    background-color: rgba(245, 158, 11, 0.1);
    color: #92400e;
  }

  &.status-danger {
    background-color: rgba(239, 68, 68, 0.1);
    color: #991b1b;
  }
}

.btn {
  border-radius: 6px;
  padding: 5px 10px;

  i {
    font-size: 0.875rem;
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
</style>
