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

// MENGAMBIL DATA FORM
$namaEvent = trim($_POST['nama_event'] ?? '');
$kategori = trim($_POST['kategori'] ?? '');
$deskripsi = trim($_POST['deskripsi'] ?? '');
$lokasi = trim($_POST['lokasi'] ?? '');
$tanggal = trim($_POST['tanggal'] ?? '');
$kuota = (int) ($_POST['kuota'] ?? 0);

// MENGAMBIL POSISI POSTER
$posterPosition = $_POST['poster_position'] ?? 'center';

$allowedPositions = [
    'center',
    'top',
    'bottom',
    'left',
    'right'
];

if (!in_array($posterPosition, $allowedPositions, true)) {
    $posterPosition = 'center';
}

if (
    $namaEvent === '' ||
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

// PROSES UPLOAD POSTER
$gambar = null;
$pathGambar = null;

if (isset($_FILES['poster']) && $_FILES['poster']['error'] !== UPLOAD_ERR_NO_FILE) {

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

    // VALIDASI JENIS FILE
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

    // NAMA FILE UNIK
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

    $tujuanFile = $folderPoster . $namaFile;

    if (!move_uploaded_file($file['tmp_name'], $tujuanFile)) {
        http_response_code(500);

        echo json_encode([
            'success' => false,
            'message' => 'Poster gagal disimpan ke server.'
        ]);

        exit;
    }

    $gambar = $namaFile;
    $pathGambar = $tujuanFile;
}

try {

    $query = $pdo->prepare("
        INSERT INTO events (
    user_id,
    nama_event,
    kategori,
    deskripsi,
    lokasi,
    tanggal,
    gambar,
    poster_position,
    kuota,
    status
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'menunggu')
    ");

    $query->execute([
        $currentUser['id'],
        $namaEvent,
        $kategori,
        $deskripsi,
        $lokasi,
        $tanggal,
        $gambar,
        $posterPosition,
        $kuota
    ]);

    echo json_encode([
        'success' => true,
        'message' => 'Event berhasil dibuat dan menunggu persetujuan admin.',
        'data' => [
            'id' => $pdo->lastInsertId(),
            'nama_event' => $namaEvent,
            'gambar' => $gambar,
            'status' => 'menunggu'
        ]
    ]);

} catch (PDOException $e) {

    // HAPUS FILE JIKA PENYIMPANAN DATABASE GAGAL
    if ($pathGambar && file_exists($pathGambar)) {
        unlink($pathGambar);
    }

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Gagal menyimpan event.'
    ]);
}