<?php

require_once __DIR__ . '/../config/auth.php';
require_once __DIR__ . '/../config/database.php';

header('Content-Type: application/json');

// Hanya mahasiswa yang boleh melihat riwayat
requireRole(['mahasiswa']);

try {
    $query = $pdo->prepare("
        SELECT
            registrations.id,
            registrations.kode_tiket,
            registrations.status,
            registrations.created_at,
            events.nama_event,
            events.kategori,
            events.lokasi,
            events.tanggal
        FROM registrations
        JOIN events
            ON registrations.event_id = events.id
        WHERE registrations.user_id = ?
        ORDER BY registrations.created_at DESC
    ");

    $query->execute([$currentUser['id']]);

    $registrations = $query->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'success' => true,
        'message' => 'Riwayat pendaftaran berhasil diambil.',
        'data' => $registrations
    ]);

} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Gagal mengambil riwayat pendaftaran.'
    ]);
}