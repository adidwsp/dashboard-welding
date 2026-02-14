<?php
defined('BASEPATH') or exit('No direct script access allowed');

class Api extends CI_Controller
{

    public function __construct()
    {
        parent::__construct();
        $this->load->model('welding_model');

        // Enable CORS
        // header('Access-Control-Allow-Origin: *');
        // header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
        // header("Access-Control-Allow-Headers: Content-Type, Content-Length, Accept-Encoding, Authorization");


        header("Access-Control-Allow-Origin: http://localhost:5173");
        header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
        header("Access-Control-Allow-Headers: Content-Type, Authorization");


        // Handle preflight requests
        // if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        //     header("HTTP/1.1 200 OK");
        //     exit();
        // }
        if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
            http_response_code(200);
            exit;
        }
    }

    // API: Dashboard KPI
    public function dashboard_kpi()
    {
        $week = $this->input->get('week') ?: date('W');
        $year = $this->input->get('year') ?: date('Y');

        $data = $this->welding_model->get_dashboard_kpi($week, $year);
        $this->_json_response($data);
    }

    // API: Ambil semua line
    public function lines()
    {
        $data = $this->welding_model->get_all_lines();
        $this->_json_response($data);
    }

    // API: Ambil achievement mingguan
    public function weekly_achievement()
    {
        $week = $this->input->get('week') ?: date('W');
        $year = $this->input->get('year') ?: date('Y');

        $data = $this->welding_model->get_weekly_achievement($week, $year);
        $this->_json_response($data);
    }

    // API: Ambil achievement bulanan (Desember 2025)
    public function monthly_achievement()
    {
        $month = $this->input->get('month') ?: 12;
        $year = $this->input->get('year') ?: 2025;

        $data = $this->welding_model->get_monthly_achievement($month, $year);
        $this->_json_response($data);
    }

    // API: Ambil data part number
    public function parts()
    {
        $line_id = $this->input->get('line_id');

        if ($line_id) {
            $data = $this->welding_model->get_parts_by_line($line_id);
        } else {
            $data = $this->welding_model->get_all_parts();
        }

        $this->_json_response($data);
    }

    // API: Simpan data produksi
    public function save_production()
    {
        // Get JSON input
        $input = json_decode(file_get_contents('php://input'), true);

        if (!$input) {
            $this->_json_response(['error' => 'Invalid JSON data'], 400);
            return;
        }

        // Validate required fields
        $required = ['line_id', 'tanggal', 'target_qty', 'actual_qty'];
        foreach ($required as $field) {
            if (!isset($input[$field]) || empty($input[$field])) {
                $this->_json_response(['error' => "Missing required field: $field"], 400);
                return;
            }
        }

        // Prepare data
        $data = [
            'line_id' => (int)$input['line_id'],
            'tanggal' => $input['tanggal'],
            'shift' => $input['shift'] ? 'Shift 1' : 'Shift 2',
            'target_qty' => (int)$input['target_qty'],
            'actual_qty' => (int)$input['actual_qty'],
            'downtime' => $input['downtime'] ?: 0,
            'operator_name' => $input['operator_name'] ?: 'System'
        ];

        // Save to database
        $result = $this->welding_model->save_production($data);

        if ($result) {
            // Generate new recommendations
            $week = date('W', strtotime($data['tanggal']));
            $year = date('Y', strtotime($data['tanggal']));
            $this->welding_model->generate_recovery_recommendation($week, $year);

            $this->_json_response([
                'success' => true,
                'message' => 'Data produksi berhasil disimpan'
            ]);
        } else {
            $this->_json_response([
                'error' => 'Gagal menyimpan data produksi'
            ], 500);
        }
    }

    // API: Update data produksi
    public function update_production($id)
    {
        // Get JSON input
        $input = json_decode(file_get_contents('php://input'), true);

        if (!$input) {
            $this->_json_response(['error' => 'Invalid JSON data'], 400);
            return;
        }

        // Prepare data
        $data = [
            'line_id' => isset($input['line_id']) ? (int)$input['line_id'] : null,
            'tanggal' => isset($input['tanggal']) ? $input['tanggal'] : null,
            'shift' => isset($input['shift']) ? $input['shift'] : null,
            'target_qty' => isset($input['target_qty']) ? (int)$input['target_qty'] : null,
            'actual_qty' => isset($input['actual_qty']) ? (int)$input['actual_qty'] : null,
            'downtime' => isset($input['downtime']) ? (float)$input['downtime'] : null,
            'operator_name' => isset($input['operator_name']) ? $input['operator_name'] : null
        ];

        // Filter out null values
        $data = array_filter($data, function ($value) {
            return $value !== null;
        });

        // Update to database
        $result = $this->welding_model->update_production($id, $data);

        if ($result) {
            $this->_json_response([
                'success' => true,
                'message' => 'Data produksi berhasil diupdate'
            ]);
        } else {
            $this->_json_response([
                'error' => 'Gagal mengupdate data produksi'
            ], 500);
        }
    }

    // API: Hapus data produksi
    public function delete_production($id)
    {
        $result = $this->welding_model->delete_production($id);

        if ($result) {
            $this->_json_response([
                'success' => true,
                'message' => 'Data produksi berhasil dihapus'
            ]);
        } else {
            $this->_json_response([
                'error' => 'Gagal menghapus data produksi'
            ], 500);
        }
    }

    // API: Generate rekomendasi recovery
    public function generate_recommendation()
    {
        $week = $this->input->get('week') ?: date('W');
        $year = $this->input->get('year') ?: date('Y');

        $recommendations = $this->welding_model->generate_recovery_recommendation($week, $year);
        $this->_json_response($recommendations);
    }

    // API: Ambil data trend
    public function trend($line_id)
    {
        $weeks = $this->input->get('weeks') ?: 8;
        $data = $this->welding_model->get_achievement_trend($line_id, $weeks);
        $this->_json_response($data);
    }

    // API: Ambil data produksi harian per line
    public function daily_production($line_id = null)
    {
        $start_date = $this->input->get('start_date') ?: date('Y-m-d', strtotime('-7 days'));
        $end_date = $this->input->get('end_date') ?: date('Y-m-d');

        if ($line_id) {
            $data = $this->welding_model->get_daily_production_by_line($line_id, $start_date, $end_date);
        } else {
            $data = $this->welding_model->get_daily_productions($start_date, $end_date);
        }

        $this->_json_response($data);
    }

    // API: Ambil data untuk grafik achievement per line
    public function achievement_chart()
    {
        $week = $this->input->get('week') ?: date('W');
        $year = $this->input->get('year') ?: date('Y');

        $data = $this->welding_model->get_weekly_achievement($week, $year);

        // Format untuk Chart.js
        $chart_data = [
            'labels' => [],
            'datasets' => [
                [
                    'label' => 'Achievement (%)',
                    'data' => [],
                    'backgroundColor' => [],
                    'borderColor' => '#3b82f6',
                    'borderWidth' => 1
                ],
                [
                    'label' => 'Target (unit)',
                    'data' => [],
                    'type' => 'line',
                    'yAxisID' => 'y1',
                    'borderColor' => '#10b981',
                    'backgroundColor' => 'transparent',
                    'borderWidth' => 2
                ]
            ]
        ];

        // Warna berdasarkan achievement
        $colors = [
            'excellent' => '#10b981',  // Green
            'good' => '#3b82f6',       // Blue
            'warning' => '#f59e0b',    // Yellow
            'danger' => '#ef4444'      // Red
        ];

        foreach ($data as $line) {
            $chart_data['labels'][] = $line['nama_line'];
            $chart_data['datasets'][0]['data'][] = round($line['achievement_rate'], 1);
            $chart_data['datasets'][1]['data'][] = $line['total_target'];

            // Tentukan warna berdasarkan achievement
            if ($line['achievement_rate'] >= 95) {
                $chart_data['datasets'][0]['backgroundColor'][] = $colors['excellent'];
            } elseif ($line['achievement_rate'] >= 85) {
                $chart_data['datasets'][0]['backgroundColor'][] = $colors['good'];
            } elseif ($line['achievement_rate'] >= 70) {
                $chart_data['datasets'][0]['backgroundColor'][] = $colors['warning'];
            } else {
                $chart_data['datasets'][0]['backgroundColor'][] = $colors['danger'];
            }
        }

        $this->_json_response($chart_data);
    }

    // API: Ambil data backlog
    public function backlog()
    {
        $week = $this->input->get('week') ?: date('W');
        $year = $this->input->get('year') ?: date('Y');

        $data = $this->welding_model->get_weekly_achievement($week, $year);

        $backlog_data = [];
        foreach ($data as $line) {
            if ($line['backlog_qty'] > 0) {
                $backlog_data[] = [
                    'line' => $line['nama_line'],
                    'backlog_qty' => $line['backlog_qty'],
                    'achievement_rate' => $line['achievement_rate'],
                    'recovery_days' => ceil($line['backlog_qty'] / $line['target_harian'])
                ];
            }
        }

        $this->_json_response($backlog_data);
    }

    // Helper untuk response JSON
    private function _json_response($data, $status_code = 200)
    {
        $this->output
            ->set_status_header($status_code)
            ->set_content_type('application/json')
            ->set_output(json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
    }
}
