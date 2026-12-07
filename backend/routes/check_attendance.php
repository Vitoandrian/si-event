<?php

require_once __DIR__ . '/../config/auth.php';
require_once __DIR__ . '/../config/database.php';

header('Content-Type: application/json');

requireRole(['penyelenggara']);

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);

    echo json_encode([
        'success' => false,
        'message' => 'Metode tidak diizinkan.'
    ]);

    exit;
}

$data = json_decode(file_get_contents('php://input'), true);

$registrationId = $data['registration_id'] ?? null;

if (!$registrationId) {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'ID pendaftaran tidak valid.'
    ]);

    exit;
}

try {
    $pdo->beginTransaction();

    // Pastikan pendaftaran berasal dari event milik penyelenggara
    $query = $pdo->prepare("
        SELECT registrations.id, registrations.status
        FROM registrations
        INNER JOIN events
            ON registrations.event_id = events.id
        WHERE registrations.id = ?
        AND events.user_id = ?
        FOR UPDATE
    ");

    $query->execute([
        $registrationId,
        $currentUser['id']
    ]);

    $registration = $query->fetch(PDO::FETCH_ASSOC);

    if (!$registration) {
        $pdo->rollBack();

        http_response_code(404);

        echo json_encode([
            'success' => false,
            'message' => 'Data pendaftaran tidak ditemukan.'
        ]);

        exit;
    }

    if ($registration['status'] !== 'terdaftar') {
        $pdo->rollBack();

        http_response_code(400);

        echo json_encode([
            'success' => false,
            'message' => 'Peserta tidak dapat ditandai hadir.'
        ]);

        exit;
    }

    // Simpan data kehadiran
    $insert = $pdo->prepare("
        INSERT INTO attendances (registration_id, checked_by)
        VALUES (?, ?)
    ");

    $insert->execute([
        $registrationId,
        $currentUser['id']
    ]);

    // Ubah status pendaftaran
    $update = $pdo->prepare("
        UPDATE registrations
        SET status = 'hadir'
        WHERE id = ?
    ");

    $update->execute([$registrationId]);

    $pdo->commit();

    echo json_encode([
        'success' => true,
        'message' => 'Peserta berhasil ditandai hadir.'
    ]);

} catch (PDOException $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Gagal mencatat kehadiran.'
    ]);
}