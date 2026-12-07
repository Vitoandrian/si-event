<?php

require_once __DIR__ . '/../config/auth.php';
require_once __DIR__ . '/../config/database.php';

header('Content-Type: application/json');

requireRole(['penyelenggara']);

try {
    // Menghitung total event
    $queryEvent = $pdo->prepare("
        SELECT COUNT(*) AS total_event
        FROM events
        WHERE user_id = ?
    ");

    $queryEvent->execute([$currentUser['id']]);

    $totalEvent = $queryEvent->fetchColumn();

    // Menghitung total peserta
    $queryPeserta = $pdo->prepare("
        SELECT COUNT(*)
        FROM registrations
        INNER JOIN events
            ON registrations.event_id = events.id
        WHERE events.user_id = ?
        AND registrations.status IN ('terdaftar', 'hadir')
    ");

    $queryPeserta->execute([$currentUser['id']]);

    $totalPeserta = $queryPeserta->fetchColumn();

    // Menghitung total peserta hadir
    $queryHadir = $pdo->prepare("
        SELECT COUNT(*)
        FROM registrations
        INNER JOIN events
            ON registrations.event_id = events.id
        WHERE events.user_id = ?
        AND registrations.status = 'hadir'
    ");

    $queryHadir->execute([$currentUser['id']]);

    $totalHadir = $queryHadir->fetchColumn();

    // Menghitung peserta belum hadir
    $totalBelumHadir = $totalPeserta - $totalHadir;

    // Menghitung persentase kehadiran
    $persentase = $totalPeserta > 0
        ? round(($totalHadir / $totalPeserta) * 100, 2)
        : 0;

    echo json_encode([
        'success' => true,
        'message' => 'Laporan berhasil diambil.',
        'data' => [
            'total_event' => (int) $totalEvent,
            'total_peserta' => (int) $totalPeserta,
            'total_hadir' => (int) $totalHadir,
            'total_belum_hadir' => (int) $totalBelumHadir,
            'persentase_kehadiran' => $persentase
        ]
    ]);

} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Gagal mengambil laporan.'
    ]);
}