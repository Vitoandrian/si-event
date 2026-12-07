<?php

require_once __DIR__ . '/../config/auth.php';
require_once __DIR__ . '/../config/database.php';

header('Content-Type: application/json');

requireRole(['penyelenggara']);

try {
    // ==========================================
    // PARAMETER PENCARIAN DAN FILTER
    // ==========================================

    $halaman = max(1, (int) ($_GET['halaman'] ?? 1));
    $batas = (int) ($_GET['batas'] ?? 10);
    $batas = max(1, min($batas, 100));

    $offset = ($halaman - 1) * $batas;

    $pencarian = trim($_GET['pencarian'] ?? '');
    $eventId = $_GET['event_id'] ?? '';
    $status = $_GET['status'] ?? '';

    // ==========================================
    // KONDISI FILTER
    // ==========================================

    $where = "WHERE events.user_id = ?";
    $params = [$currentUser['id']];

    if ($pencarian !== '') {
        $where .= " AND (
            users.nama LIKE ?
            OR users.nim LIKE ?
            OR users.email LIKE ?
        )";

        $keyword = "%{$pencarian}%";

        $params[] = $keyword;
        $params[] = $keyword;
        $params[] = $keyword;
    }

    if ($eventId !== '' && ctype_digit((string) $eventId)) {
        $where .= " AND events.id = ?";
        $params[] = (int) $eventId;
    }

if (in_array($status, ['terdaftar', 'hadir', 'dibatalkan'], true)) {
    $where .= " AND registrations.status = ?";
    $params[] = $status;
}

    // ==========================================
    // MENGHITUNG TOTAL PESERTA
    // ==========================================

    $countQuery = $pdo->prepare("
        SELECT COUNT(*)
        FROM registrations
        INNER JOIN users
            ON registrations.user_id = users.id
        INNER JOIN events
            ON registrations.event_id = events.id
        $where
    ");

    $countQuery->execute($params);

    $totalPeserta = (int) $countQuery->fetchColumn();

    $totalHalaman = max(1, (int) ceil($totalPeserta / $batas));

    // Jika halaman melebihi jumlah halaman, gunakan halaman terakhir.
    $halaman = min($halaman, $totalHalaman);
    $offset = ($halaman - 1) * $batas;

    // ==========================================
    // MENGAMBIL DATA PESERTA
    // ==========================================

    $query = $pdo->prepare("
        SELECT
            registrations.id,
            users.nama,
            users.nim,
            users.email,
            events.nama_event,
            registrations.kode_tiket,
            registrations.status,
            registrations.created_at
        FROM registrations
        INNER JOIN users
            ON registrations.user_id = users.id
        INNER JOIN events
            ON registrations.event_id = events.id
        $where
        ORDER BY registrations.created_at DESC
        LIMIT $batas OFFSET $offset
    ");

    $query->execute($params);

    $participants = $query->fetchAll(PDO::FETCH_ASSOC);

    // ==========================================
    // RESPONS JSON
    // ==========================================

    echo json_encode([
        'success' => true,
        'message' => 'Data peserta berhasil diambil.',
        'data' => $participants,
        'total' => $totalPeserta,
        'halaman' => $halaman,
        'total_halaman' => $totalHalaman,
        'batas' => $batas
    ]);

} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Gagal mengambil data peserta.'
    ]);
}