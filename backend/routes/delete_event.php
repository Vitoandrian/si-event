<?php

require_once __DIR__ . '/../config/auth.php';
require_once __DIR__ . '/../config/database.php';

header('Content-Type: application/json');

requireRole(['penyelenggara']);

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);

    echo json_encode([
        'success' => false,
        'message' => 'Metode tidak diizinkan.'
    ]);

    exit;
}

$data = json_decode(file_get_contents('php://input'), true);

$id = $data['id'] ?? null;

if (!$id) {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'ID event tidak valid.'
    ]);

    exit;
}

try {
    // Pastikan event milik penyelenggara yang sedang login
    $check = $pdo->prepare("
        SELECT id
        FROM events
        WHERE id = ?
        AND user_id = ?
    ");

    $check->execute([
        $id,
        $currentUser['id']
    ]);

    if (!$check->fetch()) {
        http_response_code(404);

        echo json_encode([
            'success' => false,
            'message' => 'Event tidak ditemukan.'
        ]);

        exit;
    }

    // Periksa apakah event sudah memiliki pendaftaran
    $checkRegistrations = $pdo->prepare("
        SELECT COUNT(*)
        FROM registrations
        WHERE event_id = ?
    ");

    $checkRegistrations->execute([$id]);

    if ($checkRegistrations->fetchColumn() > 0) {
        http_response_code(400);

        echo json_encode([
            'success' => false,
            'message' => 'Event tidak dapat dihapus karena sudah memiliki data pendaftaran.'
        ]);

        exit;
    }

    // Hapus event
    $delete = $pdo->prepare("
        DELETE FROM events
        WHERE id = ?
        AND user_id = ?
    ");

    $delete->execute([
        $id,
        $currentUser['id']
    ]);

    echo json_encode([
        'success' => true,
        'message' => 'Event berhasil dihapus.'
    ]);

} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Gagal menghapus event.'
    ]);
}