<template>
  <div class="kpi-card" :class="type">
    <div class="kpi-content">
      <div class="kpi-icon">
        <i :class="icon"></i>
      </div>
      <div class="kpi-details">
        <div class="kpi-value">{{ formattedValue }}</div>
        <div class="kpi-label">{{ label }}</div>
        <div v-if="subtext" class="kpi-subtext">{{ subtext }}</div>
      </div>
    </div>
    <div v-if="trend" class="kpi-trend" :class="trend.direction">
      <i :class="trend.icon"></i>
      <span>{{ trend.value }}</span>
    </div>
  </div>
</template>

<script>
import { formatNumber, formatPercentage } from "@/utils/helpers";

export default {
  name: "KpiCard",
  props: {
    value: {
      type: [Number, String],
      default: 0,
    },
    label: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      default: "primary",
      validator: (value) =>
        ["primary", "success", "warning", "danger", "info"].includes(value),
    },
    icon: {
      type: String,
      default: "bi bi-bar-chart",
    },
    format: {
      type: String,
      default: "number", // 'number', 'percentage', 'currency'
    },
    subtext: {
      type: String,
      default: "",
    },
    trend: {
      type: Object,
      default: null,
    },
  },
  computed: {
    formattedValue() {
      switch (this.format) {
        case "percentage":
          return formatPercentage(this.value);
        case "currency":
          return `Rp ${formatNumber(this.value)}`;
        default:
          return formatNumber(this.value);
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.kpi-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  border-left: 4px solid;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: transform 0.3s, box-shadow 0.3s;
  height: 100%;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
  }

  &.primary {
    border-left-color: #3b82f6;

    .kpi-icon {
      background: rgba(59, 130, 246, 0.1);
      color: #3b82f6;
    }
  }

  &.success {
    border-left-color: #10b981;

    .kpi-icon {
      background: rgba(16, 185, 129, 0.1);
      color: #10b981;
    }
  }

  &.warning {
    border-left-color: #f59e0b;

    .kpi-icon {
      background: rgba(245, 158, 11, 0.1);
      color: #f59e0b;
    }
  }

  &.danger {
    border-left-color: #ef4444;

    .kpi-icon {
      background: rgba(239, 68, 68, 0.1);
      color: #ef4444;
    }
  }

  &.info {
    border-left-color: #06b6d4;

    .kpi-icon {
      background: rgba(6, 182, 212, 0.1);
      color: #06b6d4;
    }
  }
}

.kpi-content {
  display: flex;
  align-items: center;
  gap: 15px;
}

.kpi-icon {
  width: 50px;
  height: 50px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
}

.kpi-details {
  flex: 1;
}

.kpi-value {
  font-size: 1.75rem;
  font-weight: 700;
  color: #1e293b;
  line-height: 1.2;
}

.kpi-label {
  font-size: 0.875rem;
  color: #64748b;
  margin-top: 4px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.kpi-subtext {
  font-size: 0.75rem;
  color: #94a3b8;
  margin-top: 2px;
}

.kpi-trend {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 0.75rem;
  margin-top: 8px;

  &.up {
    color: #10b981;
  }

  &.down {
    color: #ef4444;
  }

  &.neutral {
    color: #64748b;
  }

  i {
    font-size: 0.875rem;
  }
}
</style>
