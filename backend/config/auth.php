<?php

header('Content-Type: application/json');

session_set_cookie_params([
    'lifetime' => 0,
    'path' => '/',
    'secure' => false,
    'httponly' => true,
    'samesite' => 'Lax'
]);

session_start();

// Periksa apakah pengguna sudah login
if (!isset($_SESSION['user'])) {
    http_response_code(401);

    echo json_encode([
        'success' => false,
        'message' => 'Silakan login terlebih dahulu.'
    ]);

    exit;
}

// Ambil data pengguna yang sedang login
$currentUser = $_SESSION['user'];

// Fungsi untuk membatasi akses berdasarkan role
function requireRole($roles)
{
    global $currentUser;

    if (!in_array($currentUser['role'], $roles, true)) {
        http_response_code(403);

        echo json_encode([
            'success' => false,
            'message' => 'Kamu tidak memiliki izin untuk mengakses fitur ini.'
        ]);

        exit;
    }
}