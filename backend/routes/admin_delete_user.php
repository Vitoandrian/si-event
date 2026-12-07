<?php

require_once __DIR__ . '/../config/auth.php';
require_once __DIR__ . '/../config/database.php';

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

if (!$userId || $userId <= 0) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'ID pengguna tidak valid.'
    ]);
    exit;
}

try {
    $pdo->beginTransaction();

    // Pastikan pengguna adalah mahasiswa
    $stmt = $pdo->prepare("
        SELECT id FROM users
        WHERE id = ? AND role = 'mahasiswa'
    ");
    $stmt->execute([$userId]);

    if (!$stmt->fetch()) {
        $pdo->rollBack();

        http_response_code(404);
        echo json_encode([
            'success' => false,
            'message' => 'Pengguna mahasiswa tidak ditemukan.'
        ]);
        exit;
    }

    // Hapus data kehadiran mahasiswa
    $stmt = $pdo->prepare("
        DELETE attendances
        FROM attendances
        INNER JOIN registrations
        ON attendances.registration_id = registrations.id
        WHERE registrations.user_id = ?
    ");
    $stmt->execute([$userId]);

    // Hapus pendaftaran mahasiswa
    $stmt = $pdo->prepare("
        DELETE FROM registrations
        WHERE user_id = ?
    ");
    $stmt->execute([$userId]);

    // Hapus akun mahasiswa
    $stmt = $pdo->prepare("
        DELETE FROM users
        WHERE id = ? AND role = 'mahasiswa'
    ");
    $stmt->execute([$userId]);

    $pdo->commit();

    echo json_encode([
        'success' => true,
        'message' => 'Akun mahasiswa berhasil dihapus.'
    ]);

} catch (PDOException $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Terjadi kesalahan saat menghapus pengguna.'
    ]);
}