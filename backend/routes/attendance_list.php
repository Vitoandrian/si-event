<?php

require_once __DIR__ . '/../config/auth.php';
require_once __DIR__ . '/../config/database.php';

header('Content-Type: application/json');

requireRole(['penyelenggara']);

try {
    $query = $pdo->prepare("
        SELECT
            registrations.id AS registration_id,
            users.nama,
            users.nim,
            users.email,
            events.nama_event,
            registrations.kode_tiket,
            registrations.status,
            attendances.attended_at
        FROM registrations
        INNER JOIN users
            ON registrations.user_id = users.id
        INNER JOIN events
            ON registrations.event_id = events.id
        LEFT JOIN attendances
            ON registrations.id = attendances.registration_id
        WHERE events.user_id = ?
        AND registrations.status IN ('terdaftar', 'hadir')
        ORDER BY registrations.created_at DESC
    ");

    $query->execute([$currentUser['id']]);

    $data = $query->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'success' => true,
        'message' => 'Data kehadiran berhasil diambil.',
        'data' => $data
    ]);

} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Gagal mengambil data kehadiran.'
    ]);
}