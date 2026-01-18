export const formatNumber = (num) => {
  if (num === null || num === undefined || isNaN(num)) return "0";
  return new Intl.NumberFormat("id-ID").format(num);
};

export const formatDate = (dateString, options = {}) => {
  if (!dateString) return "-";
  const date = new Date(dateString);
  const defaultOptions = {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  };
  return date.toLocaleDateString("id-ID", { ...defaultOptions, ...options });
};

export const formatTime = (dateString) => {
  if (!dateString) return "-";
  const date = new Date(dateString);
  return date.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const formatPercentage = (num, decimals = 1) => {
  if (num === null || num === undefined || isNaN(num)) return "0%";
  return `${parseFloat(num).toFixed(decimals)}%`;
};

export const getAchievementClass = (percentage) => {
  if (percentage >= 95) return "success";
  if (percentage >= 85) return "primary";
  if (percentage >= 70) return "warning";
  return "danger";
};

export const getAchievementBadgeClass = (percentage) => {
  if (percentage >= 95) return "badge-excellent";
  if (percentage >= 85) return "badge-good";
  if (percentage >= 70) return "badge-warning";
  return "badge-danger";
};

export const getAchievementColor = (percentage) => {
  if (percentage >= 95) return "#10b981";
  if (percentage >= 85) return "#3b82f6";
  if (percentage >= 70) return "#f59e0b";
  return "#ef4444";
};

export const getAchievementStatus = (percentage) => {
  if (percentage >= 95) return "Excellent";
  if (percentage >= 85) return "Good";
  if (percentage >= 70) return "Warning";
  return "Critical";
};

export const getWeekNumber = (date = new Date()) => {
  const d = new Date(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
  );
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
};

export const generateWeekOptions = (year) => {
  const currentYear = new Date().getFullYear();
  const currentWeek = getWeekNumber();
  const maxWeeks = year === currentYear ? currentWeek : 52;
  return Array.from({ length: maxWeeks }, (_, i) => i + 1);
};

export const generateYearOptions = (startYear = 2024) => {
  const currentYear = new Date().getFullYear();
  const years = [];
  for (let year = startYear; year <= currentYear; year++) {
    years.push(year);
  }
  return years.reverse();
};

export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

export const exportToCSV = (data, filename) => {
  if (!data || data.length === 0) return;

  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(","),
    ...data.map((row) =>
      headers
        .map((header) => {
          const cell = row[header];
          return typeof cell === "string"
            ? `"${cell.replace(/"/g, '""')}"`
            : cell;
        })
        .join(",")
    ),
  ].join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");

  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};

export const calculateRecoveryDays = (backlog, dailyTarget) => {
  if (backlog <= 0 || dailyTarget <= 0) return 0;
  return Math.ceil(backlog / dailyTarget);
};

export default {
  formatNumber,
  formatDate,
  formatTime,
  formatPercentage,
  getAchievementClass,
  getAchievementColor,
  getAchievementStatus,
  getWeekNumber,
  generateWeekOptions,
  generateYearOptions,
  debounce,
  exportToCSV,
  calculateRecoveryDays,
};
