<?php

require_once __DIR__ . '/../config/auth.php';
require_once __DIR__ . '/../config/database.php';

header('Content-Type: application/json');

requireRole(['penyelenggara']);

// Scanner hanya menerima POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);

    echo json_encode([
        'success' => false,
        'message' => 'Metode request tidak diizinkan.'
    ]);

    exit;
}

// Ambil kode tiket dari QR
$data = json_decode(file_get_contents('php://input'), true);

$kodeTiket = trim($data['kode_tiket'] ?? '');

if ($kodeTiket === '') {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Kode tiket tidak ditemukan.'
    ]);

    exit;
}

try {
    $pdo->beginTransaction();

    // Cari tiket milik event penyelenggara yang sedang login
    $query = $pdo->prepare("
        SELECT
            registrations.id AS registration_id,
            registrations.status,
            users.nama,
            users.nim,
            events.nama_event
        FROM registrations
        INNER JOIN users
            ON registrations.user_id = users.id
        INNER JOIN events
            ON registrations.event_id = events.id
        WHERE registrations.kode_tiket = ?
        AND events.user_id = ?
        FOR UPDATE
    ");

    $query->execute([
        $kodeTiket,
        $currentUser['id']
    ]);

    $peserta = $query->fetch(PDO::FETCH_ASSOC);

    // Tiket tidak ditemukan atau bukan milik penyelenggara
    if (!$peserta) {
        $pdo->rollBack();

        http_response_code(404);

        echo json_encode([
            'success' => false,
            'message' => 'Tiket tidak ditemukan atau bukan milik event kamu.'
        ]);

        exit;
    }

    // Periksa status tiket
    if ($peserta['status'] !== 'terdaftar') {
        $pdo->rollBack();

        http_response_code(409);

        echo json_encode([
            'success' => false,
            'message' => 'Tiket sudah digunakan atau tidak dapat diverifikasi.'
        ]);

        exit;
    }

    // Catat kehadiran peserta
    $insert = $pdo->prepare("
        INSERT INTO attendances (
            registration_id,
            checked_by
        ) VALUES (?, ?)
    ");

    $insert->execute([
        $peserta['registration_id'],
        $currentUser['id']
    ]);

    // Ubah status pendaftaran menjadi hadir
    $update = $pdo->prepare("
        UPDATE registrations
        SET status = 'hadir'
        WHERE id = ?
    ");

    $update->execute([
        $peserta['registration_id']
    ]);

    $pdo->commit();

    echo json_encode([
        'success' => true,
        'message' => 'Kehadiran peserta berhasil dicatat.',
        'data' => [
            'registration_id' => $peserta['registration_id'],
            'nama' => $peserta['nama'],
            'nim' => $peserta['nim'],
            'nama_event' => $peserta['nama_event'],
            'kode_tiket' => $kodeTiket,
            'status' => 'hadir'
        ]
    ]);

} catch (PDOException $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Terjadi kesalahan saat memverifikasi tiket.'
    ]);
}