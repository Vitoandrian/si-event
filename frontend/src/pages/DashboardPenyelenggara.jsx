import { useEffect, useState } from 'react'
import { Html5Qrcode } from 'html5-qrcode'

function DashboardPenyelenggara({ onKembali, onLogout }) {
  // ==========================================
  // STATE / PENYIMPANAN DATA
  // ==========================================

  const [tampilForm, setTampilForm] = useState(false)
  const [halamanAktif, setHalamanAktif] = useState('Dashboard')
  const [loading, setLoading] = useState(false)

  // Data Event
  const [daftarEvent, setDaftarEvent] = useState([])
  const [loadingEvent, setLoadingEvent] = useState(true)
  const [eventEdit, setEventEdit] = useState(null)

  // PREVIEW POSTER EVENT
  const [posterPreview, setPosterPreview] = useState('')

  // POSISI POSTER EVENT
  const [posterPosition, setPosterPosition] = useState('center')

  // NOTIFIKASI TAMBAH EVENT
  const [notifikasiEvent, setNotifikasiEvent] = useState(null)

  // MODAL KONFIRMASI HAPUS EVENT
  const [eventHapusId, setEventHapusId] = useState(null)
  const [loadingHapusEvent, setLoadingHapusEvent] = useState(false)

  // MODAL KONFIRMASI KEHADIRAN
  const [kehadiranKonfirmasiId, setKehadiranKonfirmasiId] = useState(null)
  const [loadingTandaiHadir, setLoadingTandaiHadir] = useState(false)

    // STATE SCANNER QR CODE
  const [tampilScanner, setTampilScanner] = useState(false)
  const [hasilScan, setHasilScan] = useState(null)
  const [loadingScan, setLoadingScan] = useState(false)
  const [pesanScan, setPesanScan] = useState(null)

  // STATISTIK STATUS EVENT
  const statistikStatusEvent = [
    {
      label: 'Disetujui',
      jumlah: daftarEvent.filter(event => event.status === 'aktif').length,
      warna: 'bg-green-500',
      teks: 'text-green-700',
    },
    {
      label: 'Menunggu Verifikasi',
      jumlah: daftarEvent.filter(event => event.status === 'menunggu').length,
      warna: 'bg-yellow-400',
      teks: 'text-yellow-700',
    },
    {
      label: 'Ditolak',
      jumlah: daftarEvent.filter(event => event.status === 'ditolak').length,
      warna: 'bg-red-500',
      teks: 'text-red-700',
    },
  ]

  // NOTIFIKASI OTOMATIS HILANG
useEffect(() => {
  if (!notifikasiEvent) return

  const timer = setTimeout(() => {
    setNotifikasiEvent(null)
  }, 3000)

  return () => clearTimeout(timer)
}, [notifikasiEvent])

  // Data Peserta
  const [daftarPeserta, setDaftarPeserta] = useState([])
  const [loadingPeserta, setLoadingPeserta] = useState(false)

  // PENCARIAN DAN FILTER PESERTA
const [pencarianPeserta, setPencarianPeserta] = useState('')
const [filterEventPeserta, setFilterEventPeserta] = useState('')
const [filterStatusPeserta, setFilterStatusPeserta] = useState('')

// PAGINATION PESERTA
const [halamanPeserta, setHalamanPeserta] = useState(1)
const [totalPeserta, setTotalPeserta] = useState(0)
const [totalHalamanPeserta, setTotalHalamanPeserta] = useState(1)
const [batasPeserta] = useState(10)

  // Data Kehadiran
  const [daftarKehadiran, setDaftarKehadiran] = useState([])
  const [loadingKehadiran, setLoadingKehadiran] = useState(false)

  // Data Laporan
  const [dataLaporan, setDataLaporan] = useState(null)
  const [loadingLaporan, setLoadingLaporan] = useState(false)
  

  // PENGATURAN AKUN PENYELENGGARA
const [formAkun, setFormAkun] = useState({
  nama: '',
  email: '',
  password_lama: '',
  password_baru: '',
})
const [dataAkunAwal, setDataAkunAwal] = useState({
  nama: '',
  email: '',
})

const [loadingAkun, setLoadingAkun] = useState(false)
const [notifikasiAkun, setNotifikasiAkun] = useState(null)

// NOTIFIKASI AKUN OTOMATIS HILANG
useEffect(() => {
  if (!notifikasiAkun) return

  const timer = setTimeout(() => {
    setNotifikasiAkun(null)
  }, 3000)

  return () => clearTimeout(timer)
}, [notifikasiAkun])

   // Data Notifikasi
   const [daftarNotifikasi, setDaftarNotifikasi] = useState([])
   const [loadingNotifikasi, setLoadingNotifikasi] = useState(false)
   const [tampilNotifikasi, setTampilNotifikasi] = useState(false)

   // MODAL KONFIRMASI HAPUS NOTIFIKASI
   const [notifikasiHapusId, setNotifikasiHapusId] = useState(null)
   const [loadingHapusNotifikasi, setLoadingHapusNotifikasi] = useState(false)

  // ==========================================
  // MENGAMBIL DATA EVENT
  // ==========================================

  async function ambilEvent() {
    try {
      const response = await fetch('/api/routes/my_events.php', {
        credentials: 'include',
      })

      const result = await response.json()

      if (response.ok && result.success) {
        setDaftarEvent(result.data)
      }
    } catch (error) {
      console.error('Gagal mengambil daftar event:', error)
    } finally {
      setLoadingEvent(false)
    }
  }

// MENGAMBIL DATA AKUN PENYELENGGARA
async function ambilAkunPenyelenggara() {
  try {
    const response = await fetch('/api/routes/check_session.php', {
      credentials: 'include',
    })

    const result = await response.json()

    if (response.ok && result.success) {
      setFormAkun((prev) => ({
        ...prev,
        nama: result.data.nama || '',
        email: result.data.email || '',
      }))

      setDataAkunAwal({
        nama: result.data.nama || '',
        email: result.data.email || '',
      })
    }
  } catch (error) {
    console.error('Gagal mengambil data akun penyelenggara:', error)
  }
}

// MENYIMPAN PERUBAHAN AKUN PENYELENGGARA
async function handleSimpanAkun() {
  if (!formAkun.nama.trim() || !formAkun.email.trim()) {
    setNotifikasiAkun({
      tipe: 'error',
      pesan: 'Nama organisasi dan email wajib diisi.',
    })
    return
  }
const adaPerubahan =
  formAkun.nama.trim() !== dataAkunAwal.nama ||
  formAkun.email.trim() !== dataAkunAwal.email ||
  formAkun.password_baru.trim() !== ''

if (!adaPerubahan) {
  setNotifikasiAkun({
    tipe: 'error',
    pesan: 'Belum ada perubahan pada pengaturan akun.',
  })
  return
}
  if (!formAkun.password_lama.trim()) {
    setNotifikasiAkun({
      tipe: 'error',
      pesan: 'Masukkan password lama untuk menyimpan perubahan.',
    })
    return
  }

  if (
    formAkun.password_baru !== '' &&
    formAkun.password_baru.length < 8
  ) {
    setNotifikasiAkun({
      tipe: 'error',
      pesan: 'Password baru minimal 8 karakter.',
    })
    return
  }

  setLoadingAkun(true)
  setNotifikasiAkun(null)

  try {
    const response = await fetch('/api/routes/organizer_update_account.php', {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(formAkun),
    })

    const result = await response.json()

    if (!response.ok || !result.success) {
      setNotifikasiAkun({
        tipe: 'error',
        pesan: result.message || 'Gagal memperbarui akun.',
      })
      return
    }

    setFormAkun((prev) => ({
      ...prev,
      nama: result.data.nama || prev.nama,
      email: result.data.email || prev.email,
      password_lama: '',
      password_baru: '',
    }))
    setDataAkunAwal({
  nama: result.data.nama || formAkun.nama,
  email: result.data.email || formAkun.email,
})

    setNotifikasiAkun({
      tipe: 'success',
      pesan: result.message || 'Pengaturan akun berhasil diperbarui.',
    })

  } catch (error) {
    console.error('Gagal menyimpan akun:', error)

    setNotifikasiAkun({
      tipe: 'error',
      pesan: 'Terjadi kesalahan saat menghubungi server.',
    })

  } finally {
    setLoadingAkun(false)
  }
}

// MEMUAT DATA AKUN SAAT HALAMAN PENGATURAN DIBUKA
useEffect(() => {
  if (halamanAktif === 'Pengaturan Akun') {
    ambilAkunPenyelenggara()
  }
}, [halamanAktif])

  // ==========================================
  // MENGAMBIL DATA PESERTA
  // ==========================================

async function ambilPeserta() {
  setLoadingPeserta(true)

  try {
    const params = new URLSearchParams({
      halaman: halamanPeserta,
      batas: batasPeserta,
      pencarian: pencarianPeserta,
      event_id: filterEventPeserta,
      status: filterStatusPeserta,
    })

    const response = await fetch(
      `/api/routes/participants.php?${params.toString()}`,
      {
        credentials: 'include',
      }
    )

    const result = await response.json()

    if (response.ok && result.success) {
      setDaftarPeserta(result.data)
      setTotalPeserta(result.total)
      setTotalHalamanPeserta(result.total_halaman)
    }
  } catch (error) {
    console.error('Gagal mengambil data peserta:', error)
  } finally {
    setLoadingPeserta(false)
  }
}


  // ==========================================
  // MENGAMBIL DATA KEHADIRAN
  // ==========================================

  async function ambilKehadiran() {
    setLoadingKehadiran(true)

    try {
      const response = await fetch('/api/routes/attendance_list.php', {
        credentials: 'include',
      })

      const result = await response.json()

      if (response.ok && result.success) {
        setDaftarKehadiran(result.data)
      }
    } catch (error) {
      console.error('Gagal mengambil data kehadiran:', error)
    } finally {
      setLoadingKehadiran(false)
    }
  }

    // ==========================================
  // VERIFIKASI TIKET HASIL SCAN QR
  // ==========================================

  async function verifikasiTiket(kodeTiket) {
    setLoadingScan(true)
    setPesanScan(null)
    setHasilScan(null)

    try {
      const response = await fetch('/api/routes/scan_ticket.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          kode_tiket: kodeTiket,
        }),
      })

      const result = await response.json()

      if (response.ok && result.success) {
        setHasilScan(result.data)

        setPesanScan({
          success: true,
          message: result.message,
        })

        // Perbarui tabel kehadiran
        await ambilKehadiran()
      } else {
        setPesanScan({
          success: false,
          message: result.message || 'Tiket gagal diverifikasi.',
        })
      }
    } catch (error) {
      console.error('Gagal memverifikasi tiket:', error)

      setPesanScan({
        success: false,
        message: 'Terjadi kesalahan saat menghubungi server.',
      })
    } finally {
      setLoadingScan(false)
    }
  }

    // ==========================================
  // MENGAKTIFKAN KAMERA SCANNER QR
  // ==========================================

  useEffect(() => {
    if (!tampilScanner) return

    const scanner = new Html5Qrcode('eventin-qr-reader')

    let scannerAktif = false
    let dibersihkan = false
    let sudahScan = false

    scanner.start(
      { facingMode: 'environment' },
      {
        fps: 10,
        qrbox: {
          width: 250,
          height: 250,
        },
      },
      async (decodedText) => {
        if (sudahScan || dibersihkan) return

        sudahScan = true

        setTampilScanner(false)

        await verifikasiTiket(decodedText.trim())
      },
      () => {}
    )
    .then(() => {
      scannerAktif = true

      if (dibersihkan) {
        scanner.stop().then(() => scanner.clear()).catch(() => {})
      }
    })
    .catch((error) => {
      console.error('Gagal mengaktifkan kamera:', error)

      if (!dibersihkan) {
        setPesanScan({
          success: false,
          message: 'Kamera tidak dapat diakses. Periksa izin kamera pada browser.',
        })

        setTampilScanner(false)
      }
    })

    return () => {
      dibersihkan = true

      if (scannerAktif) {
        scanner.stop()
          .then(() => scanner.clear())
          .catch(() => {})
      }
    }
  }, [tampilScanner])

    // ==========================================
  // MENANDAI KEHADIRAN PESERTA
  // ==========================================

// MEMBUKA MODAL KONFIRMASI KEHADIRAN
function handleTandaiHadir(registrationId) {
  setKehadiranKonfirmasiId(registrationId)
}

// PROSES MENANDAI PESERTA HADIR
async function handleKonfirmasiTandaiHadir() {
  if (kehadiranKonfirmasiId === null) return

  setLoadingTandaiHadir(true)

  try {
    const response = await fetch('/api/routes/check_attendance.php', {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        registration_id: kehadiranKonfirmasiId,
      }),
    })

    const result = await response.json()

    if (!response.ok || !result.success) {
      setNotifikasiEvent({
        pesan: result.message || 'Gagal mencatat kehadiran.',
        tipe: 'error',
      })
      return
    }

    setKehadiranKonfirmasiId(null)

    setNotifikasiEvent({
      pesan: result.message || 'Kehadiran peserta berhasil dicatat!',
      tipe: 'success',
    })

    await ambilKehadiran()
    await ambilPeserta()

  } catch (error) {
    console.error('Gagal mencatat kehadiran:', error)

    setNotifikasiEvent({
      pesan: 'Tidak dapat terhubung ke server.',
      tipe: 'error',
    })

  } finally {
    setLoadingTandaiHadir(false)
  }
}

  // ==========================================
  // MENGAMBIL DATA LAPORAN
  // ==========================================

  async function ambilLaporan() {
    setLoadingLaporan(true)

    try {
      const response = await fetch('/api/routes/report.php', {
        credentials: 'include',
      })

      const result = await response.json()

      if (response.ok && result.success) {
        setDataLaporan(result.data)
      }
    } catch (error) {
      console.error('Gagal mengambil laporan:', error)
    } finally {
      setLoadingLaporan(false)
    }
  }

  // ==========================================
// MENGAMBIL DATA NOTIFIKASI
// ==========================================

async function ambilNotifikasi() {
  setLoadingNotifikasi(true)

  try {
    const response = await fetch('/api/routes/notifications.php', {
      credentials: 'include',
    })

    const result = await response.json()

    if (response.ok && result.success) {
      setDaftarNotifikasi(result.data)
    }
  } catch (error) {
    console.error('Gagal mengambil notifikasi:', error)
  } finally {
    setLoadingNotifikasi(false)
  }
}

// MENANDAI NOTIFIKASI SUDAH DIBACA
async function tandaiNotifikasiDibaca(id) {
  try {
    const response = await fetch('/api/routes/mark_notification_read.php', {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ id }),
    })

    const result = await response.json()

    if (response.ok && result.success) {
      setDaftarNotifikasi(prev =>
        prev.map(notifikasi =>
          notifikasi.id === id
            ? { ...notifikasi, dibaca: 1 }
            : notifikasi
        )
      )
    }
  } catch (error) {
    console.error('Gagal menandai notifikasi:', error)
  }
}

// MEMBUKA MODAL KONFIRMASI HAPUS NOTIFIKASI
function hapusNotifikasi(id) {
  setNotifikasiHapusId(id)
}

// PROSES HAPUS NOTIFIKASI
async function handleKonfirmasiHapusNotifikasi() {
  if (notifikasiHapusId === null) return

  setLoadingHapusNotifikasi(true)

  try {
    const response = await fetch('/api/routes/delete_notification.php', {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ id: notifikasiHapusId }),
    })

    const result = await response.json()

    if (!response.ok || !result.success) {
      setNotifikasiEvent({
        pesan: result.message || 'Gagal menghapus notifikasi.',
        tipe: 'error',
      })
      return
    }

    setDaftarNotifikasi(prev =>
      prev.filter(
        notifikasi => Number(notifikasi.id) !== Number(notifikasiHapusId)
      )
    )

    setNotifikasiHapusId(null)

    setNotifikasiEvent({
      pesan: result.message || 'Notifikasi berhasil dihapus!',
      tipe: 'success',
    })

  } catch (error) {
    console.error('Gagal menghapus notifikasi:', error)

    setNotifikasiEvent({
      pesan: 'Tidak dapat terhubung ke server.',
      tipe: 'error',
    })
  } finally {
    setLoadingHapusNotifikasi(false)
  }
}

// MENANDAI SEMUA NOTIFIKASI SUDAH DIBACA
async function tandaiSemuaNotifikasiDibaca() {
  try {
    const response = await fetch(
      '/api/routes/mark_all_notifications_read.php',
      {
        method: 'POST',
        credentials: 'include',
      }
    )

    const result = await response.json()

    if (response.ok && result.success) {
      setDaftarNotifikasi(prev =>
        prev.map(notifikasi => ({
          ...notifikasi,
          dibaca: 1,
        }))
      )
    }
  } catch (error) {
    console.error('Gagal menandai semua notifikasi:', error)
  }
}

  // ==========================================
  // MEMUAT SELURUH DATA SAAT HALAMAN DIBUKA
  // ==========================================
// MEMUAT DATA DASHBOARD
useEffect(() => {
  ambilEvent()
  ambilKehadiran()
  ambilLaporan()
  ambilNotifikasi()
}, [])

// MEMUAT DATA PESERTA SAAT FILTER ATAU HALAMAN BERUBAH
useEffect(() => {
  ambilPeserta()
}, [
  halamanPeserta,
  pencarianPeserta,
  filterEventPeserta,
  filterStatusPeserta,
])

  // ==========================================
  // MENGEDIT EVENT
  // ==========================================

function handleEditEvent(event) {
  setEventEdit(event)
  setPosterPosition(event.poster_position || 'center')
  setTampilForm(true)

  // MENAMPILKAN POSTER LAMA
  setPosterPreview(
    event.gambar
      ? `/api/uploads/posters/${event.gambar}`
      : ''
  )

  // Arahkan halaman ke form edit setelah form ditampilkan
  setTimeout(() => {
    document.getElementById('form-event')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }, 100)
}

  // ==========================================
  // MENGHAPUS EVENT
  // ==========================================

// MEMBUKA MODAL KONFIRMASI HAPUS EVENT
function handleHapusEvent(id) {
  setEventHapusId(id)
}

// PROSES HAPUS EVENT
async function handleKonfirmasiHapusEvent() {
  if (eventHapusId === null) return

  setLoadingHapusEvent(true)

  try {
    const response = await fetch('/api/routes/delete_event.php', {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ id: eventHapusId }),
    })

    const result = await response.json()

    if (!response.ok || !result.success) {
      setNotifikasiEvent({
        pesan: result.message || 'Gagal menghapus event.',
        tipe: 'error',
      })
      return
    }

    setEventHapusId(null)

    setNotifikasiEvent({
      pesan: result.message || 'Event berhasil dihapus!',
      tipe: 'success',
    })

    await ambilEvent()

  } catch (error) {
    console.error('Gagal menghapus event:', error)

    setNotifikasiEvent({
      pesan: 'Tidak dapat terhubung ke server.',
      tipe: 'error',
    })

  } finally {
    setLoadingHapusEvent(false)
  }
}

  // ==========================================
  // DAFTAR MENU SIDEBAR
  // ==========================================
const menu = [
  'Dashboard',
  'Kelola Event',
  'Data Peserta',
  'Kehadiran',
  'Laporan',
  'Pengaturan Akun',
]

  // MEMBACA POSTER UNTUK PREVIEW
function handlePosterChange(e) {
  const file = e.target.files[0]

  if (!file) {
    setPosterPreview('')
    return
  }

  // Validasi format poster
  const formatDiizinkan = [
    'image/jpeg',
    'image/png',
    'image/webp',
  ]

  if (!formatDiizinkan.includes(file.type)) {
    setNotifikasiEvent({
  pesan: 'Format poster harus JPG, PNG, atau WEBP.',
  tipe: 'error',
})

    e.target.value = ''
    setPosterPreview('')
    return
  }

  // Validasi ukuran maksimal 2 MB
  if (file.size > 2 * 1024 * 1024) {
    setNotifikasiEvent({
  pesan: 'Ukuran poster maksimal 2 MB.',
  tipe: 'error',
})

    e.target.value = ''
    setPosterPreview('')
    return
  }

  // Menampilkan preview poster
  const previewURL = URL.createObjectURL(file)
  setPosterPreview(previewURL)
}

  // ==========================================
  // MENAMBAH DAN MEMPERBARUI EVENT
  // ==========================================

async function handleTambahEvent(e) {
  e.preventDefault()

    // VALIDASI KOLOM WAJIB
  const kolomWajib = e.currentTarget.querySelectorAll('[required]')

  for (const kolom of kolomWajib) {
    if (!String(kolom.value || '').trim()) {
      const label = kolom.closest('div')?.querySelector('label')
      const namaKolom = label?.innerText || 'Kolom ini'

      setNotifikasiEvent({
        pesan: `${namaKolom} wajib diisi.`,
        tipe: 'error',
      })

      kolom.focus()
      return
    }
  }
  
// VALIDASI TANGGAL EVENT
const tanggalEvent = e.currentTarget.elements.tanggal.value

const sekarang = new Date()

const formatTanggal = (tanggal) => {
  const tahun = tanggal.getFullYear()
  const bulan = String(tanggal.getMonth() + 1).padStart(2, '0')
  const hari = String(tanggal.getDate()).padStart(2, '0')

  return `${tahun}-${bulan}-${hari}`
}

const tanggalHariIni = formatTanggal(sekarang)

const batasMaksimal = new Date(sekarang)
batasMaksimal.setFullYear(batasMaksimal.getFullYear() + 2)

const tanggalMaksimal = formatTanggal(batasMaksimal)

if (!tanggalEvent) {
  setNotifikasiEvent({
    pesan: 'Tanggal event wajib diisi.',
    tipe: 'error',
  })
  return
}

if (tanggalEvent < tanggalHariIni) {
  setNotifikasiEvent({
    pesan: 'Tanggal event tidak boleh melewati tanggal hari ini.',
    tipe: 'error',
  })
  return
}

if (tanggalEvent > tanggalMaksimal) {
  setNotifikasiEvent({
    pesan: 'Tanggal event maksimal 2 tahun dari hari ini.',
    tipe: 'error',
  })
  return
}
  const formData = new FormData(e.target)

  // Menyimpan posisi tampilan poster
formData.append('poster_position', posterPosition)

  // Menambahkan ID jika sedang mengedit event
  if (eventEdit) {
    formData.append('id', eventEdit.id)
  }

  setLoading(true)

  try {
    const response = await fetch(
      eventEdit
        ? '/api/routes/update_event.php'
        : '/api/routes/create_event.php',
      {
        method: 'POST',
        credentials: 'include',
        body: formData,
      }
    )

    const result = await response.json()

    if (!response.ok || !result.success) {
      setNotifikasiEvent({
        pesan: result.message || 'Gagal menyimpan event.',
        tipe: 'error',
      })
      return
    }

    setNotifikasiEvent({
      pesan: result.message || 'Event berhasil disimpan!',
      tipe: 'success',
    })

    // Memuat ulang daftar event
    await ambilEvent()

    // Mengembalikan form ke kondisi awal
    setEventEdit(null)
    setTampilForm(false)
    e.target.reset()
    


  } catch (error) {
    console.error('Gagal menyimpan event:', error)

    setNotifikasiEvent({
      pesan: 'Tidak dapat terhubung ke server.',
      tipe: 'error',
    })

  } finally {
    setLoading(false)
  }
}

  // ==========================================
  // TAMPILAN DASHBOARD PENYELENGGARA
  // ==========================================

  return (
    <div className="flex min-h-screen bg-[#F5F7FB]">

      {/* NOTIFIKASI TAMBAH EVENT */}
      {notifikasiEvent && (
        <div className="fixed right-6 top-6 z-[120] w-full max-w-sm">
          <div
            className={`flex items-start gap-4 rounded-2xl border bg-white p-5 shadow-2xl ${
              notifikasiEvent.tipe === 'success'
                ? 'border-green-100'
                : 'border-red-100'
            }`}
          >
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xl ${
                notifikasiEvent.tipe === 'success'
                  ? 'bg-green-100 text-green-600'
                  : 'bg-red-100 text-red-600'
              }`}
            >
              {notifikasiEvent.tipe === 'success' ? '✓' : '✕'}
            </div>

            <div className="flex-1">
              <h3
                className={`font-bold ${
                  notifikasiEvent.tipe === 'success'
                    ? 'text-green-700'
                    : 'text-red-700'
                }`}
              >
                {notifikasiEvent.tipe === 'success'
                  ? 'Berhasil!'
                  : 'Terjadi Kesalahan'}
              </h3>

              <p className="mt-1 text-sm text-slate-600">
                {notifikasiEvent.pesan}
              </p>
            </div>

            <button
              onClick={() => setNotifikasiEvent(null)}
              className="text-slate-400 hover:text-slate-700"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* SIDEBAR */}
      {/* ========================================== */}

     {/* SIDEBAR MODERN */}
<aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col overflow-hidden border-r border-white/10 bg-[#102C52] p-5 text-white shadow-2xl">

  {/* LOGO */}
  <div className="border-b border-white/10 px-3 pb-7 pt-3">
    <h1 className="text-3xl font-black tracking-wider">
      SI-EVENT<span className="text-yellow-400">.</span>
    </h1>

    <div className="mt-3 inline-flex items-center gap-2 rounded-lg bg-blue-400/10 px-3 py-2">
      <span className="h-2 w-2 rounded-full bg-green-400"></span>
      <span className="text-xs font-semibold tracking-wide text-blue-200">
        PANEL PENYELENGGARA
      </span>
    </div>
  </div>

  {/* NAVIGASI */}
  <div className="mt-8 flex-1">

    <p className="mb-4 px-3 text-[11px] font-bold uppercase tracking-[0.2em] text-blue-300/60">
      Menu Utama
    </p>

    <div className="space-y-2">

      {menu.map((item) => (
        <button
          key={item}
onClick={() => {
  setHalamanAktif(item)

  if (item === 'Kelola Event') {
    setTampilForm(true)
    setEventEdit(null)
  } else {
    setTampilForm(false)
    setEventEdit(null)
  }
}}
          className={`group flex w-full items-center gap-4 rounded-xl px-4 py-3.5 text-left text-sm font-semibold transition-all duration-300 ${
            halamanAktif === item
              ? 'bg-blue-500 text-white shadow-lg shadow-blue-950/30'
              : 'text-blue-100/70 hover:bg-white/10 hover:text-white'
          }`}
        >

          <span className={`flex h-9 w-9 items-center justify-center rounded-lg text-lg transition ${
            halamanAktif === item
              ? 'bg-white/15 text-white'
              : 'bg-white/5 text-blue-200 group-hover:bg-white/10'
          }`}>
            {item === 'Dashboard' ? '▦' :
              item === 'Kelola Event' ? '▣' :
              item === 'Data Peserta' ? '♙' :
              item === 'Kehadiran' ? '✓' :
              item === 'Laporan' ? '▤' :
item === 'Pengaturan Akun' ? '⚙' : '•'}
          </span>

          <span className="flex-1">
            {item}
          </span>

          {halamanAktif === item && (
            <span className="h-2 w-2 rounded-full bg-yellow-400"></span>
          )}

        </button>
      ))}

    </div>
  </div>

  {/* LOGOUT */}
{/* LOGOUT */}
<div className="mt-auto shrink-0 border-t border-white/10 pt-5">

  <button
    onClick={onLogout}
    className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-300 transition-all duration-200 hover:bg-red-500/10 hover:text-red-200"
  >
<span className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-500/10 text-red-300">
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <path d="M16 17l5-5-5-5" />
    <path d="M21 12H9" />
  </svg>
</span>

    <span>Keluar</span>
  </button>

</div>

</aside>

      {/* ========================================== */}
      {/* KONTEN UTAMA */}
      {/* ========================================== */}

      <main className="min-w-0 flex-1 p-8 lg:px-10">
        <div className="mx-auto w-full max-w-7xl">

          {/* ========================================== */}
          {/* KONTEN DATA PESERTA */}
          {/* ========================================== */}

          {halamanAktif === 'Data Peserta' ? (
            <div>
              <h2 className="text-3xl font-black text-[#163B70]">
                Data Peserta
              </h2>

              <p className="mt-2 text-slate-500">
                Daftar mahasiswa yang mendaftar pada event kamu.
              </p>

{/* TABEL PESERTA */}
<div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

  {/* HEADER TABEL */}
  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
    <div>
      <h3 className="text-lg font-black text-[#163B70]">
        Daftar Peserta
      </h3>
      <p className="mt-1 text-sm text-slate-500">
        Informasi mahasiswa yang telah mendaftar event.
      </p>
    </div>

    <span className="rounded-xl bg-blue-50 px-4 py-2 text-sm font-bold text-blue-700">
      {totalPeserta} Peserta
    </span>
  </div>

{/* PENCARIAN DAN FILTER PESERTA */}
<div className="grid grid-cols-1 gap-4 border-b border-slate-100 bg-slate-50/70 p-5 md:grid-cols-2 lg:grid-cols-3">

  {/* PENCARIAN */}
  <div>
    <label className="mb-2 block text-sm font-bold text-slate-600">
      Cari Peserta
    </label>

    <input
      type="text"
      value={pencarianPeserta}
      onChange={(e) => {
        setPencarianPeserta(e.target.value)
        setHalamanPeserta(1)
      }}
      placeholder="Cari nama, NIM, atau email..."
      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
    />
  </div>

  {/* FILTER EVENT */}
  <div>
    <label className="mb-2 block text-sm font-bold text-slate-600">
      Filter Event
    </label>

    <select
      value={filterEventPeserta}
      onChange={(e) => {
        setFilterEventPeserta(e.target.value)
        setHalamanPeserta(1)
      }}
      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
    >
      <option value="">Semua Event</option>

      {daftarEvent.map((event) => (
        <option key={event.id} value={event.id}>
          {event.nama_event}
        </option>
      ))}
    </select>
  </div>

  {/* FILTER STATUS */}
  <div>
    <label className="mb-2 block text-sm font-bold text-slate-600">
      Filter Status
    </label>

<select
  value={filterStatusPeserta}
  onChange={(e) => {
    setFilterStatusPeserta(e.target.value)
    setHalamanPeserta(1)
  }}
  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
>
  <option value="">Semua Status</option>
  <option value="terdaftar">Terdaftar</option>
  <option value="hadir">Hadir</option>
  <option value="dibatalkan">Dibatalkan</option>
</select>
  </div>

</div>

{/* ISI TABEL */}
<div className="overflow-x-auto">
  <table className="w-full min-w-[950px] text-left">
    <thead className="bg-[#163B70] text-xs uppercase tracking-wider text-white">
      <tr>
        <th className="px-5 py-4">No</th>
        <th className="px-5 py-4">Nama Mahasiswa</th>
        <th className="px-5 py-4">NIM</th>
        <th className="px-5 py-4">Email</th>
        <th className="px-5 py-4">Nama Event</th>
        <th className="px-5 py-4">Kode Tiket</th>
        <th className="px-5 py-4">Status</th>
      </tr>
    </thead>

    <tbody className="divide-y divide-slate-100">
      {loadingPeserta ? (
        <tr>
          <td colSpan="7" className="p-10 text-center text-slate-500">
            Memuat data peserta...
          </td>
        </tr>
      ) : daftarPeserta.length === 0 ? (
        <tr>
          <td colSpan="7" className="p-10 text-center">
            <div className="text-4xl">👥</div>
            <p className="mt-3 font-bold text-slate-600">
              Belum Ada Peserta
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Peserta yang mendaftar akan muncul di sini.
            </p>
          </td>
        </tr>
      ) : (
        daftarPeserta.map((peserta, index) => (
          <tr
            key={peserta.id}
            className="text-sm transition hover:bg-blue-50/50"
          >
            <td className="px-5 py-4 text-slate-500">
              {(halamanPeserta - 1) * batasPeserta + index + 1}
            </td>

            <td className="px-5 py-4 font-bold text-slate-700">
              {peserta.nama}
            </td>

            <td className="px-5 py-4 text-slate-600">
              {peserta.nim || '-'}
            </td>

            <td className="px-5 py-4 text-slate-600">
              {peserta.email}
            </td>

            <td className="px-5 py-4 font-medium text-slate-700">
              {peserta.nama_event}
            </td>

            <td className="px-5 py-4">
              <span className="rounded-lg bg-slate-100 px-3 py-2 font-mono text-xs font-bold text-[#163B70]">
                {peserta.kode_tiket}
              </span>
            </td>

            <td className="px-5 py-4">
              <span
                className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                  peserta.status === 'dibatalkan'
                    ? 'bg-red-100 text-red-700'
                    : 'bg-green-100 text-green-700'
                }`}
              >
                {peserta.status}
              </span>
            </td>
          </tr>
        ))
      )}
    </tbody>
  </table>
</div>

{/* PAGINATION PESERTA */}
<div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 bg-slate-50/70 p-5">

  <p className="text-sm text-slate-500">
    Menampilkan{' '}
    <span className="font-bold text-[#163B70]">
      {totalPeserta === 0 ? 0 : (halamanPeserta - 1) * batasPeserta + 1}
    </span>
    {' '}sampai{' '}
    <span className="font-bold text-[#163B70]">
      {Math.min(halamanPeserta * batasPeserta, totalPeserta)}
    </span>
    {' '}dari{' '}
    <span className="font-bold text-[#163B70]">
      {totalPeserta}
    </span>
    {' '}peserta
  </p>

  <div className="flex items-center gap-2">

    <button
      type="button"
      disabled={halamanPeserta <= 1 || loadingPeserta}
      onClick={() => setHalamanPeserta(prev => prev - 1)}
      className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-600 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-40"
    >
      Sebelumnya
    </button>

    <span className="rounded-xl bg-[#163B70] px-4 py-2 text-sm font-bold text-white">
      {halamanPeserta} / {totalHalamanPeserta}
    </span>

    <button
      type="button"
      disabled={halamanPeserta >= totalHalamanPeserta || loadingPeserta}
      onClick={() => setHalamanPeserta(prev => prev + 1)}
      className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-600 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-40"
    >
      Selanjutnya 
    </button>

  </div>
</div>

</div>
</div>

) : halamanAktif === 'Kehadiran' ? (

    
            <div>
              <h2 className="text-3xl font-black text-[#163B70]">
                Kehadiran Peserta
              </h2>

                    <p className="mt-2 text-slate-500">
                Kelola dan pantau kehadiran mahasiswa pada event kamu.
              </p>

{/* ========================================== */}
{/* SCANNER QR CODE */}
{/* ========================================== */}

<div className="mt-8 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">

  <div className="flex flex-wrap items-center justify-between gap-4">

    <div>
      <h3 className="text-xl font-extrabold text-[#163B70]">
        Scan QR Code Tiket
      </h3>

      <p className="mt-1 text-sm text-slate-500">
        Pindai QR Code pada tiket mahasiswa untuk mencatat kehadiran.
      </p>
    </div>

    <button
      type="button"
      onClick={() => {
        setPesanScan(null)
        setHasilScan(null)
        setTampilScanner(true)
      }}
      className="rounded-xl bg-[#163B70] px-6 py-3 font-bold text-white shadow-lg transition hover:bg-[#102C52]"
    >
      📷 Mulai Scan QR
    </button>

  </div>

  {/* AREA KAMERA */}
  {tampilScanner && (
    <div className="mt-6 rounded-2xl border border-blue-100 bg-slate-50 p-5">

      <div className="mb-4 flex items-center justify-between">
        <h4 className="font-bold text-[#163B70]">
          Kamera Scanner
        </h4>

        <button
          type="button"
          onClick={() => setTampilScanner(false)}
          className="rounded-lg bg-red-100 px-4 py-2 text-sm font-bold text-red-600 hover:bg-red-200"
        >
          Tutup Kamera
        </button>
      </div>

      <div
        id="eventin-qr-reader"
        className="mx-auto w-full max-w-md overflow-hidden rounded-xl"
      />

      <p className="mt-4 text-center text-sm text-slate-500">
        Arahkan kamera ke QR Code pada tiket peserta.
      </p>

    </div>
  )}

  {/* HASIL VERIFIKASI */}
  {pesanScan && (
    <div className={`mt-5 rounded-xl border p-5 ${
      pesanScan.success
        ? 'border-green-200 bg-green-50'
        : 'border-red-200 bg-red-50'
    }`}>

      <p className={`font-extrabold ${
        pesanScan.success ? 'text-green-700' : 'text-red-700'
      }`}>
        {pesanScan.success ? '✓ Verifikasi Berhasil' : '✕ Verifikasi Gagal'}
      </p>

      <p className="mt-2 text-sm text-slate-600">
        {pesanScan.message}
      </p>

      {hasilScan && (
        <div className="mt-4 space-y-2 text-sm text-slate-700">
          <p>Nama: <strong>{hasilScan.nama}</strong></p>
          <p>NIM: <strong>{hasilScan.nim || '-'}</strong></p>
          <p>Event: <strong>{hasilScan.nama_event}</strong></p>
          <p>Kode Tiket: <strong>{hasilScan.kode_tiket}</strong></p>
          <p>Status: <strong className="text-green-700">HADIR</strong></p>
        </div>
      )}

    </div>
  )}

  {loadingScan && (
    <p className="mt-4 text-center text-sm font-semibold text-blue-700">
      Sedang memverifikasi tiket...
    </p>
  )}

</div>

              {/* TABEL KEHADIRAN */}
              <div className="mt-8 overflow-x-auto rounded-2xl border border-slate-100 bg-white shadow-sm">
                <table className="w-full text-left">
                  <thead className="bg-slate-100 text-sm text-slate-600">
                    <tr>
                      <th className="p-4">No</th>
                      <th className="p-4">Nama Mahasiswa</th>
                      <th className="p-4">NIM</th>
                      <th className="p-4">Nama Event</th>
                      <th className="p-4">Kode Tiket</th>
                      <th className="p-4">Status Kehadiran</th>
                      <th className="p-4">Waktu Hadir</th>
                      <th className="p-4">Aksi</th>
                    </tr>
                  </thead>

                  <tbody>
                    {loadingKehadiran ? (
                      <tr>
                        <td colSpan="8" className="p-6 text-center text-slate-500">
                          Memuat data kehadiran...
                        </td>
                      </tr>
                    ) : daftarKehadiran.length === 0 ? (
                      <tr>
                        <td colSpan="8" className="p-6 text-center text-slate-500">
                          Belum ada peserta.
                        </td>
                      </tr>
                    ) : (
                      daftarKehadiran.map((peserta, index) => (
                        <tr
                          key={peserta.registration_id}
                          className="border-t border-slate-100 text-sm transition-colors hover:bg-slate-50"
                        >
                          <td className="p-4">{index + 1}</td>

                          <td className="p-4 font-semibold text-slate-700">
                            {peserta.nama}
                          </td>

                          <td className="p-4">{peserta.nim || '-'}</td>

                          <td className="p-4">{peserta.nama_event}</td>

                          <td className="p-4 font-mono">
                            {peserta.kode_tiket}
                          </td>

                          <td className="p-4">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-bold ${
                                peserta.status === 'hadir'
                                  ? 'bg-green-100 text-green-700'
                                  : 'bg-orange-100 text-orange-700'
                              }`}
                            >
                              {peserta.status}
                            </span>
                          </td>

                          <td className="p-4">
                            {peserta.attended_at || '-'}
                          </td>

                          <td className="p-4">
                            {peserta.status === 'terdaftar' ? (
                              <button
                                type="button"
                                onClick={() =>
                                  handleTandaiHadir(peserta.registration_id)
                                }
                                className="rounded-lg bg-green-100 px-4 py-2 font-bold text-green-700 transition hover:bg-green-200"
                              >
                                Tandai Hadir
                              </button>
                            ) : (
                              <span className="font-semibold text-green-600">
                                Sudah Hadir
                              </span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          ) : halamanAktif === 'Laporan' ? (
            <div>

{/* JUDUL LAPORAN */}
<div className="mb-8">
  <div className="flex items-center gap-3">
    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-2xl">
      📊
    </div>

    <div>
      <h2 className="text-3xl font-black text-[#163B70]">
        Laporan Event
      </h2>

      <p className="mt-1 text-sm text-slate-500">
        Ringkasan statistik event dan kehadiran peserta.
      </p>
    </div>
  </div>
</div>

{loadingLaporan ? (
  <div className="rounded-2xl border border-slate-100 bg-white p-10 text-center shadow-sm">
    <p className="font-medium text-slate-500">
      Memuat laporan...
    </p>
  </div>
) : dataLaporan ? (
  <>
    {/* STATISTIK LAPORAN */}
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">

      {/* TOTAL EVENT */}
      <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-slate-500">
            Total Event
          </p>
          <span className="text-2xl">📅</span>
        </div>

        <h3 className="mt-4 text-4xl font-black text-blue-700">
          {dataLaporan.total_event}
        </h3>

        <p className="mt-2 text-xs text-slate-400">
          Seluruh event yang dikelola
        </p>
      </div>

      {/* TOTAL PESERTA */}
      <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-slate-500">
            Total Peserta
          </p>
          <span className="text-2xl">👥</span>
        </div>

        <h3 className="mt-4 text-4xl font-black text-indigo-700">
          {dataLaporan.total_peserta}
        </h3>

        <p className="mt-2 text-xs text-slate-400">
          Seluruh pendaftaran event
        </p>
      </div>

      {/* PESERTA HADIR */}
      <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-slate-500">
            Peserta Hadir
          </p>
          <span className="text-2xl">✅</span>
        </div>

        <h3 className="mt-4 text-4xl font-black text-green-600">
          {dataLaporan.total_hadir}
        </h3>

        <p className="mt-2 text-xs text-slate-400">
          Peserta yang telah hadir
        </p>
      </div>

      {/* BELUM HADIR */}
      <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-slate-500">
            Belum Hadir
          </p>
          <span className="text-2xl">⏳</span>
        </div>

        <h3 className="mt-4 text-4xl font-black text-orange-500">
          {dataLaporan.total_belum_hadir}
        </h3>

        <p className="mt-2 text-xs text-slate-400">
          Peserta yang belum hadir
        </p>
      </div>
    </div>

    {/* PERSENTASE KEHADIRAN */}
    <div className="mt-6 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-black text-[#163B70]">
            Persentase Kehadiran
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Tingkat kehadiran peserta dari seluruh pendaftaran.
          </p>
        </div>

        <span className="rounded-xl bg-green-50 px-4 py-2 text-2xl font-black text-green-600">
          {dataLaporan.persentase_kehadiran}%
        </span>
      </div>

      <div className="mt-6 h-5 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-green-500 transition-all duration-700"
          style={{
            width: `${dataLaporan.persentase_kehadiran}%`,
          }}
        />
      </div>

      <div className="mt-3 flex justify-between text-xs text-slate-400">
        <span>0%</span>
        <span>100%</span>
      </div>
    </div>
  </>
) : (
  <div className="rounded-2xl border border-slate-100 bg-white p-10 text-center shadow-sm">
    <div className="text-4xl">📊</div>

    <p className="mt-3 font-bold text-slate-600">
      Data Laporan Belum Tersedia
    </p>

    <p className="mt-1 text-sm text-slate-400">
      Informasi laporan akan ditampilkan setelah tersedia.
    </p>
  </div>
)}
</div>

) : halamanAktif === 'Dashboard' ? (
            <>
            
{/* HEADER DASHBOARD */}
<div className="relative flex flex-wrap items-center justify-between gap-6">

  {/* JUDUL DASHBOARD */}
  <div>
    <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5">
      <span className="h-2 w-2 rounded-full bg-green-500"></span>

      <p className="text-[11px] font-bold uppercase tracking-widest text-[#2563EB]">
        Organizer Dashboard
      </p>
    </div>

    <h2 className="text-3xl font-extrabold tracking-tight text-[#163B70]">
      Dashboard
    </h2>

    <p className="mt-2 text-sm text-slate-500">
      Selamat datang di panel penyelenggara SI-EVENT.
      <br className="hidden sm:block" />
      Kelola dan pantau kegiatanmu dengan mudah.
    </p>
  </div>

  {/* TOMBOL DAN PANEL NOTIFIKASI */}
  <div className="relative">

    <button
      type="button"
      onClick={() => setTampilNotifikasi(!tampilNotifikasi)}
      className="relative flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition-all duration-200 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
      title="Notifikasi"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="21"
        height="21"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
        <path d="M10 21h4" />
      </svg>

      {daftarNotifikasi.filter(
        notifikasi => Number(notifikasi.dibaca) === 0
      ).length > 0 && (
        <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
          {daftarNotifikasi.filter(
            notifikasi => Number(notifikasi.dibaca) === 0
          ).length}
        </span>
      )}
    </button>

    {/* PANEL NOTIFIKASI */}
    {tampilNotifikasi && (
      <div className="absolute right-0 top-14 z-50 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl sm:w-96">

        {/* HEADER PANEL */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">

          <div className="flex items-center gap-3">
            <div>
              <h3 className="text-sm font-bold text-[#163B70]">
                Notifikasi
              </h3>

              <p className="mt-0.5 text-xs text-slate-400">
                Informasi terbaru kegiatanmu
              </p>
            </div>

            {daftarNotifikasi.some(
              notifikasi => Number(notifikasi.dibaca) === 0
            ) && (
              <button
                type="button"
                onClick={tandaiSemuaNotifikasiDibaca}
                className="text-[11px] font-semibold text-blue-600 transition hover:text-blue-800"
              >
                Tandai Semua Dibaca
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setTampilNotifikasi(false)}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            ×
          </button>

        </div>

        {/* DAFTAR NOTIFIKASI */}
        <div className="max-h-96 overflow-y-auto">

          {loadingNotifikasi ? (
            <p className="p-5 text-center text-sm text-slate-500">
              Memuat notifikasi...
            </p>
          ) : daftarNotifikasi.length === 0 ? (
            <p className="p-5 text-center text-sm text-slate-500">
              Belum ada notifikasi.
            </p>
          ) : (
            daftarNotifikasi.map(notifikasi => (
              <div
                key={notifikasi.id}
                onClick={() => {
                  if (Number(notifikasi.dibaca) === 0) {
                    tandaiNotifikasiDibaca(notifikasi.id)
                  }
                }}
                className={`cursor-pointer border-b border-slate-100 px-5 py-4 transition hover:bg-slate-50 ${
                  Number(notifikasi.dibaca) === 0
                    ? 'bg-blue-50'
                    : 'bg-white'
                }`}
              >

                <div className="flex items-start gap-3">

                  <span className="mt-1 text-lg">
                    🔔
                  </span>

                  <div className="min-w-0 flex-1">

                    <p className="text-sm font-bold text-slate-800">
                      {notifikasi.judul}
                    </p>

                    <p className="mt-1 text-sm leading-relaxed text-slate-600">
                      {notifikasi.pesan}
                    </p>

                    <p className="mt-2 text-xs text-slate-400">
                      {new Date(notifikasi.created_at).toLocaleString('id-ID')}
                    </p>

                  </div>

                  <div className="flex shrink-0 items-center gap-2">

                    {Number(notifikasi.dibaca) === 0 && (
                      <span className="h-2 w-2 rounded-full bg-blue-600"></span>
                    )}

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        hapusNotifikasi(notifikasi.id)
                      }}
                      className="rounded-lg px-2 py-1 text-xs font-semibold text-red-500 transition hover:bg-red-50 hover:text-red-700"
                      title="Hapus notifikasi"
                    >
                      Hapus
                    </button>

                  </div>

                </div>
              </div>
            ))
          )}

        </div>
      </div>
    )}

  </div>

</div>

              {/* ========================================== */}
              {/* STATISTIK DASHBOARD */}
              {/* ========================================== */}
<div className="mt-8 grid gap-6 md:grid-cols-3">

  {/* TOTAL EVENT */}
{/* TOTAL EVENT */}
<div className="group rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">

  <div className="flex items-start justify-between">

    <div>
      <p className="text-sm font-semibold text-slate-500">
        Total Event
      </p>

      <h3 className="mt-4 text-4xl font-extrabold tracking-tight text-[#163B70]">
        {daftarEvent.length}
      </h3>

      <p className="mt-2 text-xs text-slate-400">
        Seluruh event yang telah kamu buat
      </p>
    </div>

    {/* IKON */}
    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition group-hover:bg-blue-100">

      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 11h18" />
      </svg>

    </div>

  </div>

  <div className="mt-6 h-1 w-full overflow-hidden rounded-full bg-slate-100">
    <div className="h-full w-full rounded-full bg-blue-600"></div>
  </div>

</div>

{/* TOTAL PESERTA */}
<div className="group rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">

  <div className="flex items-start justify-between">

    <div>
      <p className="text-sm font-semibold text-slate-500">
        Total Peserta
      </p>

      <h3 className="mt-4 text-4xl font-extrabold tracking-tight text-[#163B70]">
        {totalPeserta}
      </h3>

      <p className="mt-2 text-xs text-slate-400">
        Mahasiswa yang mendaftar
      </p>
    </div>

    {/* IKON PESERTA */}
    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition group-hover:bg-indigo-100">

      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="10" cy="7" r="4" />
        <path d="M20 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>

    </div>

  </div>

  <div className="mt-6 h-1 w-full overflow-hidden rounded-full bg-slate-100">
    <div className="h-full w-full rounded-full bg-indigo-500"></div>
  </div>

</div>

  {/* EVENT AKTIF */}
{/* EVENT AKTIF */}
<div className="group rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">

  <div className="flex items-start justify-between">

    <div>
      <p className="text-sm font-semibold text-slate-500">
        Event Aktif
      </p>

      <h3 className="mt-4 text-4xl font-extrabold tracking-tight text-[#163B70]">
        {daftarEvent.filter(event => event.status === 'aktif').length}
      </h3>

      <p className="mt-2 text-xs text-slate-400">
        Event yang sudah disetujui
      </p>
    </div>

    {/* IKON EVENT AKTIF */}
    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-green-600 transition group-hover:bg-green-100">

      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="m8 12 3 3 5-6" />
      </svg>

    </div>

  </div>

  <div className="mt-6 h-1 w-full overflow-hidden rounded-full bg-slate-100">
    <div className="h-full w-full rounded-full bg-green-500"></div>
  </div>

</div>

</div>

              
{/* GRAFIK STATISTIK STATUS EVENT */}
{/* STATISTIK STATUS EVENT */}
<div className="mt-8 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm md:p-8">

  {/* HEADER */}
  <div className="flex flex-wrap items-center justify-between gap-4">

    <div>
      <h3 className="text-xl font-extrabold tracking-tight text-[#163B70]">
        Statistik Status Event
      </h3>

      <p className="mt-2 text-sm text-slate-500">
        Pantau perkembangan dan status seluruh event yang kamu buat.
      </p>
    </div>

    {/* IKON STATISTIK */}
    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">

      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 3v18h18" />
        <path d="m19 9-5 5-4-4-5 5" />
      </svg>

    </div>

  </div>

  {/* TOTAL EVENT */}
  <div className="relative mt-8 overflow-hidden rounded-2xl bg-gradient-to-r from-[#163B70] to-blue-600 p-6 text-white">

    <div className="relative z-10">
      <p className="text-sm font-medium text-blue-100">
        Total Seluruh Event
      </p>

      <h3 className="mt-3 text-4xl font-extrabold tracking-tight">
        {daftarEvent.length}
      </h3>

      <p className="mt-2 text-xs text-blue-100">
        Event yang telah kamu buat
      </p>
    </div>

    <div className="absolute -right-5 -top-7 flex h-32 w-32 items-center justify-center rounded-full bg-white/10">

      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="55"
        height="55"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="text-white/80"
      >
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 11h18" />
      </svg>

    </div>

  </div>

  {/* RINGKASAN STATUS */}
  <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">

    {statistikStatusEvent.map((item) => (
      <div
        key={item.label}
        className="rounded-xl border border-slate-100 bg-slate-50 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-slate-200 hover:bg-white hover:shadow-md"
      >

        <div className="flex items-center gap-2">

          <span className={`h-2.5 w-2.5 rounded-full ${item.warna}`}></span>

          <p className="text-xs font-bold text-slate-500">
            {item.label}
          </p>

        </div>

        <h4 className={`mt-4 text-3xl font-extrabold ${item.teks}`}>
          {item.jumlah}
        </h4>

        <p className="mt-1 text-xs text-slate-400">
          Event
        </p>

      </div>
    ))}

  </div>

  {/* GRAFIK BATANG */}
  <div className="mt-10">

    <div className="mb-6">
      <h4 className="text-sm font-bold text-[#163B70]">
        Distribusi Status Event
      </h4>

      <p className="mt-1 text-xs text-slate-400">
        Persentase event berdasarkan status verifikasi.
      </p>
    </div>

    <div className="space-y-7">

      {statistikStatusEvent.map((item) => {

        const persentase =
          daftarEvent.length > 0
            ? (item.jumlah / daftarEvent.length) * 100
            : 0

        return (
          <div key={item.label}>

            <div className="mb-3 flex items-center justify-between gap-3">

              <span className={`text-sm font-semibold ${item.teks}`}>
                {item.label}
              </span>

              <span className="text-sm font-bold text-slate-700">
                {item.jumlah} Event
              </span>

            </div>

            <div className="h-3 overflow-hidden rounded-full bg-slate-100">

              <div
                className={`h-full rounded-full transition-all duration-700 ${item.warna}`}
                style={{ width: `${persentase}%` }}
              ></div>

            </div>

            <p className="mt-2 text-right text-xs font-medium text-slate-400">
              {persentase.toFixed(0)}%
            </p>

          </div>
        )
      })}

    </div>

  </div>

</div>

              {/* ========================================== */}
              {/* AKTIVITAS PENYELENGGARA */}
              {/* ========================================== */}
{/* EVENT TERBARU */}
{/* EVENT TERBARU */}
<div className="mt-8 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm md:p-8">

  {/* HEADER */}
  <div className="flex flex-wrap items-center justify-between gap-4">

    <div>
      <h3 className="text-xl font-extrabold tracking-tight text-[#163B70]">
        Event Terbaru
      </h3>

      <p className="mt-2 text-sm text-slate-500">
        Pantau event yang telah kamu buat di SI-EVENT.
      </p>
    </div>

    {/* IKON HEADER */}
    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">

      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M8 6h13M8 12h13M8 18h13" />
        <path d="M3 6h.01M3 12h.01M3 18h.01" />
      </svg>

    </div>

  </div>

  {/* ISI EVENT */}
  <div className="mt-8">

    {loadingEvent ? (

      <div className="py-12 text-center">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600"></div>

        <p className="mt-3 text-sm font-medium text-slate-500">
          Memuat data event...
        </p>
      </div>

    ) : daftarEvent.length > 0 ? (

      <div className="space-y-4">

        {daftarEvent.slice(0, 5).map((item) => (

          <div
            key={item.id}
            className="group flex flex-col justify-between gap-5 rounded-xl border border-slate-100 bg-slate-50/70 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:bg-white hover:shadow-md md:flex-row md:items-center"
          >

            {/* INFORMASI EVENT */}
            <div className="min-w-0 flex-1">

              <div className="flex flex-wrap items-center gap-2">

                <span className="rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold text-blue-700">
                  {item.kategori || 'Umum'}
                </span>

                <span className="text-xs text-slate-400">
                  ID Event #{item.id}
                </span>

              </div>

              <h4 className="mt-3 text-lg font-bold text-[#163B70] transition group-hover:text-blue-600">
                {item.nama_event}
              </h4>

              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-3">

                {/* TANGGAL */}
                <p className="flex items-center gap-2 text-sm text-slate-500">

                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="shrink-0 text-blue-500"
                  >
                    <rect x="3" y="5" width="18" height="16" rx="2" />
                    <path d="M16 3v4M8 3v4M3 11h18" />
                  </svg>

                  {item.tanggal}

                </p>

                {/* LOKASI */}
                <p className="flex items-center gap-2 text-sm text-slate-500">

                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="shrink-0 text-blue-500"
                  >
                    <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                    <circle cx="12" cy="10" r="2.5" />
                  </svg>

                  {item.lokasi}

                </p>

              </div>

            </div>

            {/* STATUS EVENT */}
            <div className="flex shrink-0 flex-col items-start gap-2 md:items-end">

              <p className="text-xs font-semibold text-slate-400">
                Status Event
              </p>

              <span
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold ${
                  item.status === 'aktif'
                    ? 'bg-green-100 text-green-700'
                    : item.status === 'ditolak'
                      ? 'bg-red-100 text-red-700'
                      : 'bg-yellow-100 text-yellow-700'
                }`}
              >

                <span
                  className={`h-2 w-2 rounded-full ${
                    item.status === 'aktif'
                      ? 'bg-green-500'
                      : item.status === 'ditolak'
                        ? 'bg-red-500'
                        : 'bg-yellow-500'
                  }`}
                ></span>

                {item.status === 'aktif'
                  ? 'Disetujui'
                  : item.status === 'ditolak'
                    ? 'Ditolak'
                    : 'Menunggu Verifikasi'}

              </span>

            </div>

          </div>

        ))}

      </div>

    ) : (

      /* BELUM ADA EVENT */
      <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 px-6 py-12 text-center">

        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">

          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="30"
            height="30"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="5" width="18" height="16" rx="2" />
            <path d="M16 3v4M8 3v4M3 11h18" />
            <path d="M12 15v4M10 17h4" />
          </svg>

        </div>

        <h4 className="mt-5 text-lg font-bold text-[#163B70]">
          Belum Ada Event
        </h4>

        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-500">
          Mulai buat event pertamamu dan ajak mahasiswa untuk ikut
          berpartisipasi dalam kegiatan tersebut.
        </p>

        <button
          onClick={() => {
            setHalamanAktif('Kelola Event')
            setTampilForm(true)
            setEventEdit(null)
          }}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#163B70] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-900 hover:shadow-md"
        >
          <span className="text-lg">+</span>
          Buat Event
        </button>

      </div>

    )}

  </div>

</div>

                      </>
        ) : halamanAktif === 'Pengaturan Akun' ? (
          <>
                      {/* PENGATURAN AKUN PENYELENGGARA */}
{halamanAktif === 'Pengaturan Akun' && (
  <div className="space-y-6">

    {/* HEADER */}
    <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
      <div className="flex items-center gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-2xl text-[#163B70]">
          ⚙
        </div>

        <div>
          <h2 className="text-2xl font-black text-[#163B70]">
            Pengaturan Akun
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Kelola informasi akun penyelenggara kamu.
          </p>
        </div>
      </div>
    </div>
    {/* FORM EDIT AKUN */}
    <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">

      <h3 className="mb-6 text-lg font-bold text-[#163B70]">
        Informasi Akun
      </h3>

      <div className="grid gap-5 md:grid-cols-2">

        {/* NAMA ORGANISASI */}
        <div>
          <label className="mb-2 block text-sm font-bold text-slate-700">
            Nama Organisasi
          </label>

          <input
            type="text"
            value={formAkun.nama}
            onChange={(e) =>
              setFormAkun({ ...formAkun, nama: e.target.value })
            }
            placeholder="Masukkan nama organisasi"
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        {/* EMAIL */}
        <div>
          <label className="mb-2 block text-sm font-bold text-slate-700">
            Email
          </label>

          <input
            type="email"
            value={formAkun.email}
            onChange={(e) =>
              setFormAkun({ ...formAkun, email: e.target.value })
            }
            placeholder="Masukkan email"
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

      </div>
    </div>
    {/* UBAH PASSWORD */}
<div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">

  <h3 className="mb-2 text-lg font-bold text-[#163B70]">
    Ubah Password
  </h3>

  <p className="mb-6 text-sm text-slate-500">
    Masukkan password lama untuk mengonfirmasi perubahan password.
  </p>

  <div className="grid gap-5 md:grid-cols-2">

    {/* PASSWORD LAMA */}
    <div>
      <label className="mb-2 block text-sm font-bold text-slate-700">
        Password Lama
      </label>

      <input
        type="password"
        value={formAkun.password_lama}
        onChange={(e) =>
          setFormAkun({ ...formAkun, password_lama: e.target.value })
        }
        autoComplete="current-password"
        placeholder="Masukkan password lama"
        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />
    </div>

    {/* PASSWORD BARU */}
    <div>
      <label className="mb-2 block text-sm font-bold text-slate-700">
        Password Baru
      </label>

      <input
        type="password"
        value={formAkun.password_baru}
        onChange={(e) =>
          setFormAkun({ ...formAkun, password_baru: e.target.value })
        }
        minLength={8}
        autoComplete="new-password"
        placeholder="Masukkan password baru"
        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />

      <p className="mt-2 text-xs text-slate-400">
        Password baru minimal 8 karakter. Kosongkan jika tidak ingin mengganti password.
      </p>
    </div>

  </div>
</div>

    {/* TOMBOL SIMPAN */}
    <div className="flex justify-end">
<button
  type="button"
  onClick={handleSimpanAkun}
  disabled={loadingAkun}
  className="rounded-xl bg-[#163B70] px-7 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-[#102D55] disabled:cursor-not-allowed disabled:opacity-60"
>
  {loadingAkun ? 'Menyimpan...' : 'Simpan Perubahan'}
</button>
    </div>

  </div>
)}
          </>
        ) : (
          <>
            {/* ========================================== */}
            {/* FORM KELOLA EVENT */}

<div className="mb-6 flex items-center gap-3">
  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-2xl">
    {eventEdit ? '✏️' : '➕'}
  </div>

  <div>
    <h2 className="text-2xl font-black text-[#163B70]">
      {eventEdit ? 'Edit Event' : 'Tambah Event'}
    </h2>

    <p className="mt-1 text-sm text-slate-500">
      {eventEdit
        ? 'Perbarui informasi kegiatan yang kamu selenggarakan.'
        : 'Lengkapi informasi kegiatan untuk membuat event baru.'}
    </p>
  </div>
</div>
<form
  id="form-event"
  key={eventEdit?.id || 'event-baru'}
  onSubmit={handleTambahEvent}
  noValidate
  className="mt-6 w-full max-w-5xl space-y-6 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm md:p-8"
>
<div>
  <label className="mb-2 block text-sm font-bold text-slate-700">
    Nama Event
  </label>

  <input
    type="text"
    name="nama_event"
    required
    defaultValue={eventEdit?.nama_event || ''}
    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
    placeholder="Contoh: Seminar Teknologi Nasional"
  />
</div>

{/* KATEGORI */}
<div>
  <label className="mb-2 block text-sm font-bold text-slate-700">
    Kategori Event
  </label>

  <select
    name="kategori"
    required
    defaultValue={eventEdit?.kategori || ''}
    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
  >
    <option value="">Pilih kategori event</option>
    <option value="Seminar">Seminar</option>
    <option value="Lokakarya">Lokakarya</option>
    <option value="Kompetisi">Kompetisi</option>
    <option value="Webinar">Webinar</option>
  </select>
</div>

{/* DESKRIPSI EVENT */}
<div>
  <label className="mb-2 block text-sm font-bold text-slate-700">
    Deskripsi Event
  </label>

  <textarea
    name="deskripsi"
    rows="4"
    defaultValue={eventEdit?.deskripsi || ''}
    className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
    placeholder="Jelaskan informasi dan tujuan kegiatan..."
  />

  <p className="mt-2 flex items-start gap-2 text-xs leading-relaxed text-amber-600">
  <span>💡</span>
  <span>
    Deskripsi Beranda ditampilkan maksimal 2 baris, sedangkan Detail Event menampilkan deskripsi lengkap.
  </span>
</p>

</div>

{/* LOKASI */}
<div>
  <label className="mb-2 block text-sm font-bold text-slate-700">
    Lokasi Event
  </label>

  <input
    type="text"
    name="lokasi"
    required
    defaultValue={eventEdit?.lokasi || ''}
    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
    placeholder="Contoh: Universitas Sriwijaya"
  />
</div>

{/* TANGGAL EVENT */}
<div>
  <label className="mb-2 block text-sm font-bold text-slate-700">
    Tanggal Event
  </label>

  <input
    type="date"
    name="tanggal"
    required
    defaultValue={eventEdit?.tanggal || ''}
min={new Date().toISOString().split('T')[0]}
  max={`${new Date().getFullYear() + 2}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(new Date().getDate()).padStart(2, '0')}`}
    onInvalid={(e) =>
  e.target.setCustomValidity(
    'Tanggal event harus antara hari ini dan maksimal 2 tahun ke depan.'
  )
}
onInput={(e) => e.target.setCustomValidity('')}
  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
  />
</div>

{/* KUOTA PESERTA */}
<div>
  <label className="mb-2 block text-sm font-bold text-slate-700">
    Kuota Peserta
  </label>

  <input
    type="number"
    name="kuota"
    min="1"
    required
    defaultValue={eventEdit?.kuota || ''}
    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
    placeholder="Contoh: 100"
  />

  <p className="mt-2 text-xs text-slate-400">
    Masukkan jumlah maksimal peserta yang dapat mendaftar.
  </p>
</div>

{/* UPLOAD POSTER EVENT */}
<div>
  <label className="mb-2 block text-sm font-bold text-slate-700">
    Poster Event
  </label>

  <input
    type="file"
    name="poster"
    accept="image/jpeg,image/png,image/webp"
    onChange={handlePosterChange}
    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600 outline-none transition file:mr-4 file:rounded-lg file:border-0 file:bg-[#163B70] file:px-4 file:py-2 file:font-semibold file:text-white hover:file:bg-blue-900"
  />

{posterPreview && (
  <div className="mt-4">
    <p className="mb-2 text-sm font-semibold text-slate-600">
      Preview Poster:
    </p>

<img
  src={posterPreview}
  alt="Preview Poster Event"
  style={{ objectPosition: posterPosition }}
  className="h-56 w-full rounded-xl border border-slate-200 bg-slate-50 object-cover"
/>
<label className="mt-3 block text-sm font-semibold text-slate-600">
  Sesuaikan Posisi Poster
</label>

<select
  value={posterPosition}
  onChange={(e) => setPosterPosition(e.target.value)}
  className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
>
  <option value="center">Tengah</option>
  <option value="top">Atas</option>
  <option value="bottom">Bawah</option>
  <option value="left">Kiri</option>
  <option value="right">Kanan</option>
</select>
  </div>
)}

  <p className="mt-2 text-xs text-slate-400">
    Format JPG, PNG, atau WEBP. Ukuran maksimal 2 MB.
  </p>
</div>

{/* TOMBOL FORM */}
<div className="flex flex-wrap gap-3 border-t border-slate-100 pt-6">
  <button
    type="submit"
    disabled={loading}
    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#163B70] px-7 py-3 font-bold text-white shadow-md shadow-blue-900/10 transition hover:-translate-y-0.5 hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-50"
  >
    {loading ? (
      'Menyimpan...'
    ) : (
      <>
        <span>✓</span>
        {eventEdit ? 'Simpan Perubahan' : 'Simpan Event'}
      </>
    )}
  </button>

  <button
    type="button"
    onClick={() => {
      setEventEdit(null)
      setTampilForm(false)
      setPosterPreview('')
    }}
    className="rounded-xl border border-slate-200 bg-white px-7 py-3 font-bold text-slate-600 transition hover:bg-slate-50"
  >
    Batal
  </button>
</div>
</form>
              {/* ========================================== */}
              {/* DAFTAR EVENT PENYELENGGARA */}
              {/* ========================================== */}

<div className="mt-10 w-full max-w-5xl">

  {/* HEADER */}
  <div
  id="bagian-event-saya"
  className="mb-6 flex flex-wrap items-center justify-between gap-3"
>

    <div>
      <h3 className="text-xl font-extrabold tracking-tight text-[#163B70]">
        Event Saya
      </h3>

      <p className="mt-1 text-sm text-slate-500">
        Kelola dan pantau seluruh event yang telah kamu buat.
      </p>
    </div>

    <span className="rounded-full bg-blue-50 px-4 py-2 text-xs font-bold text-blue-700">
      {daftarEvent.length} Event
    </span>

  </div>

  {/* KONTEN EVENT */}
  {loadingEvent ? (

    <div className="rounded-2xl border border-slate-100 bg-white py-12 text-center shadow-sm">
      <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600"></div>

      <p className="mt-3 text-sm text-slate-500">
        Memuat daftar event...
      </p>
    </div>

  ) : daftarEvent.length === 0 ? (

    <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white px-6 py-12 text-center">

      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="30"
          height="30"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M16 3v4M8 3v4M3 11h18" />
        </svg>
      </div>

      <h4 className="mt-4 text-lg font-bold text-[#163B70]">
        Belum Ada Event
      </h4>

      <p className="mt-2 text-sm text-slate-500">
        Event yang kamu buat akan ditampilkan di bagian ini.
      </p>

    </div>

  ) : (

    <div className="space-y-4">

      {daftarEvent.map((event) => (

        <div
          key={event.id}
          className="group rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md md:p-6"
        >

          {/* INFORMASI EVENT */}
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-start">

{/* POSTER EVENT */}
<div className="w-full shrink-0 md:w-48">
  {event.gambar ? (
    <img
      src={`/api/uploads/posters/${event.gambar}`}
      alt={`Poster ${event.nama_event}`}
      className="h-40 w-full rounded-xl border border-slate-100 bg-slate-50 object-cover"
    />
  ) : (
    <div className="flex h-40 w-full items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50">
      <span className="text-sm font-medium text-slate-400">
        Belum ada poster
      </span>
    </div>
  )}
</div>
            <div className="min-w-0 flex-1">

              {/* KATEGORI DAN ID */}
              <div className="flex flex-wrap items-center gap-2">

                <span className="rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold text-blue-700">
                  {event.kategori || 'Umum'}
                </span>

                <span className="text-xs text-slate-400">
                  ID Event #{event.id}
                </span>

              </div>

              {/* NAMA EVENT */}
              <h4 className="mt-3 text-lg font-extrabold text-[#163B70] transition group-hover:text-blue-600">
                {event.nama_event}
              </h4>

              {/* DETAIL EVENT */}
              <div className="mt-4 grid gap-3 sm:grid-cols-2">

                {/* LOKASI */}
                <div className="flex items-center gap-3">

                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                      <circle cx="12" cy="10" r="2.5" />
                    </svg>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">
                      Lokasi
                    </p>

                    <p className="text-sm font-semibold text-slate-700">
                      {event.lokasi}
                    </p>
                  </div>

                </div>

                {/* TANGGAL */}
                <div className="flex items-center gap-3">

                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-purple-50 text-purple-600">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect x="3" y="5" width="18" height="16" rx="2" />
                      <path d="M16 3v4M8 3v4M3 11h18" />
                    </svg>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">
                      Tanggal
                    </p>

                    <p className="text-sm font-semibold text-slate-700">
                      {event.tanggal}
                    </p>
                  </div>

                </div>

                {/* KUOTA */}
                <div className="flex items-center gap-3">

                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-green-50 text-green-600">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="10" cy="7" r="4" />
                      <path d="M20 8v6M23 11h-6" />
                    </svg>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">
                      Kuota Peserta
                    </p>

                      <p className="text-sm font-semibold text-slate-700">
                        {event.kuota} peserta
                      </p>
                    </div>

                  </div>

                </div>

              </div>

              {/* STATUS EVENT */}
              <div className="flex shrink-0 flex-col items-start gap-2 md:items-end">

                <p className="text-xs font-semibold text-slate-400">
                  Status Verifikasi
                </p>

                <span
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold ${
                    event.status === 'aktif'
                      ? 'bg-green-100 text-green-700'
                      : event.status === 'ditolak'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-yellow-100 text-yellow-700'
                  }`}
                >

                  <span
                    className={`h-2 w-2 rounded-full ${
                      event.status === 'aktif'
                        ? 'bg-green-500'
                        : event.status === 'ditolak'
                          ? 'bg-red-500'
                          : 'bg-yellow-500'
                    }`}
                  ></span>

                  {event.status === 'aktif'
                    ? 'Disetujui'
                    : event.status === 'ditolak'
                      ? 'Ditolak'
                      : 'Menunggu Verifikasi'}

                </span>

              </div>

            </div>

  {/* TOMBOL EDIT DAN HAPUS */}
  <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-100 pt-5">

    <button
      type="button"
      onClick={() => handleEditEvent(event)}
      className="inline-flex items-center gap-2 rounded-xl bg-blue-50 px-5 py-2.5 text-sm font-bold text-blue-700 transition hover:bg-blue-100"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
      </svg>

      Edit Event
    </button>

    <button
      type="button"
      onClick={() => handleHapusEvent(event.id)}
      className="inline-flex items-center gap-2 rounded-xl bg-red-50 px-5 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-100"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 6h18" />
        <path d="M8 6V4h8v2" />
        <path d="m19 6-1 14H6L5 6" />
        <path d="M10 11v5M14 11v5" />
      </svg>

      Hapus Event
    </button>

  </div>

  </div>

  ))}

  </div>

  )}

  </div>
              </>
            )}

          </div>

        </main>

       {/* MODAL KONFIRMASI HAPUS EVENT */}
      {eventHapusId !== null && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">

          <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">

            <div className="border-b border-slate-100 p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-2xl">
                  🗑️
                </div>

                <div>
                  <h2 className="text-xl font-bold text-slate-800">
                    Hapus Event?
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Konfirmasi penghapusan event
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6">
              <p className="text-sm leading-relaxed text-slate-600">
                Apakah kamu yakin ingin menghapus event ini?
                Data event yang dihapus mungkin tidak dapat dikembalikan.
              </p>

              <div className="mt-7 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEventHapusId(null)}
                  disabled={loadingHapusEvent}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Batal
                </button>

                <button
                  type="button"
                  onClick={handleKonfirmasiHapusEvent}
                  disabled={loadingHapusEvent}
                  className="rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
                >
                  {loadingHapusEvent ? 'Menghapus...' : 'Ya, Hapus'}
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* MODAL KONFIRMASI KEHADIRAN */}
      {kehadiranKonfirmasiId !== null && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">

          <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">

            <div className="border-b border-slate-100 p-6">
              <div className="flex items-center gap-4">

                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-green-50 text-2xl">
                  ✓
                </div>

                <div>
                  <h2 className="text-xl font-bold text-slate-800">
                    Konfirmasi Kehadiran
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Pencatatan kehadiran peserta
                  </p>
                </div>

              </div>
            </div>

            <div className="p-6">

              <p className="text-sm leading-relaxed text-slate-600">
                Apakah kamu yakin ingin menandai peserta ini sudah hadir?
              </p>

              <div className="mt-7 flex justify-end gap-3">

                <button
                  type="button"
                  onClick={() => setKehadiranKonfirmasiId(null)}
                  disabled={loadingTandaiHadir}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Batal
                </button>

                <button
                  type="button"
                  onClick={handleKonfirmasiTandaiHadir}
                  disabled={loadingTandaiHadir}
                  className="rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:opacity-50"
                >
                  {loadingTandaiHadir ? 'Memproses...' : 'Ya, Tandai Hadir'}
                </button>

              </div>

            </div>

          </div>
        </div>
      )}

      {/* MODAL KONFIRMASI HAPUS NOTIFIKASI */}
      {notifikasiHapusId !== null && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">

          <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">

            {/* HEADER MODAL */}
            <div className="border-b border-slate-100 p-6">
              <div className="flex items-center gap-4">

                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-2xl">
                  🗑️
                </div>

                <div>
                  <h2 className="text-xl font-bold text-slate-800">
                    Hapus Notifikasi?
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Konfirmasi penghapusan notifikasi
                  </p>
                </div>

              </div>
            </div>

            {/* ISI MODAL */}
            <div className="p-6">

              <p className="text-sm leading-relaxed text-slate-600">
                Apakah kamu yakin ingin menghapus notifikasi ini?
                Notifikasi yang dihapus tidak dapat dikembalikan.
              </p>

              <div className="mt-7 flex justify-end gap-3">

                <button
                  type="button"
                  onClick={() => setNotifikasiHapusId(null)}
                  disabled={loadingHapusNotifikasi}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Batal
                </button>

                <button
                  type="button"
                  onClick={handleKonfirmasiHapusNotifikasi}
                  disabled={loadingHapusNotifikasi}
                  className="rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
                >
                  {loadingHapusNotifikasi ? 'Menghapus...' : 'Ya, Hapus'}
                </button>

              </div>

            </div>

          </div>
        </div>
      )}

 {/* NOTIFIKASI PENGATURAN AKUN */}
{notifikasiAkun && (

  <div className="fixed right-6 top-6 z-[120] w-full max-w-sm">     <div className={`flex items-start gap-4 rounded-2xl border bg-white p-5 shadow-2xl ${       notifikasiAkun.tipe === 'success'         ? 'border-green-100'         : 'border-red-100'     }`}>

  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xl ${
    notifikasiAkun.tipe === 'success'
      ? 'bg-green-100 text-green-600'
      : 'bg-red-100 text-red-600'
  }`}>
    {notifikasiAkun.tipe === 'success' ? '✓' : '✕'}
  </div>

  <div className="flex-1">
    <h3 className={`font-bold ${
      notifikasiAkun.tipe === 'success'
        ? 'text-green-700'
        : 'text-red-700'
    }`}>
      {notifikasiAkun.tipe === 'success'
        ? 'Berhasil!'
        : 'Terjadi Kesalahan'}
    </h3>

    <p className="mt-1 text-sm text-slate-600">
      {notifikasiAkun.pesan}
    </p>
  </div>

  <button
    onClick={() => setNotifikasiAkun(null)}
    className="text-slate-400 hover:text-slate-700"
  >
    ✕
  </button>

</div>

  </div>
)}

    </div>
  )
}

export default DashboardPenyelenggara