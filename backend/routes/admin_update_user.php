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
$nama = trim($data['nama'] ?? '');
$nim = trim($data['nim'] ?? '');
$email = trim($data['email'] ?? '');

if (!$userId || $userId <= 0 || $nama === '' || $nim === '' || $email === '') {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Semua data wajib diisi.'
    ]);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Format email tidak valid.'
    ]);
    exit;
}

try {
    // Pastikan akun merupakan mahasiswa
    $stmt = $pdo->prepare("
        SELECT id FROM users
        WHERE id = ? AND role = 'mahasiswa'
    ");
    $stmt->execute([$userId]);

    if (!$stmt->fetch()) {
        http_response_code(404);
        echo json_encode([
            'success' => false,
            'message' => 'Pengguna mahasiswa tidak ditemukan.'
        ]);
        exit;
    }

    // Periksa apakah email digunakan akun lain
    $stmt = $pdo->prepare("
        SELECT id FROM users
        WHERE email = ? AND id != ?
    ");
    $stmt->execute([$email, $userId]);

    if ($stmt->fetch()) {
        http_response_code(409);
        echo json_encode([
            'success' => false,
            'message' => 'Email sudah digunakan oleh pengguna lain.'
        ]);
        exit;
    }

    // Perbarui data mahasiswa
    $stmt = $pdo->prepare("
        UPDATE users
        SET nama = ?, nim = ?, email = ?
        WHERE id = ? AND role = 'mahasiswa'
    ");

    $stmt->execute([
        $nama,
        $nim,
        $email,
        $userId
    ]);

    echo json_encode([
        'success' => true,
        'message' => 'Data mahasiswa berhasil diperbarui.'
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Terjadi kesalahan saat memperbarui data.'
    ]);
}