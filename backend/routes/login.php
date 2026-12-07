<?php

require_once __DIR__ . '/../config/database.php';

header('Content-Type: application/json');

// Pengaturan cookie session
session_set_cookie_params([
    'lifetime' => 0,
    'path' => '/',
    'secure' => false,
    'httponly' => true,
    'samesite' => 'Lax'
]);

session_start();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);

    echo json_encode([
        'success' => false,
        'message' => 'Metode request tidak diizinkan.'
    ]);

    exit;
}

$data = json_decode(file_get_contents('php://input'), true);

$email = trim($data['email'] ?? '');
$password = $data['password'] ?? '';

if ($email === '' || $password === '') {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Email dan password wajib diisi.'
    ]);

    exit;
}

try {
    $query = $pdo->prepare("
        SELECT id, nama, nim, email, password, role, status
        FROM users
        WHERE email = ?
        LIMIT 1
    ");

    $query->execute([$email]);

    $user = $query->fetch(PDO::FETCH_ASSOC);

    if (!$user || !password_verify($password, $user['password'])) {
        http_response_code(401);

        echo json_encode([
            'success' => false,
            'message' => 'Email atau password salah.'
        ]);

        exit;
    }

    if ($user['status'] === 'nonaktif') {
    http_response_code(403);

    echo json_encode([
        'success' => false,
        'message' => 'Akun Anda sedang dinonaktifkan oleh administrator.'
    ]);

    exit;
}

    // Ganti ID session untuk mencegah session fixation
    session_regenerate_id(true);

    // Simpan identitas pengguna di session server
    $_SESSION['user'] = [
        'id' => $user['id'],
        'nama' => $user['nama'],
        'nim' => $user['nim'],
        'email' => $user['email'],
        'role' => $user['role']
    ];

    echo json_encode([
        'success' => true,
        'message' => 'Login berhasil.',
        'data' => $_SESSION['user']
    ]);

} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Terjadi kesalahan pada server.'
    ]);
}