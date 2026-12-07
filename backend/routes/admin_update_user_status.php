<?php

require_once __DIR__ . '/../config/auth.php';
require_once __DIR__ . '/../config/database.php';

header('Content-Type: application/json');

requireRole(['admin']);

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'message' => 'Metode request tidak diizinkan.'
    ]);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);

$userId = filter_var($data['user_id'] ?? null, FILTER_VALIDATE_INT);
$status = $data['status'] ?? '';

if (!$userId || !in_array($status, ['aktif', 'nonaktif'])) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Data tidak valid.'
    ]);
    exit;
}

try {
    $stmt = $pdo->prepare("
        UPDATE users
        SET status = ?
        WHERE id = ? AND role = 'penyelenggara'
    ");

    $stmt->execute([$status, $userId]);

    if ($stmt->rowCount() === 0) {
        $check = $pdo->prepare("
            SELECT id, status FROM users
            WHERE id = ? AND role = 'penyelenggara'
        ");
        $check->execute([$userId]);
        $user = $check->fetch(PDO::FETCH_ASSOC);

        if (!$user) {
            http_response_code(404);
            echo json_encode([
                'success' => false,
                'message' => 'Akun penyelenggara tidak ditemukan.'
            ]);
            exit;
        }
    }

    echo json_encode([
        'success' => true,
        'message' => $status === 'aktif'
            ? 'Akun penyelenggara berhasil diaktifkan.'
            : 'Akun penyelenggara berhasil dinonaktifkan.'
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Gagal memperbarui status akun.'
    ]);
}