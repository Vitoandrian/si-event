<?php

require_once __DIR__ . '/../config/auth.php';
require_once __DIR__ . '/../config/database.php';

header('Content-Type: application/json');

requireRole(['penyelenggara']);

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);

    echo json_encode([
        'success' => false,
        'message' => 'Metode request tidak diizinkan.'
    ]);

    exit;
}

$data = json_decode(file_get_contents('php://input'), true);

$notificationId = $data['id'] ?? null;

if (!$notificationId || !is_numeric($notificationId)) {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'ID notifikasi tidak valid.'
    ]);

    exit;
}

try {
    $query = $pdo->prepare("
        UPDATE notifications
        SET dibaca = 1
        WHERE id = ? AND user_id = ?
    ");

    $query->execute([
        $notificationId,
        $currentUser['id']
    ]);

    echo json_encode([
        'success' => true,
        'message' => 'Notifikasi berhasil ditandai sudah dibaca.'
    ]);

} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Gagal memperbarui status notifikasi.'
    ]);
}