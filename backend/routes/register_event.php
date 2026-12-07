<?php

require_once __DIR__ . '/../config/auth.php';
require_once __DIR__ . '/../config/database.php';

header('Content-Type: application/json');

// Hanya mahasiswa yang boleh mendaftar event
requireRole(['mahasiswa']);

// Pendaftaran hanya menggunakan POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);

    echo json_encode([
        'success' => false,
        'message' => 'Metode request tidak diizinkan.'
    ]);

    exit;
}

// Ambil data dari request
$data = json_decode(file_get_contents('php://input'), true);

$eventId = (int) ($data['event_id'] ?? 0);
$userId = (int) $currentUser['id'];

if ($eventId <= 0) {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'ID event tidak valid.'
    ]);

    exit;
}

try {
    $pdo->beginTransaction();

    // Periksa event dan kunci baris selama transaksi
$queryEvent = $pdo->prepare("
    SELECT id, user_id, nama_event, kuota
    FROM events
    WHERE id = ? AND status = 'aktif'
    FOR UPDATE
");

    $queryEvent->execute([$eventId]);

    $event = $queryEvent->fetch(PDO::FETCH_ASSOC);

    if (!$event) {
        $pdo->rollBack();

        http_response_code(404);

        echo json_encode([
            'success' => false,
            'message' => 'Event tidak ditemukan atau tidak aktif.'
        ]);

        exit;
    }

    // Periksa apakah mahasiswa sudah pernah mendaftar
    $queryCek = $pdo->prepare("
        SELECT id, status
        FROM registrations
        WHERE event_id = ? AND user_id = ?
        LIMIT 1
    ");

    $queryCek->execute([$eventId, $userId]);

    $registrasi = $queryCek->fetch(PDO::FETCH_ASSOC);

    if ($registrasi && $registrasi['status'] !== 'dibatalkan') {
        $pdo->rollBack();

        http_response_code(409);

        echo json_encode([
            'success' => false,
            'message' => 'Kamu sudah terdaftar pada event ini.'
        ]);

        exit;
    }

    // Hitung peserta yang masih terdaftar
    $queryKuota = $pdo->prepare("
        SELECT COUNT(*)
        FROM registrations
        WHERE event_id = ?
        AND status IN ('terdaftar', 'hadir')
    ");

    $queryKuota->execute([$eventId]);

    $jumlahPeserta = (int) $queryKuota->fetchColumn();

    if ($jumlahPeserta >= (int) $event['kuota']) {
        $pdo->rollBack();

        http_response_code(409);

        echo json_encode([
            'success' => false,
            'message' => 'Maaf, kuota event sudah penuh.'
        ]);

        exit;
    }

    // Buat kode tiket unik
    $kodeTiket = 'EVT-' . strtoupper(bin2hex(random_bytes(5)));

    if ($registrasi) {
        // Aktifkan kembali pendaftaran yang sebelumnya dibatalkan
        $query = $pdo->prepare("
            UPDATE registrations
            SET kode_tiket = ?, status = 'terdaftar',
                created_at = CURRENT_TIMESTAMP
            WHERE id = ?
        ");

        $query->execute([
            $kodeTiket,
            $registrasi['id']
        ]);

    } else {
        // Simpan pendaftaran baru
        $query = $pdo->prepare("
            INSERT INTO registrations (
                event_id,
                user_id,
                kode_tiket,
                status
            ) VALUES (?, ?, ?, 'terdaftar')
        ");

        $query->execute([
            $eventId,
            $userId,
            $kodeTiket
        ]);
    }
    
    // Buat notifikasi untuk penyelenggara
    $queryNotifikasi = $pdo->prepare("
        INSERT INTO notifications (
            user_id,
            event_id,
            judul,
            pesan
        ) VALUES (?, ?, ?, ?)
    ");

    $queryNotifikasi->execute([
        $event['user_id'],
        $eventId,
        'Peserta Baru Mendaftar',
        'Seseorang telah berhasil mendaftar pada event ' . $event['nama_event'] . '. Silakan periksa daftar peserta.'
    ]);

    $pdo->commit();

    echo json_encode([
        'success' => true,
        'message' => 'Pendaftaran event berhasil.',
        'data' => [
            'event_id' => $eventId,
            'nama_event' => $event['nama_event'],
            'kode_tiket' => $kodeTiket,
            'status' => 'terdaftar'
        ]
    ]);

} catch (PDOException $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Terjadi kesalahan saat mendaftar event.'
    ]);
}