<?php

/**
 * Script untuk generate data produksi Desember 2025
 * Simpan file ini di folder backend/simulasi-desember-2025.php
 * Akses via: http://localhost/dashboard-welding/backend/simulasi-desember-2025.php
 */

// Koneksi database
$host = 'localhost';
$user = 'root';
$pass = '';
$dbname = 'db_welding_dashboard';

$conn = new mysqli($host, $user, $pass, $dbname);

if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

echo "<h2>Generate Data Produksi Desember 2025</h2>";

// Konfigurasi
$tahun = 2025;
$bulan = 12;

// Data line dengan target baru
$lines = [
    ['id' => 1, 'nama' => 'WSS ADM', 'target_shift' => 200],
    ['id' => 2, 'nama' => 'S/A ADM', 'target_shift' => 200],
    ['id' => 3, 'nama' => 'WSS MKM', 'target_shift' => 60],
    ['id' => 4, 'nama' => 'S/A HMMI', 'target_shift' => 60]
];

// Hari kerja Desember 2025 (Senin-Jumat)
$hari_kerja = [
    '2025-12-01',
    '2025-12-02',
    '2025-12-03',
    '2025-12-04',
    '2025-12-05',
    '2025-12-08',
    '2025-12-09',
    '2025-12-10',
    '2025-12-11',
    '2025-12-12',
    '2025-12-15',
    '2025-12-16',
    '2025-12-17',
    '2025-12-18',
    '2025-12-19',
    '2025-12-22',
    '2025-12-23',
    '2025-12-24',
    '2025-12-25',
    '2025-12-26',
    '2025-12-29',
    '2025-12-30',
    '2025-12-31'
];

// Pattern untuk variasi produksi (lebih realistis)
$patterns = [
    'normal' => ['min' => 0.85, 'max' => 1.05],    // 85-105% dari target
    'low' => ['min' => 0.70, 'max' => 0.85],       // 70-85% dari target
    'high' => ['min' => 1.05, 'max' => 1.15],      // 105-115% dari target
    'very_low' => ['min' => 0.50, 'max' => 0.70],  // 50-70% dari target
];

// Skenario produksi Desember 2025
$scenario = [
    '2025-12-01' => ['pattern' => 'normal', 'issue' => 'Mesin normal'],
    '2025-12-02' => ['pattern' => 'high', 'issue' => 'Performance bagus'],
    '2025-12-03' => ['pattern' => 'normal', 'issue' => 'Mesin normal'],
    '2025-12-04' => ['pattern' => 'low', 'issue' => 'Downtime sensor 2 jam'],
    '2025-12-05' => ['pattern' => 'very_low', 'issue' => 'Material delay'],

    '2025-12-08' => ['pattern' => 'normal', 'issue' => 'Mesin normal'],
    '2025-12-09' => ['pattern' => 'normal', 'issue' => 'Mesin normal'],
    '2025-12-10' => ['pattern' => 'low', 'issue' => 'Maintenance preventive'],
    '2025-12-11' => ['pattern' => 'high', 'issue' => 'Overtime Shift 3'],
    '2025-12-12' => ['pattern' => 'normal', 'issue' => 'Mesin normal'],

    '2025-12-15' => ['pattern' => 'very_low', 'issue' => 'Robot breakdown'],
    '2025-12-16' => ['pattern' => 'low', 'issue' => 'Recovery production'],
    '2025-12-17' => ['pattern' => 'normal', 'issue' => 'Mesin normal'],
    '2025-12-18' => ['pattern' => 'normal', 'issue' => 'Mesin normal'],
    '2025-12-19' => ['pattern' => 'high', 'issue' => 'Weekend preparation'],

    '2025-12-22' => ['pattern' => 'normal', 'issue' => 'Mesin normal'],
    '2025-12-23' => ['pattern' => 'high', 'issue' => 'Target achievement'],
    '2025-12-24' => ['pattern' => 'low', 'issue' => 'Libur Natal'],
    '2025-12-25' => ['pattern' => 'very_low', 'issue' => 'Libur Natal'],
    '2025-12-26' => ['pattern' => 'normal', 'issue' => 'Recovery setelah libur'],

    '2025-12-29' => ['pattern' => 'high', 'issue' => 'Akhir tahun push'],
    '2025-12-30' => ['pattern' => 'high', 'issue' => 'Akhir tahun push'],
    '2025-12-31' => ['pattern' => 'normal', 'issue' => 'Last day']
];

// Clear existing data Desember 2025
$clear_sql = "DELETE FROM welding_productions WHERE tanggal BETWEEN '2025-12-01' AND '2025-12-31'";
$conn->query($clear_sql);
echo "<p>Data lama Desember 2025 dihapus</p>";

$total_records = 0;
$operators = ['Arief', 'Budi', 'Cahyo', 'Dedi', 'Eko', 'Fajar', 'Guntur', 'Hendra'];

// Generate data untuk setiap hari kerja
foreach ($hari_kerja as $tanggal) {
    $pattern = $scenario[$tanggal]['pattern'] ?: 'normal';
    $issue = $scenario[$tanggal]['issue'] ?: 'Normal';

    echo "<h4>Tanggal: $tanggal ($issue)</h4>";
    echo "<table border='1' cellpadding='5'>";
    echo "<tr><th>Line</th><th>Shift</th><th>Target</th><th>Actual</th><th>Achievement</th><th>Downtime</th></tr>";

    foreach ($lines as $line) {
        // Untuk setiap line, buat 2 shift (Shift 1 dan Shift 2)
        for ($shift = 1; $shift <= 2; $shift++) {
            $target = $line['target_shift'];

            // Generate actual dengan variasi berdasarkan pattern
            $min = $target * $patterns[$pattern]['min'];
            $max = $target * $patterns[$pattern]['max'];
            $actual = rand($min, $max);

            // Generate downtime (0-4 jam)
            if ($pattern == 'very_low') {
                $downtime = rand(20, 40) / 10; // 2.0 - 4.0 jam
            } elseif ($pattern == 'low') {
                $downtime = rand(10, 30) / 10; // 1.0 - 3.0 jam
            } else {
                $downtime = rand(0, 20) / 10; // 0.0 - 2.0 jam
            }

            // Random operator
            $operator = $operators[array_rand($operators)];

            // Achievement percentage
            $achievement = round(($actual / $target) * 100, 1);

            // Insert ke database
            $sql = "INSERT INTO welding_productions 
                    (line_id, tanggal, shift, target_qty, actual_qty, downtime, operator_name) 
                    VALUES (?, ?, ?, ?, ?, ?, ?)";

            $stmt = $conn->prepare($sql);
            $shift_name = "Shift $shift";
            $stmt->bind_param(
                "issiids",
                $line['id'],
                $tanggal,
                $shift_name,
                $target,
                $actual,
                $downtime,
                $operator
            );

            if ($stmt->execute()) {
                $total_records++;
                echo "<tr>
                    <td>{$line['nama']}</td>
                    <td>{$shift_name}</td>
                    <td>{$target}</td>
                    <td>{$actual}</td>
                    <td>{$achievement}%</td>
                    <td>{$downtime} jam</td>
                </tr>";
            } else {
                echo "<tr><td colspan='6'>Error: " . $stmt->error . "</td></tr>";
            }
            $stmt->close();
        }
    }
    echo "</table><br>";
}

// Hitung statistik
echo "<h3>Statistik Data yang Digenerate:</h3>";
foreach ($lines as $line) {
    $sql = "SELECT 
                SUM(target_qty) as total_target,
                SUM(actual_qty) as total_actual,
                AVG(actual_qty / target_qty * 100) as avg_achievement,
                SUM(downtime) as total_downtime
            FROM welding_productions 
            WHERE line_id = {$line['id']} 
            AND tanggal BETWEEN '2025-12-01' AND '2025-12-31'";

    $result = $conn->query($sql);
    $row = $result->fetch_assoc();

    echo "<p><strong>{$line['nama']}:</strong><br>";
    echo "Total Target: " . number_format($row['total_target']) . " unit<br>";
    echo "Total Actual: " . number_format($row['total_actual']) . " unit<br>";
    echo "Average Achievement: " . round($row['avg_achievement'], 1) . "%<br>";
    echo "Total Downtime: " . round($row['total_downtime'], 1) . " jam</p>";
}

echo "<h3>SUKSES! Total {$total_records} records data produksi Desember 2025 telah dibuat.</h3>";

$conn->close();
