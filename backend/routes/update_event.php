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

// MENGAMBIL DATA FORM
$id = $_POST['id'] ?? null;
$nama_event = trim($_POST['nama_event'] ?? '');
$kategori = trim($_POST['kategori'] ?? '');
$deskripsi = trim($_POST['deskripsi'] ?? '');
$lokasi = trim($_POST['lokasi'] ?? '');
$tanggal = $_POST['tanggal'] ?? '';
$kuota = (int) ($_POST['kuota'] ?? 0);

if (
    !$id ||
    $nama_event === '' ||
    $kategori === '' ||
    $lokasi === '' ||
    $tanggal === '' ||
    $kuota <= 0
) {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Semua data wajib diisi dengan benar.'
    ]);

    exit;
}

try {

    // MEMASTIKAN EVENT MILIK PENYELENGGARA
$check = $pdo->prepare("
    SELECT id, gambar, poster_position
    FROM events
    WHERE id = ?
    AND user_id = ?
");

    $check->execute([
        $id,
        $currentUser['id']
    ]);

    $eventLama = $check->fetch(PDO::FETCH_ASSOC);

    if (!$eventLama) {
        http_response_code(404);

        echo json_encode([
            'success' => false,
            'message' => 'Event tidak ditemukan.'
        ]);

        exit;
    }

    // MENGAMBIL DAN MEMVALIDASI POSISI POSTER
$allowedPositions = [
    'center',
    'top',
    'bottom',
    'left',
    'right'
];

$posterPosition = $_POST['poster_position'] ?? $eventLama['poster_position'];

if (!in_array($posterPosition, $allowedPositions, true)) {
    $posterPosition = $eventLama['poster_position'];
}

    // POSTER LAMA DIPERTAHANKAN SECARA DEFAULT
    $gambar = $eventLama['gambar'];
    $pathGambarBaru = null;

    // PROSES UPLOAD POSTER BARU
    if (
        isset($_FILES['poster']) &&
        $_FILES['poster']['error'] !== UPLOAD_ERR_NO_FILE
    ) {

        $file = $_FILES['poster'];

        if ($file['error'] !== UPLOAD_ERR_OK) {
            http_response_code(400);

            echo json_encode([
                'success' => false,
                'message' => 'Gagal mengunggah poster.'
            ]);

            exit;
        }

        // BATAS UKURAN 2 MB
        if ($file['size'] > 2 * 1024 * 1024) {
            http_response_code(400);

            echo json_encode([
                'success' => false,
                'message' => 'Ukuran poster maksimal 2 MB.'
            ]);

            exit;
        }

        // VALIDASI FORMAT FILE
        $finfo = new finfo(FILEINFO_MIME_TYPE);
        $mimeType = $finfo->file($file['tmp_name']);

        $allowedTypes = [
            'image/jpeg' => 'jpg',
            'image/png' => 'png',
            'image/webp' => 'webp'
        ];

        if (!isset($allowedTypes[$mimeType])) {
            http_response_code(400);

            echo json_encode([
                'success' => false,
                'message' => 'Format poster harus JPG, PNG, atau WEBP.'
            ]);

            exit;
        }

        // MEMBUAT NAMA FILE UNIK
        $namaFile = bin2hex(random_bytes(16)) . '.' . $allowedTypes[$mimeType];

        $folderPoster = __DIR__ . '/../uploads/posters/';

        if (!is_dir($folderPoster)) {
            http_response_code(500);

            echo json_encode([
                'success' => false,
                'message' => 'Folder penyimpanan poster tidak ditemukan.'
            ]);

            exit;
        }

        $pathGambarBaru = $folderPoster . $namaFile;

        if (!move_uploaded_file($file['tmp_name'], $pathGambarBaru)) {
            http_response_code(500);

            echo json_encode([
                'success' => false,
                'message' => 'Poster gagal disimpan ke server.'
            ]);

            exit;
        }

        $gambar = $namaFile;
    }

    // MEMPERBARUI DATA EVENT
    $query = $pdo->prepare("
        UPDATE events
        SET
            nama_event = ?,
            kategori = ?,
            deskripsi = ?,
            lokasi = ?,
            tanggal = ?,
            gambar = ?,
            poster_position = ?,
            kuota = ?
        WHERE id = ?
        AND user_id = ?
    ");

    $query->execute([
        $nama_event,
        $kategori,
        $deskripsi,
        $lokasi,
        $tanggal,
        $gambar,
        $posterPosition,
        $kuota,
        $id,
        $currentUser['id']
    ]);

    // HAPUS POSTER LAMA JIKA POSTER BARU BERHASIL DISIMPAN
    if ($pathGambarBaru && !empty($eventLama['gambar'])) {

        $pathGambarLama = __DIR__ . '/../uploads/posters/' . basename($eventLama['gambar']);

        if (is_file($pathGambarLama)) {
            unlink($pathGambarLama);
        }
    }

    echo json_encode([
        'success' => true,
        'message' => 'Event berhasil diperbarui.',
        'data' => [
            'id' => $id,
            'gambar' => $gambar
        ]
    ]);

} catch (Throwable $e) {

    // HAPUS POSTER BARU JIKA PROSES GAGAL
    if (
        isset($pathGambarBaru) &&
        $pathGambarBaru &&
        file_exists($pathGambarBaru)
    ) {
        unlink($pathGambarBaru);
    }

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Gagal memperbarui event.'
    ]);
}