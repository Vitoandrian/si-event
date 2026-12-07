<?php

require_once __DIR__ . '/../config/database.php';

header('Content-Type: application/json');

try {
    $query = $pdo->query("
    SELECT
        e.id,
        e.nama_event,
        e.kategori,
        e.deskripsi,
        e.lokasi,
        e.tanggal,
        e.gambar,
        e.poster_position,
        e.kuota,
        e.status,

        (
            SELECT COUNT(*)
            FROM registrations r
            WHERE r.event_id = e.id
            AND r.status = 'terdaftar'
        ) AS jumlah_terdaftar

    FROM events e
    WHERE e.status = 'aktif'
    ORDER BY e.tanggal ASC
");

    $events = $query->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'success' => true,
        'message' => 'Data event berhasil diambil',
        'data' => $events
    ]);

} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Gagal mengambil data event'
    ]);
}