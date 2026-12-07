<?php

require_once __DIR__ . '/../config/auth.php';
require_once __DIR__ . '/../config/database.php';

header('Content-Type: application/json');

requireRole(['penyelenggara']);

try {
    $query = $pdo->prepare("
        SELECT
            id,
            event_id,
            judul,
            pesan,
            dibaca,
            created_at
        FROM notifications
        WHERE user_id = ?
        ORDER BY created_at DESC
    ");

    $query->execute([$currentUser['id']]);

    $notifications = $query->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'success' => true,
        'data' => $notifications
    ]);

} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Gagal mengambil notifikasi.'
    ]);
}