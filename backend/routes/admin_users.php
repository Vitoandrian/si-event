
<?php

require_once __DIR__ . '/../config/auth.php';
require_once __DIR__ . '/../config/database.php';

header('Content-Type: application/json');

requireRole(['admin']);

try {

    $query = $pdo->query("
        SELECT
            id,
            nama,
            nim,
            email,
            role,
            status
        FROM users
        WHERE role IN ('mahasiswa', 'penyelenggara')
        ORDER BY id DESC
    ");

    $users = $query->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'success' => true,
        'message' => 'Data pengguna berhasil diambil.',
        'data' => $users
    ]);

} catch (PDOException $e) {

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Gagal mengambil data pengguna.'
    ]);
}
