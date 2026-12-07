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

try {
    $query = $pdo->prepare("
        UPDATE notifications
        SET dibaca = 1
        WHERE user_id = ? AND dibaca = 0
    ");

    $query->execute([
        $currentUser['id']
    ]);

    echo json_encode([
        'success' => true,
        'message' => 'Semua notifikasi berhasil ditandai sudah dibaca.'
    ]);

} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Gagal memperbarui notifikasi.'
    ]);
}