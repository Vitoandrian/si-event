<?php

require_once __DIR__ . '/../config/auth.php';
require_once __DIR__ . '/../config/database.php';

header('Content-Type: application/json');

requireRole(['admin']);

try {
    $query = $pdo->query("
        SELECT
            events.id,
            events.nama_event,
            events.kategori,
            events.deskripsi,
            events.lokasi,
            events.tanggal,
            events.kuota,
            events.status,
            events.created_at,
            users.nama AS nama_penyelenggara,
            users.email AS email_penyelenggara
        FROM events
        INNER JOIN users
            ON events.user_id = users.id
        ORDER BY events.created_at DESC
    ");

    $events = $query->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'success' => true,
        'message' => 'Data seluruh event berhasil diambil.',
        'data' => $events
    ]);

} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Gagal mengambil data event.'
    ]);
}