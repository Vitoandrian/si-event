<?php

require_once __DIR__ . '/../config/auth.php';

echo json_encode([
    'success' => true,
    'message' => 'Data profil berhasil diambil.',
    'data' => $currentUser
]);