export const LINE_TARGETS = {
  WSS_ADM: { daily: 400, perShift: 200 },
  SA_ADM: { daily: 400, perShift: 200 },
  WSS_MKM: { daily: 120, perShift: 60 },
  SA_HMMI: { daily: 120, perShift: 60 },
};

export const ACHIEVEMENT_THRESHOLDS = {
  EXCELLENT: 95,
  GOOD: 85,
  WARNING: 70,
  CRITICAL: 0,
};

export const RECOVERY_RECOMMENDATIONS = {
  EXCELLENT: "Tidak perlu recovery",
  GOOD: "Monitor produksi",
  WARNING: "Perlu evaluasi",
  CRITICAL: "Reco weekend + 2 shift",
};

export const SHIFT_OPTIONS = [
  { value: "Shift 1", label: "Shift 1 (06:00 - 14:00)" },
  { value: "Shift 2", label: "Shift 2 (14:00 - 22:00)" },
  { value: "Shift 3", label: "Shift 3 (22:00 - 06:00)" },
];

export const MONTHS = [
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
];
