<template>
  <div class="achievement-chart">
    <div v-if="loading" class="chart-loading">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
    </div>

    <bar-chart
      v-else-if="chartType === 'bar' && chartData"
      :data="chartData"
      :options="chartOptions"
      :height="300"
    />

    <div v-else-if="!data || data.length === 0" class="chart-empty">
      <i class="bi bi-bar-chart text-muted" style="font-size: 3rem"></i>
      <p class="text-muted mt-2">Tidak ada data untuk ditampilkan</p>
    </div>
  </div>
</template>

<script>
import BarChart from "@/components/charts/BarChart.vue";
import { getAchievementColor } from "@/utils/helpers";

export default {
  name: "AchievementChart",
  components: {
    BarChart,
  },
  props: {
    data: {
      type: Array,
      default: () => [],
    },
    chartType: {
      type: String,
      default: "bar",
      validator: (value) => ["bar", "pie", "line"].includes(value),
    },
    loading: {
      type: Boolean,
      default: false,
    },
  },
  computed: {
    chartData() {
      if (!this.data || this.data.length === 0) return null;

      const labels = this.data.map((line) => line.nama_line);
      const achievements = this.data.map((line) => line.achievement_rate);
      const backgroundColors = this.data.map((line) =>
        getAchievementColor(line.achievement_rate)
      );

      return {
        labels: labels,
        datasets: [
          {
            label: "Achievement (%)",
            data: achievements,
            backgroundColor: backgroundColors,
            borderColor: "#ffffff",
            borderWidth: 2,
            borderRadius: 5,
            barPercentage: 0.7,
          },
        ],
      };
    },

    chartOptions() {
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
              font: {
                size: 11,
              },
            },
            grid: {
              drawBorder: false,
              color: "rgba(0, 0, 0, 0.05)",
            },
          },
          x: {
            grid: {
              display: false,
            },
            ticks: {
              font: {
                size: 11,
              },
            },
          },
        },
      };
    },
  },
};
</script>

<style lang="scss" scoped>
.achievement-chart {
  position: relative;
  height: 300px;
  width: 100%;
}

.chart-loading {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.8);
  z-index: 10;
}

.chart-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  text-align: center;

  i {
    opacity: 0.5;
  }

  p {
    font-size: 0.9rem;
  }
}
</style>
