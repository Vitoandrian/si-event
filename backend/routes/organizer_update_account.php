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

$nama = trim($data['nama'] ?? '');
$email = trim($data['email'] ?? '');
$passwordLama = $data['password_lama'] ?? '';
$passwordBaru = $data['password_baru'] ?? '';

if ($nama === '' || $email === '' || $passwordLama === '') {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Nama organisasi, email, dan password lama wajib diisi.'
    ]);

    exit;
}

if (
    strlen($nama) > 100 ||
    strlen($email) > 100 ||
    !filter_var($email, FILTER_VALIDATE_EMAIL)
) {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Nama organisasi atau format email tidak valid.'
    ]);

    exit;
}

if ($passwordBaru !== '' && strlen($passwordBaru) < 8) {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Password baru minimal 8 karakter.'
    ]);

    exit;
}

try {
    $userId = $currentUser['id'];

    $query = $pdo->prepare("
        SELECT password
        FROM users
        WHERE id = ? AND role = 'penyelenggara'
        LIMIT 1
    ");

    $query->execute([$userId]);
    $penyelenggara = $query->fetch(PDO::FETCH_ASSOC);

    if (
        !$penyelenggara ||
        !password_verify($passwordLama, $penyelenggara['password'])
    ) {
        http_response_code(401);

        echo json_encode([
            'success' => false,
            'message' => 'Password lama tidak sesuai.'
        ]);

        exit;
    }

    $cekEmail = $pdo->prepare("
        SELECT id
        FROM users
        WHERE email = ? AND id != ?
        LIMIT 1
    ");

    $cekEmail->execute([$email, $userId]);

    if ($cekEmail->fetch()) {
        http_response_code(409);

        echo json_encode([
            'success' => false,
            'message' => 'Email sudah digunakan akun lain.'
        ]);

        exit;
    }

    if ($passwordBaru !== '') {
        $passwordHash = password_hash($passwordBaru, PASSWORD_DEFAULT);

        $update = $pdo->prepare("
            UPDATE users
            SET nama = ?, email = ?, password = ?
            WHERE id = ? AND role = 'penyelenggara'
        ");

        $update->execute([
            $nama,
            $email,
            $passwordHash,
            $userId
        ]);

    } else {
        $update = $pdo->prepare("
            UPDATE users
            SET nama = ?, email = ?
            WHERE id = ? AND role = 'penyelenggara'
        ");

        $update->execute([
            $nama,
            $email,
            $userId
        ]);
    }

    $_SESSION['user']['nama'] = $nama;
    $_SESSION['user']['email'] = $email;

    echo json_encode([
        'success' => true,
        'message' => 'Pengaturan akun berhasil diperbarui.',
        'data' => $_SESSION['user']
    ]);

} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Gagal memperbarui pengaturan akun.'
    ]);
}
