<?php

require_once __DIR__ . '/../config/auth.php';
require_once __DIR__ . '/../config/database.php';

header('Content-Type: application/json');

requireRole(['admin']);

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);

    echo json_encode([
        'success' => false,
        'message' => 'Metode tidak diizinkan.'
    ]);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);

$eventId = $data['event_id'] ?? null;

if (!$eventId || !filter_var($eventId, FILTER_VALIDATE_INT)) {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'ID event tidak valid.'
    ]);
    exit;
}

try {
    $pdo->beginTransaction();

    // Memastikan event tersedia
    $check = $pdo->prepare("
        SELECT id FROM events WHERE id = ?
    ");

    $check->execute([$eventId]);

    if (!$check->fetch()) {
        $pdo->rollBack();

        http_response_code(404);

        echo json_encode([
            'success' => false,
            'message' => 'Event tidak ditemukan.'
        ]);
        exit;
    }

    // Menghapus data kehadiran
    $attendance = $pdo->prepare("
        DELETE attendances
        FROM attendances
        INNER JOIN registrations
            ON attendances.registration_id = registrations.id
        WHERE registrations.event_id = ?
    ");

    $attendance->execute([$eventId]);

    // Menghapus data pendaftaran
    $registration = $pdo->prepare("
        DELETE FROM registrations
        WHERE event_id = ?
    ");

    $registration->execute([$eventId]);

    // Menghapus event
    $delete = $pdo->prepare("
        DELETE FROM events WHERE id = ?
    ");

    $delete->execute([$eventId]);

    $pdo->commit();

    echo json_encode([
        'success' => true,
        'message' => 'Event berhasil dihapus.'
    ]);

} catch (PDOException $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Gagal menghapus event.'
    ]);
}