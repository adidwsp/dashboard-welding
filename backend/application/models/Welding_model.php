<?php
defined('BASEPATH') or exit('No direct script access allowed');

class Welding_model extends CI_Model
{

    public function __construct()
    {
        parent::__construct();
    }

    // Ambil semua data line welding
    public function get_all_lines()
    {
        return $this->db->get('welding_lines')->result_array();
    }

    // Ambil data part number per line
    public function get_parts_by_line($line_id)
    {
        $this->db->where('line_id', $line_id);
        return $this->db->get('part_numbers')->result_array();
    }

    // Ambil semua part number
    public function get_all_parts()
    {
        $this->db->select('pn.*, wl.nama_line, wl.kode_line');
        $this->db->from('part_numbers pn');
        $this->db->join('welding_lines wl', 'pn.line_id = wl.id');
        $this->db->order_by('wl.kode_line', 'ASC');
        $this->db->order_by('pn.part_no', 'ASC');
        return $this->db->get()->result_array();
    }

    // Hitung achievement per line per minggu (REVISI)
    public function get_weekly_achievement($week, $year)
    {
        $query = $this->db->query("
            SELECT 
                wl.id as line_id,
                wl.kode_line,
                wl.nama_line,
                wl.kategori,
                wl.target_harian,
                wl.target_harian_per_shift,
                COALESCE(SUM(wp.target_qty), 0) as total_target,
                COALESCE(SUM(wp.actual_qty), 0) as total_actual,
                COALESCE(SUM(wp.downtime), 0) as total_downtime,
                COUNT(DISTINCT wp.tanggal) as hari_kerja,
                CASE 
                    WHEN COALESCE(SUM(wp.target_qty), 0) = 0 THEN 0
                    ELSE (COALESCE(SUM(wp.actual_qty), 0) / COALESCE(SUM(wp.target_qty), 0)) * 100
                END as achievement_rate,
                -- Hitung backlog
                GREATEST(0, COALESCE(SUM(wp.target_qty), 0) - COALESCE(SUM(wp.actual_qty), 0)) as backlog_qty
            FROM welding_lines wl
            LEFT JOIN welding_productions wp ON wl.id = wp.line_id 
                AND WEEK(wp.tanggal, 1) = ? 
                AND YEAR(wp.tanggal) = ?
            WHERE wl.is_active = 1
            GROUP BY wl.id, wl.kode_line, wl.nama_line, wl.kategori, wl.target_harian
            ORDER BY wl.kode_line
        ", array($week, $year));

        return $query->result_array();
    }

    // Ambil data produksi harian untuk line tertentu
    public function get_daily_production_by_line($line_id, $start_date, $end_date)
    {
        $this->db->select('tanggal, shift, target_qty, actual_qty, downtime, 
                          (actual_qty / target_qty * 100) as achievement_rate,
                          operator_name');
        $this->db->from('welding_productions');
        $this->db->where('line_id', $line_id);
        $this->db->where('tanggal >=', $start_date);
        $this->db->where('tanggal <=', $end_date);
        $this->db->order_by('tanggal', 'ASC');
        $this->db->order_by('FIELD(shift, "Shift 1", "Shift 2", "Shift 3")');
        return $this->db->get()->result_array();
    }

    // Ambil data produksi harian untuk line tertentu
    // public function get_daily_productions($start_date, $end_date)
    // {
    //     $this->db->select('tanggal, shift, target_qty, actual_qty, downtime, 
    //                       (actual_qty / target_qty * 100) as achievement_rate,
    //                       operator_name');
    //     $this->db->from('welding_productions');
    //     $this->db->where('tanggal >=', $start_date);
    //     $this->db->where('tanggal <=', $end_date);
    //     $this->db->order_by('tanggal', 'ASC');
    //     $this->db->order_by('FIELD(shift, "Shift 1", "Shift 2", "Shift 3")');
    //     return $this->db->get()->result_array();
    // }
    public function get_daily_productions($start_date, $end_date)
    {
        $this->db->select('wp.*, wl.nama_line, wl.kode_line');
        $this->db->from('welding_productions wp');
        $this->db->join('welding_lines wl', 'wp.line_id = wl.id');
        $this->db->where('wp.tanggal >=', $start_date);
        $this->db->where('wp.tanggal <=', $end_date);
        $this->db->order_by('wp.tanggal', 'DESC');
        $this->db->order_by('wl.kode_line', 'ASC');
        $this->db->order_by('FIELD(wp.shift, "Shift 1", "Shift 2")');
        return $this->db->get()->result_array();
    }

    // Ambil data achievement bulanan (Desember 2025)
    public function get_monthly_achievement($month, $year)
    {
        $query = $this->db->query("
            SELECT 
                wl.id as line_id,
                wl.kode_line,
                wl.nama_line,
                wl.kategori,
                -- Total per bulan
                COALESCE(SUM(wp.target_qty), 0) as monthly_target,
                COALESCE(SUM(wp.actual_qty), 0) as monthly_actual,
                -- Average per hari
                COALESCE(AVG(wp.target_qty), 0) as avg_daily_target,
                COALESCE(AVG(wp.actual_qty), 0) as avg_daily_actual,
                -- Achievement
                CASE 
                    WHEN COALESCE(SUM(wp.target_qty), 0) = 0 THEN 0
                    ELSE (COALESCE(SUM(wp.actual_qty), 0) / COALESCE(SUM(wp.target_qty), 0)) * 100
                END as monthly_achievement,
                -- Statistics
                MIN(wp.actual_qty / wp.target_qty * 100) as min_achievement,
                MAX(wp.actual_qty / wp.target_qty * 100) as max_achievement,
                STD(wp.actual_qty / wp.target_qty * 100) as std_achievement
            FROM welding_lines wl
            LEFT JOIN welding_productions wp ON wl.id = wp.line_id 
                AND MONTH(wp.tanggal) = ? 
                AND YEAR(wp.tanggal) = ?
            WHERE wl.is_active = 1
            GROUP BY wl.id, wl.kode_line, wl.nama_line, wl.kategori
            ORDER BY monthly_achievement DESC
        ", array($month, $year));

        return $query->result_array();
    }

    // Simpan data produksi baru (REVISI)
    public function save_production($data)
    {
        // Validasi data
        if (!isset($data['line_id']) || !isset($data['tanggal']) || !isset($data['shift'])) {
            return false;
        }

        // Cek apakah data sudah ada
        $this->db->where('line_id', $data['line_id']);
        $this->db->where('tanggal', $data['tanggal']);
        $this->db->where('shift', $data['shift']);
        $existing = $this->db->get('welding_productions')->row();

        if ($existing) {
            // Update data yang sudah ada
            $this->db->where('id', $existing->id);
            return $this->db->update('welding_productions', $data);
        } else {
            // Insert data baru
            return $this->db->insert('welding_productions', $data);
        }
    }

    // Update data produksi
    public function update_production($id, $data)
    {
        $this->db->where('id', $id);
        return $this->db->update('welding_productions', $data);
    }

    // Delete data produksi
    public function delete_production($id)
    {
        $this->db->where('id', $id);
        return $this->db->delete('welding_productions');
    }

    // Get production by ID (jika belum ada)
    public function get_production_by_id($id)
    {
        $this->db->where('id', $id);
        $query = $this->db->get('welding_productions');
        return $query->row_array();
    }

    // Generate rekomendasi recovery otomatis
    public function generate_recovery_recommendation($week, $year)
    {
        // Ambil data achievement mingguan
        $achievements = $this->get_weekly_achievement($week, $year);

        $recommendations = [];
        foreach ($achievements as $achievement) {
            $rate = $achievement['achievement_rate'];
            $backlog = $achievement['backlog_qty'];

            // Logic rekomendasi berdasarkan achievement rate dan backlog
            if ($rate < 70 && $backlog > ($achievement['target_harian'] * 2)) {
                $recommendation = 'Recovery Weekend + 2 Shift';
            } elseif ($rate < 70) {
                $recommendation = 'Recovery Weekend';
            } elseif ($rate < 85 && $backlog > $achievement['target_harian']) {
                $recommendation = 'Warning - Monitor Closely';
            } elseif ($rate >= 85 && $rate < 95) {
                $recommendation = 'Normal';
            } elseif ($rate >= 95) {
                $recommendation = 'Excellent';
            } else {
                $recommendation = 'Normal';
            }

            // Simpan rekomendasi
            $rec_data = [
                'week_number' => $week,
                'year' => $year,
                'line_id' => $achievement['line_id'],
                'achievement_rate' => $rate,
                'recommendation' => $recommendation
            ];

            // Hapus rekomendasi lama untuk minggu yang sama
            $this->db->where('week_number', $week);
            $this->db->where('year', $year);
            $this->db->where('line_id', $achievement['line_id']);
            $this->db->delete('recovery_recommendations');

            // Simpan yang baru
            $this->db->insert('recovery_recommendations', $rec_data);

            $recommendations[] = $rec_data;
        }

        return $recommendations;
    }

    // Ambil trend achievement 8 minggu terakhir
    public function get_achievement_trend($line_id, $weeks = 8)
    {
        $current_week = date('W');
        $current_year = date('Y');

        $data = [];
        for ($i = $weeks - 1; $i >= 0; $i--) {
            $week = $current_week - $i;
            $year = $current_year;

            // Handle week overflow ke tahun sebelumnya
            if ($week < 1) {
                $week += 52;
                $year--;
            }

            $achievement = $this->get_weekly_achievement_single($line_id, $week, $year);
            $data[] = [
                'week' => $week,
                'year' => $year,
                'label' => "W{$week}",
                'achievement' => $achievement['achievement_rate'] ?: 0,
                'target' => $achievement['total_target'] ?: 0,
                'actual' => $achievement['total_actual'] ?: 0
            ];
        }

        return $data;
    }

    // Helper: Ambil achievement single line per minggu
    private function get_weekly_achievement_single($line_id, $week, $year)
    {
        $query = $this->db->query("
            SELECT 
                COALESCE(SUM(target_qty), 0) as total_target,
                COALESCE(SUM(actual_qty), 0) as total_actual,
                CASE 
                    WHEN COALESCE(SUM(target_qty), 0) = 0 THEN 0
                    ELSE (COALESCE(SUM(actual_qty), 0) / COALESCE(SUM(target_qty), 0)) * 100
                END as achievement_rate
            FROM welding_productions 
            WHERE line_id = ? 
                AND WEEK(tanggal, 1) = ? 
                AND YEAR(tanggal) = ?
        ", array($line_id, $week, $year));

        return $query->row_array();
    }

    // Ambil data untuk dashboard KPI
    public function get_dashboard_kpi($week = null, $year = null)
    {
        if (!$week) $week = date('W');
        if (!$year) $year = date('Y');

        $kpi = [];

        // 1. Achievement per line
        $kpi['lines'] = $this->get_weekly_achievement($week, $year);

        // 2. Total KPI
        $kpi['total'] = [
            'total_target' => 0,
            'total_actual' => 0,
            'total_downtime' => 0,
            'avg_achievement' => 0,
            'total_backlog' => 0
        ];

        foreach ($kpi['lines'] as $line) {
            $kpi['total']['total_target'] += $line['total_target'];
            $kpi['total']['total_actual'] += $line['total_actual'];
            $kpi['total']['total_downtime'] += $line['total_downtime'];
            $kpi['total']['total_backlog'] += $line['backlog_qty'];
        }

        if ($kpi['total']['total_target'] > 0) {
            $kpi['total']['avg_achievement'] =
                ($kpi['total']['total_actual'] / $kpi['total']['total_target']) * 100;
        }

        // 3. Rekomendasi recovery
        $kpi['recommendations'] = $this->generate_recovery_recommendation($week, $year);

        return $kpi;
    }

    // Ambil data produksi per part number (opsional untuk future development)
    public function get_production_by_part($part_no, $start_date, $end_date)
    {
        $this->db->select('pn.part_no, wl.nama_line, wp.*');
        $this->db->from('welding_productions wp');
        $this->db->join('welding_lines wl', 'wp.line_id = wl.id');
        $this->db->join('part_numbers pn', 'wl.id = pn.line_id');
        $this->db->where('pn.part_no', $part_no);
        $this->db->where('wp.tanggal >=', $start_date);
        $this->db->where('wp.tanggal <=', $end_date);
        $this->db->order_by('wp.tanggal', 'ASC');
        return $this->db->get()->result_array();
    }
}
