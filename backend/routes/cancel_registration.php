<?php

require_once __DIR__ . '/../config/auth.php';
require_once __DIR__ . '/../config/database.php';

header('Content-Type: application/json');

// Hanya mahasiswa yang boleh membatalkan pendaftaran
requireRole(['mahasiswa']);

// Pembatalan hanya menggunakan POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);

    echo json_encode([
        'success' => false,
        'message' => 'Metode request tidak diizinkan.'
    ]);

    exit;
}

$data = json_decode(file_get_contents('php://input'), true);

$kodeTiket = trim($data['kode_tiket'] ?? '');

if ($kodeTiket === '') {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Kode tiket wajib diisi.'
    ]);

    exit;
}

try {

    // Mulai transaksi database
    $pdo->beginTransaction();

    // Ambil informasi event dan penyelenggara
    $queryEvent = $pdo->prepare("
        SELECT
            r.event_id,
            e.user_id AS penyelenggara_id,
            e.nama_event
        FROM registrations r
        JOIN events e ON r.event_id = e.id
        WHERE r.kode_tiket = ?
        AND r.user_id = ?
        AND r.status = 'terdaftar'
        LIMIT 1
    ");

    $queryEvent->execute([
        $kodeTiket,
        $currentUser['id']
    ]);

    $event = $queryEvent->fetch(PDO::FETCH_ASSOC);

    // Batalkan pendaftaran mahasiswa
    $query = $pdo->prepare("
        UPDATE registrations
        SET status = 'dibatalkan'
        WHERE kode_tiket = ?
        AND user_id = ?
        AND status = 'terdaftar'
    ");

    $query->execute([
        $kodeTiket,
        $currentUser['id']
    ]);

    // Periksa apakah pembatalan berhasil
    if ($query->rowCount() === 0) {

        $pdo->rollBack();

        http_response_code(404);

        echo json_encode([
            'success' => false,
            'message' => 'Pendaftaran tidak ditemukan atau sudah dibatalkan.'
        ]);

        exit;
    }

    // Kirim notifikasi kepada penyelenggara
    if ($event) {

        $queryNotifikasi = $pdo->prepare("
            INSERT INTO notifications (
                user_id,
                event_id,
                judul,
                pesan
            ) VALUES (?, ?, ?, ?)
        ");

        $queryNotifikasi->execute([
            $event['penyelenggara_id'],
            $event['event_id'],
            'Peserta Membatalkan Pendaftaran',
            'Seorang mahasiswa telah membatalkan pendaftaran pada event ' . $event['nama_event'] . '.'
        ]);
    }

    // Simpan seluruh perubahan
    $pdo->commit();

    echo json_encode([
        'success' => true,
        'message' => 'Pendaftaran berhasil dibatalkan.'
    ]);

} catch (PDOException $e) {

    // Batalkan transaksi jika terjadi kesalahan
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Gagal membatalkan pendaftaran.'
    ]);
}