<template>
  <div class="recovery-card" :class="cardClass">
    <div class="recovery-header">
      <div class="recovery-title">
        <h6 class="mb-0">{{ lineData.nama_line }}</h6>
        <small class="text-muted">{{ lineData.kategori }}</small>
      </div>
      <div class="recovery-icon" :class="iconClass">
        <i :class="icon"></i>
      </div>
    </div>

    <div class="recovery-content">
      <div class="recovery-metric">
        <div class="metric-label">Achievement</div>
        <div class="metric-value" :class="textClass">
          {{ formatPercentage(lineData.achievement_rate) }}
        </div>
      </div>

      <div class="recovery-details">
        <div class="detail-item">
          <span class="detail-label">Backlog:</span>
          <span class="detail-value"
            >{{ formatNumber(lineData.backlog_qty || 0) }} unit</span
          >
        </div>

        <div class="detail-item">
          <span class="detail-label">Downtime:</span>
          <span class="detail-value"
            >{{ lineData.total_downtime.toFixed(1) }} jam</span
          >
        </div>

        <div class="detail-item">
          <span class="detail-label">Recovery Days:</span>
          <span class="detail-value">
            {{
              calculateRecoveryDays(
                lineData.backlog_qty,
                lineData.target_harian
              )
            }}
            hari
          </span>
        </div>
      </div>

      <div class="recovery-recommendation">
        <div class="recommendation-label">Rekomendasi:</div>
        <div class="recommendation-text">{{ getRecommendation() }}</div>
      </div>
    </div>

    <div class="recovery-actions" v-if="showActions">
      <button
        class="btn btn-sm btn-outline-primary"
        @click="$emit('plan-recovery')"
      >
        <i class="bi bi-calendar-plus me-1"></i>
        Rencanakan Recovery
      </button>
    </div>
  </div>
</template>

<script>
import {
  formatNumber,
  formatPercentage,
  calculateRecoveryDays,
} from "@/utils/helpers";

export default {
  name: "RecoveryCard",
  props: {
    lineData: {
      type: Object,
      required: true,
    },
    showActions: {
      type: Boolean,
      default: true,
    },
  },
  computed: {
    cardClass() {
      const achievement = this.lineData.achievement_rate;
      if (achievement < 70) return "critical";
      if (achievement < 85) return "warning";
      return "normal";
    },

    iconClass() {
      return this.cardClass;
    },

    textClass() {
      return `text-${this.cardClass}`;
    },

    icon() {
      switch (this.cardClass) {
        case "critical":
          return "bi-exclamation-triangle-fill";
        case "warning":
          return "bi-exclamation-circle-fill";
        default:
          return "bi-check-circle-fill";
      }
    },
  },
  methods: {
    formatNumber,
    formatPercentage,
    calculateRecoveryDays,

    getRecommendation() {
      const achievement = this.lineData.achievement_rate;
      const backlog = this.lineData.backlog_qty || 0;
      const dailyTarget = this.lineData.target_harian || 400;

      if (achievement < 70 && backlog > dailyTarget * 2) {
        return "RECOVERY WEEKEND + 2 SHIFT (Prioritas Tinggi)";
      } else if (achievement < 70) {
        return "RECOVERY WEEKEND (Sabtu-Minggu)";
      } else if (achievement < 85 && backlog > dailyTarget) {
        return "MONITOR KETAT - Siapkan rencana recovery";
      } else if (achievement < 85) {
        return "EVALUASI PROSES - Cari akar masalah";
      } else {
        return "NORMAL - Pertahankan performa";
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.recovery-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  border: 1px solid #e2e8f0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: all 0.3s;
  height: 100%;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
  }

  &.critical {
    border-left: 4px solid #ef4444;
  }

  &.warning {
    border-left: 4px solid #f59e0b;
  }

  &.normal {
    border-left: 4px solid #10b981;
  }
}

.recovery-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 15px;
  padding-bottom: 15px;
  border-bottom: 1px solid #e2e8f0;
}

.recovery-title {
  h6 {
    margin: 0;
    font-weight: 600;
    color: #1e293b;
  }

  small {
    font-size: 0.75rem;
    color: #64748b;
  }
}

.recovery-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;

  &.critical {
    background-color: rgba(239, 68, 68, 0.1);
    color: #ef4444;
  }

  &.warning {
    background-color: rgba(245, 158, 11, 0.1);
    color: #f59e0b;
  }

  &.normal {
    background-color: rgba(16, 185, 129, 0.1);
    color: #10b981;
  }
}

.recovery-content {
  .recovery-metric {
    text-align: center;
    margin-bottom: 15px;

    .metric-label {
      font-size: 0.75rem;
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 5px;
    }

    .metric-value {
      font-size: 1.5rem;
      font-weight: 700;

      &.text-critical {
        color: #ef4444;
      }

      &.text-warning {
        color: #f59e0b;
      }

      &.text-normal {
        color: #10b981;
      }
    }
  }
}

.recovery-details {
  margin-bottom: 15px;

  .detail-item {
    display: flex;
    justify-content: space-between;
    margin-bottom: 8px;
    font-size: 0.875rem;

    &:last-child {
      margin-bottom: 0;
    }

    .detail-label {
      color: #64748b;
    }

    .detail-value {
      font-weight: 500;
      color: #1e293b;
    }
  }
}

.recovery-recommendation {
  background-color: #f8fafc;
  border-radius: 8px;
  padding: 12px;
  margin-top: 15px;

  .recommendation-label {
    font-size: 0.75rem;
    color: #64748b;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin-bottom: 5px;
  }

  .recommendation-text {
    font-size: 0.875rem;
    font-weight: 600;
    color: #1e293b;
    line-height: 1.4;
  }
}

.recovery-actions {
  margin-top: 15px;
  padding-top: 15px;
  border-top: 1px solid #e2e8f0;

  .btn {
    width: 100%;
    border-radius: 6px;
    padding: 8px 12px;
    font-size: 0.875rem;

    i {
      font-size: 0.875rem;
    }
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
