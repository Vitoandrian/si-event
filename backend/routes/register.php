
<?php

require_once __DIR__ . '/../config/database.php';

header('Content-Type: application/json');

// VALIDASI METODE REQUEST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);

    echo json_encode([
        'success' => false,
        'message' => 'Metode request tidak diizinkan.'
    ]);

    exit;
}

// AMBIL DATA REGISTRASI
$data = json_decode(file_get_contents('php://input'), true);

if (!is_array($data)) {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Data registrasi tidak valid.'
    ]);

    exit;
}

// AMBIL NILAI INPUT
$nama = trim($data['nama'] ?? '');
$nim = trim($data['nim'] ?? '');
$email = trim($data['email'] ?? '');
$password = $data['password'] ?? '';
$role = $data['role'] ?? '';


// VALIDASI ROLE
if (!in_array($role, ['mahasiswa', 'penyelenggara'], true)) {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Jenis akun tidak valid.'
    ]);

    exit;
}


// VALIDASI NAMA
if ($nama === '') {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Nama wajib diisi.'
    ]);

    exit;
}


// VALIDASI NIM KHUSUS MAHASISWA
if ($role === 'mahasiswa' && $nim === '') {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'NIM wajib diisi untuk mahasiswa.'
    ]);

    exit;
}

// PENYELENGGARA TIDAK MENGGUNAKAN NIM
if ($role === 'penyelenggara') {
    $nim = null;
}


// VALIDASI EMAIL
if ($email === '') {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Email wajib diisi.'
    ]);

    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Format email tidak valid.'
    ]);

    exit;
}


// VALIDASI PASSWORD
if (strlen($password) < 8) {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Password minimal 8 karakter.'
    ]);

    exit;
}


try {

    // PERIKSA EMAIL
    $cekEmail = $pdo->prepare(
        "SELECT id FROM users WHERE email = ?"
    );

    $cekEmail->execute([$email]);

    if ($cekEmail->fetch()) {
        http_response_code(409);

        echo json_encode([
            'success' => false,
            'message' => 'Email sudah terdaftar.'
        ]);

        exit;
    }


    // PERIKSA NIM MAHASISWA
    if ($role === 'mahasiswa') {

        $cekNim = $pdo->prepare(
            "SELECT id FROM users WHERE nim = ?"
        );

        $cekNim->execute([$nim]);

        if ($cekNim->fetch()) {
            http_response_code(409);

            echo json_encode([
                'success' => false,
                'message' => 'NIM sudah terdaftar.'
            ]);

            exit;
        }
    }


    // HASH PASSWORD
    $passwordHash = password_hash(
        $password,
        PASSWORD_DEFAULT
    );


    // SIMPAN AKUN KE DATABASE
    $query = $pdo->prepare("
        INSERT INTO users (nama, nim, email, password, role)
        VALUES (?, ?, ?, ?, ?)
    ");

    $query->execute([
        $nama,
        $nim,
        $email,
        $passwordHash,
        $role
    ]);


    // RESPON BERHASIL
    echo json_encode([
        'success' => true,
        'message' => 'Registrasi berhasil.'
    ]);

} catch (PDOException $e) {

    error_log('Registrasi gagal: ' . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Terjadi kesalahan pada server.'
    ]);
}