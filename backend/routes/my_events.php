<?php

require_once __DIR__ . '/../config/auth.php';
require_once __DIR__ . '/../config/database.php';

header('Content-Type: application/json');

requireRole(['penyelenggara']);

try {
    $query = $pdo->prepare("
        SELECT
            id,
            nama_event,
            kategori,
            deskripsi,
            lokasi,
            tanggal,
            gambar,
            poster_position,
            kuota,
            status,
            created_at
        FROM events
        WHERE user_id = ?
        ORDER BY created_at DESC
    ");

    $query->execute([$currentUser['id']]);

    $events = $query->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'success' => true,
        'message' => 'Daftar event berhasil diambil.',
        'data' => $events
    ]);

} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Gagal mengambil daftar event.'
    ]);
}