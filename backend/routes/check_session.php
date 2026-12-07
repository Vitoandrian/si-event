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

if (!isset($_SESSION['user'])) {
    http_response_code(401);

    echo json_encode([
        'success' => false,
        'message' => 'Pengguna belum login.'
    ]);

    exit;
}

echo json_encode([
    'success' => true,
    'message' => 'Session masih aktif.',
    'data' => $_SESSION['user']
]);