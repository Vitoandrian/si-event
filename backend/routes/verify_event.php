<?php

require_once __DIR__ . '/../config/auth.php';
require_once __DIR__ . '/../config/database.php';

header('Content-Type: application/json');

requireRole(['admin']);

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);

    echo json_encode([
        'success' => false,
        'message' => 'Metode tidak diizinkan.'
    ]);

    exit;
}

$data = json_decode(file_get_contents('php://input'), true);

$eventId = $data['event_id'] ?? null;
$status = $data['status'] ?? null;

if (!$eventId || !in_array($status, ['aktif', 'ditolak'], true)) {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Data verifikasi tidak valid.'
    ]);

    exit;
}

try {
    $pdo->beginTransaction();

    // Mengambil data event
    $query = $pdo->prepare("
        SELECT id, user_id, nama_event, status
        FROM events
        WHERE id = ?
        FOR UPDATE
    ");

    $query->execute([$eventId]);

    $event = $query->fetch(PDO::FETCH_ASSOC);

    // Memastikan event masih menunggu verifikasi
    if (!$event || $event['status'] !== 'menunggu') {
        $pdo->rollBack();

        http_response_code(404);

        echo json_encode([
            'success' => false,
            'message' => 'Event tidak ditemukan atau sudah diverifikasi.'
        ]);

        exit;
    }

    // Memperbarui status event
    $query = $pdo->prepare("
        UPDATE events
        SET status = ?
        WHERE id = ?
        AND status = 'menunggu'
    ");

    $query->execute([$status, $eventId]);

    // Menentukan isi notifikasi
    if ($status === 'aktif') {
        $judul = 'Event Disetujui';

        $pesan = "Selamat! Event {$event['nama_event']} telah disetujui oleh admin dan sekarang aktif.";
    } else {
        $judul = 'Event Ditolak';

        $pesan = "Mohon maaf, event {$event['nama_event']} ditolak oleh admin.";
    }

    // Menyimpan notifikasi untuk penyelenggara
    $query = $pdo->prepare("
        INSERT INTO notifications
        (user_id, event_id, judul, pesan)
        VALUES (?, ?, ?, ?)
    ");

    $query->execute([
        $event['user_id'],
        $event['id'],
        $judul,
        $pesan
    ]);

    $pdo->commit();

    echo json_encode([
        'success' => true,
        'message' => $status === 'aktif'
            ? 'Event berhasil disetujui.'
            : 'Event berhasil ditolak.'
    ]);

} catch (PDOException $e) {

    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Gagal memverifikasi event.'
    ]);
}