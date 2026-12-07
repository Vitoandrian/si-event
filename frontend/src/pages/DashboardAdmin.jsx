import { useEffect, useState } from 'react'

function DashboardAdmin({ onLogout }) {
  const [halamanAktif, setHalamanAktif] = useState('Dashboard')
  const [daftarEvent, setDaftarEvent] = useState([])
  const [loading, setLoading] = useState(true)
  const [daftarPengguna, setDaftarPengguna] = useState([])
  const [loadingPengguna, setLoadingPengguna] = useState(false)
  
  // PENGATURAN AKUN ADMIN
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

 // TAMPILKAN / SEMBUNYIKAN PASSWORD
  const [lihatPasswordLama, setLihatPasswordLama] = useState(false)
  const [lihatPasswordBaru, setLihatPasswordBaru] = useState(false)

  // MODAL EDIT PENGGUNA
  const [penggunaEdit, setPenggunaEdit] = useState(null)
  const [tampilFormEditPengguna, setTampilFormEditPengguna] = useState(false)
  const [loadingSimpanPengguna, setLoadingSimpanPengguna] = useState(false)

  // MODAL VERIFIKASI EVENT
  const [eventVerifikasi, setEventVerifikasi] = useState(null)
  const [loadingVerifikasi, setLoadingVerifikasi] = useState(false)

  // MODAL HAPUS PENGGUNA
  const [penggunaHapus, setPenggunaHapus] = useState(null)
  const [penggunaUbahStatus, setPenggunaUbahStatus] = useState(null)
  const [loadingUbahStatus, setLoadingUbahStatus] = useState(false)
  const [loadingHapusPengguna, setLoadingHapusPengguna] = useState(false)
  
  // NOTIFIKASI ADMIN
  const [notifikasiAdmin, setNotifikasiAdmin] = useState(null)

   // NOTIFIKASI HILANG OTOMATIS SETELAH 3 DETIK
useEffect(() => {
  if (!notifikasiAdmin) return

  const timer = setTimeout(() => {
    setNotifikasiAdmin(null)
  }, 3000)

  return () => clearTimeout(timer)
}, [notifikasiAdmin])

  // MODAL HAPUS EVENT
  const [eventHapusId, setEventHapusId] = useState(null)
  const [loadingHapusEvent, setLoadingHapusEvent] = useState(false)
  
const menu = [
  'Dashboard',
  'Verifikasi Event',
  'Data Pengguna',
  'Kelola Event',
  'Pengaturan Akun',
]

  // AMBIL DATA EVENT
  async function ambilEvent() {
    setLoading(true)

    try {
      const response = await fetch('/api/routes/admin_events.php', {
        credentials: 'include',
      })

      const result = await response.json()

      if (response.ok && result.success) {
        setDaftarEvent(result.data)
      }
    } catch (error) {
      console.error('Gagal mengambil data event:', error)
    } finally {
      setLoading(false)
    }
  }

// MENGAMBIL DATA PENGGUNA
async function ambilPengguna() {
  setLoadingPengguna(true)

  try {
    const response = await fetch('/api/routes/admin_users.php', {
      credentials: 'include',
    })

    const result = await response.json()

    if (response.ok && result.success) {
      setDaftarPengguna(result.data)
    }
  } catch (error) {
    console.error('Gagal mengambil data pengguna:', error)
  } finally {
    setLoadingPengguna(false)
  }
}

useEffect(() => {
  ambilEvent()
  ambilPengguna()
  ambilAkunAdmin()
}, [])

// MEMBUKA MODAL VERIFIKASI EVENT
function handleVerifikasi(event, status) {
  setEventVerifikasi({
    id: event.id,
    nama: event.nama_event,
    status: status,
  })
}

// FUNGSI KONFIRMASI VERIFIKASI EVENT
async function handleKonfirmasiVerifikasi() {
  if (!eventVerifikasi) return

  setLoadingVerifikasi(true)

  try {
    const response = await fetch('/api/routes/verify_event.php', {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        event_id: eventVerifikasi.id,
        status: eventVerifikasi.status,
      }),
    })

    const result = await response.json()

    if (!response.ok || !result.success) {
      setNotifikasiAdmin({
        pesan: result.message || 'Gagal memverifikasi event.',
        tipe: 'error',
      })
      return
    }

    setEventVerifikasi(null)

    setNotifikasiAdmin({
      pesan: result.message || 'Event berhasil diverifikasi.',
      tipe: 'success',
    })

    await ambilEvent()

  } catch (error) {
    console.error('Gagal memverifikasi event:', error)

    setNotifikasiAdmin({
      pesan: 'Tidak dapat terhubung ke server.',
      tipe: 'error',
    })

  } finally {
    setLoadingVerifikasi(false)
  }
}

  // FUNGSI HAPUS EVENT
// MEMBUKA MODAL HAPUS EVENT
function handleHapusEvent(eventId) {
  setEventHapusId(eventId)
}

// FUNGSI KONFIRMASI HAPUS EVENT
async function handleKonfirmasiHapusEvent() {
  if (eventHapusId === null) return

  setLoadingHapusEvent(true)

  try {
    const response = await fetch('/api/routes/admin_delete_event.php', {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        event_id: eventHapusId,
      }),
    })

    const result = await response.json()

    if (!response.ok || !result.success) {
      setNotifikasiAdmin({
        pesan: result.message || 'Gagal menghapus event.',
        tipe: 'error',
      })
      return
    }

    setEventHapusId(null)

    setNotifikasiAdmin({
      pesan: result.message || 'Event berhasil dihapus.',
      tipe: 'success',
    })

    await ambilEvent()

  } catch (error) {
    console.error('Gagal menghapus event:', error)

    setNotifikasiAdmin({
      pesan: 'Tidak dapat terhubung ke server.',
      tipe: 'error',
    })

  } finally {
    setLoadingHapusEvent(false)
  }
}

// MEMBUKA MODAL HAPUS PENGGUNA
function handleHapusPengguna(pengguna) {
  setPenggunaHapus(pengguna)
}

// FUNGSI KONFIRMASI HAPUS PENGGUNA
async function handleKonfirmasiHapusPengguna() {
  if (!penggunaHapus) return

  setLoadingHapusPengguna(true)

  try {
    const response = await fetch('/api/routes/admin_delete_user.php', {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        user_id: penggunaHapus.id,
      }),
    })

    const result = await response.json()

    if (!response.ok || !result.success) {
      setNotifikasiAdmin({
        pesan: result.message || 'Gagal menghapus pengguna.',
        tipe: 'error',
      })
      return
    }

    setPenggunaHapus(null)

    setNotifikasiAdmin({
      pesan: result.message || 'Pengguna berhasil dihapus.',
      tipe: 'success',
    })

    await ambilPengguna()

  } catch (error) {
    console.error('Gagal menghapus pengguna:', error)

    setNotifikasiAdmin({
      pesan: 'Tidak dapat terhubung ke server.',
      tipe: 'error',
    })

  } finally {
    setLoadingHapusPengguna(false)
  }
}
// FUNGSI EDIT PENGGUNA
function handleEditPengguna(pengguna) {
  setPenggunaEdit({
    id: pengguna.id,
    nama: pengguna.nama || '',
    nim: pengguna.nim || '',
    email: pengguna.email || '',
  })

  setTampilFormEditPengguna(true)
}

// MENGAMBIL DATA AKUN ADMIN
async function ambilAkunAdmin() {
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
    console.error('Gagal mengambil data akun admin:', error)
  }
}

// MENYIMPAN PENGATURAN AKUN ADMIN
async function handleSimpanAkun(e) {
  e.preventDefault()
  const adaPerubahan =
    formAkun.nama.trim() !== dataAkunAwal.nama ||
    formAkun.email.trim() !== dataAkunAwal.email ||
    formAkun.password_baru.trim() !== ''

  if (!adaPerubahan) {
    setNotifikasiAdmin({
      tipe: 'warning',
      pesan: 'Belum ada perubahan pada pengaturan akun.',
    })
    return
  }

// VALIDASI PASSWORD LAMA
if (!formAkun.password_lama.trim()) {
  setNotifikasiAdmin({
    tipe: 'warning',
    pesan: 'Password lama wajib diisi sebelum menyimpan perubahan akun.',
  })
  return
}
  setLoadingAkun(true)

  try {
    const response = await fetch('/api/routes/admin_update_account.php', {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(formAkun),
    })

    const result = await response.json()

    if (response.ok && result.success) {
      setNotifikasiAdmin({
        tipe: 'success',
        pesan: result.message,
      })

      setFormAkun({
        ...formAkun,
        password_lama: '',
        password_baru: '',
      })
      setDataAkunAwal({
  nama: formAkun.nama.trim(),
  email: formAkun.email.trim(),
})
    } else {
      setNotifikasiAdmin({
        tipe: 'error',
        pesan: result.message || 'Gagal memperbarui akun.',
      })
    }
  } catch (error) {
    console.error('Gagal memperbarui akun:', error)

    setNotifikasiAdmin({
      tipe: 'error',
      pesan: 'Terjadi kesalahan saat menghubungi server.',
    })
  } finally {
    setLoadingAkun(false)
  }
}

// MEMBUKA MODAL UBAH STATUS PENYELENGGARA
function handleUbahStatusPengguna(pengguna) {
  setPenggunaUbahStatus(pengguna)
}

// FUNGSI KONFIRMASI UBAH STATUS
async function handleKonfirmasiUbahStatus() {
  const pengguna = penggunaUbahStatus

  if (!pengguna) return

  const statusBaru = pengguna.status === 'aktif' ? 'nonaktif' : 'aktif'

  setLoadingUbahStatus(true)

  try {
    const response = await fetch('/api/routes/admin_update_user_status.php', {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        user_id: pengguna.id,
        status: statusBaru,
      }),
    })

    const result = await response.json()

    if (response.ok && result.success) {
      setPenggunaUbahStatus(null)
      await ambilPengguna()

setNotifikasiAdmin({
  pesan: result.message,
  tipe: 'success',
})

    } else {
      setNotifikasiAdmin({
        pesan: result.message || 'Gagal mengubah status akun.',
        tipe: 'error',
      })
    }
  } catch (error) {
    setNotifikasiAdmin({
      pesan: 'Gagal menghubungi server.',
      tipe: 'error',
    })
  } finally {
    setLoadingUbahStatus(false)
  }
}

// FUNGSI SIMPAN EDIT PENGGUNA
async function handleSimpanEditPengguna(e) {
  e.preventDefault()

  if (
    !penggunaEdit.nama.trim() ||
    !penggunaEdit.nim.trim() ||
    !penggunaEdit.email.trim()
  ) {
    setNotifikasiAdmin({
      pesan: 'Semua data wajib diisi.',
      tipe: 'error',
    })
    return
  }

  setLoadingSimpanPengguna(true)

  try {
    const response = await fetch('/api/routes/admin_update_user.php', {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        user_id: penggunaEdit.id,
        nama: penggunaEdit.nama.trim(),
        nim: penggunaEdit.nim.trim(),
        email: penggunaEdit.email.trim(),
      }),
    })

    const result = await response.json()

    if (!response.ok || !result.success) {
      setNotifikasiAdmin({
        pesan: result.message || 'Gagal memperbarui data pengguna.',
        tipe: 'error',
      })
      return
    }

    setTampilFormEditPengguna(false)
    setPenggunaEdit(null)

    setNotifikasiAdmin({
      pesan: result.message || 'Data pengguna berhasil diperbarui.',
      tipe: 'success',
    })

    await ambilPengguna()

  } catch (error) {
    console.error('Gagal memperbarui pengguna:', error)

    setNotifikasiAdmin({
      pesan: 'Tidak dapat terhubung ke server.',
      tipe: 'error',
    })

  } finally {
    setLoadingSimpanPengguna(false)
  }
}
  return (
    <div className="flex min-h-screen bg-slate-100">

{/* SIDEBAR */}
<aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col overflow-hidden border-r border-white/10 bg-[#102C52] p-5 text-white shadow-2xl">

  {/* LOGO */}
  <div className="border-b border-white/10 px-3 pb-7 pt-3">
    <h1 className="text-3xl font-black tracking-wider">
      SI-EVENT<span className="text-yellow-400">.</span>
    </h1>

    <div className="mt-3 inline-flex items-center gap-2 rounded-lg bg-blue-400/10 px-3 py-2">
      <span className="h-2 w-2 rounded-full bg-green-400"></span>
      <span className="text-xs font-semibold tracking-wide text-blue-200">
        PANEL ADMINISTRATOR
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

  if (item === 'Pengaturan Akun') {
    ambilAkunAdmin()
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
              item === 'Verifikasi Event' ? '✓' :
              item === 'Data Pengguna' ? '♙' :
              item === 'Kelola Event' ? '▣' : '•'}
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

{/* KONTEN UTAMA */}
<main className="min-w-0 flex-1 bg-[#F5F7FB] p-6 md:p-8">
 

{/* DASHBOARD */}
{halamanAktif === 'Dashboard' && (
  <div className="mt-1 space-y-8">

{/* HEADER DASHBOARD */}
<div>
  <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5">
    <span className="h-2 w-2 rounded-full bg-green-500"></span>
    <p className="text-[11px] font-bold uppercase tracking-widest text-blue-600">
      {formAkun.nama || 'Administrator'} Dashboard
    </p>
  </div>

      <h2 className="text-3xl font-extrabold tracking-tight text-[#163B70]">
        Dashboard
      </h2>

      <p className="mt-2 text-sm text-slate-500">
        Selamat datang di panel administrator SI-EVENT.
        <br className="hidden sm:block" />
        Pantau dan kelola seluruh aktivitas platform dengan mudah.
      </p>
    </div>

    {/* STATISTIK DASHBOARD */}
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">

      {/* TOTAL EVENT */}
      <div className="group rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-500">
              Total Event
            </p>
            <h3 className="mt-4 text-4xl font-extrabold text-[#163B70]">
              {daftarEvent.length}
            </h3>
            <p className="mt-2 text-xs text-slate-400">
              Seluruh event terdaftar
            </p>
          </div>

          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-2xl transition group-hover:bg-blue-100">
            📅
          </div>
        </div>

        <div className="mt-6 h-1 w-full overflow-hidden rounded-full bg-slate-100">
          <div className="h-full w-full rounded-full bg-blue-600"></div>
        </div>
      </div>

      {/* MENUNGGU VERIFIKASI */}
      <div className="group rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-500">
              Menunggu Verifikasi
            </p>
            <h3 className="mt-4 text-4xl font-extrabold text-yellow-500">
              {daftarEvent.filter(event => event.status === 'menunggu').length}
            </h3>
            <p className="mt-2 text-xs text-slate-400">
              Perlu ditinjau admin
            </p>
          </div>

          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-yellow-50 text-2xl transition group-hover:bg-yellow-100">
            ⏳
          </div>
        </div>

        <div className="mt-6 h-1 w-full overflow-hidden rounded-full bg-slate-100">
          <div className="h-full w-full rounded-full bg-yellow-500"></div>
        </div>
      </div>

      {/* EVENT AKTIF */}
      <div className="group rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-500">
              Event Aktif
            </p>
            <h3 className="mt-4 text-4xl font-extrabold text-green-600">
              {daftarEvent.filter(event => event.status === 'aktif').length}
            </h3>
            <p className="mt-2 text-xs text-slate-400">
              Event telah disetujui
            </p>
          </div>

          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-2xl transition group-hover:bg-green-100">
            ✅
          </div>
        </div>

        <div className="mt-6 h-1 w-full overflow-hidden rounded-full bg-slate-100">
          <div className="h-full w-full rounded-full bg-green-500"></div>
        </div>
      </div>

      {/* EVENT DITOLAK */}
      <div className="group rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-500">
              Event Ditolak
            </p>
            <h3 className="mt-4 text-4xl font-extrabold text-red-500">
              {daftarEvent.filter(event => event.status === 'ditolak').length}
            </h3>
            <p className="mt-2 text-xs text-slate-400">
              Event tidak disetujui
            </p>
          </div>

          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-2xl transition group-hover:bg-red-100">
            ❌
          </div>
        </div>

        <div className="mt-6 h-1 w-full overflow-hidden rounded-full bg-slate-100">
          <div className="h-full w-full rounded-full bg-red-500"></div>
        </div>
      </div>

    </div>

 {/* RINGKASAN DASHBOARD */}
<div className="relative overflow-hidden rounded-3xl border border-slate-100 bg-white p-6 shadow-sm md:p-8">

  <div className="flex items-center justify-between gap-4">
    <div>
      <p className="text-xs font-black tracking-[0.2em] text-yellow-500">
        SI-EVENT ADMINISTRATION
      </p>

      <h3 className="mt-2 text-2xl font-black tracking-tight text-[#163B70]">
        Dashboard Administrator
      </h3>

      <p className="mt-2 text-sm text-slate-500">
        Pusat kendali dan pengelolaan platform SI-EVENT.
      </p>
    </div>

    <div className="hidden h-14 w-14 items-center justify-center rounded-2xl bg-yellow-100 text-3xl sm:flex">
      📊
    </div>
  </div>

  <div className="relative mt-7 overflow-hidden rounded-2xl bg-gradient-to-br from-[#102D55] via-[#163B70] to-blue-700 p-6 text-white shadow-lg md:p-9">

    <div className="absolute -right-12 -top-16 h-52 w-52 rounded-full border-[25px] border-white/5"></div>

    <div className="absolute -bottom-20 right-28 h-48 w-48 rounded-full bg-yellow-400/10 blur-3xl"></div>

    <div className="relative z-10 max-w-2xl">

      <span className="inline-flex items-center rounded-full border border-yellow-400/30 bg-yellow-400/10 px-4 py-2 text-xs font-bold tracking-wider text-yellow-300">
        PANEL ADMINISTRATOR
      </span>

      <h3 className="mt-5 text-2xl font-black leading-tight sm:text-3xl md:text-4xl">
        Kendalikan Aktivitas,
        <br />
        <span className="text-yellow-400">
          Kembangkan SI-EVENT.
        </span>
      </h3>

      <p className="mt-4 max-w-xl text-sm leading-7 text-blue-100 sm:text-base">
        Pantau aktivitas platform, kelola data pengguna, dan verifikasi
        event mahasiswa Universitas Sriwijaya untuk memastikan
        penyelenggaraan kegiatan berjalan dengan baik.
      </p>

    </div>
  </div>

</div>

  </div>
)}

{/* VERIFIKASI EVENT */}
{halamanAktif === 'Verifikasi Event' && (
  <div className="mt-1 space-y-6">

    {/* HEADER VERIFIKASI */}
    <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-yellow-50 px-3 py-1.5">
            <span className="h-2 w-2 rounded-full bg-yellow-500"></span>
            <span className="text-[11px] font-bold uppercase tracking-wider text-yellow-700">
              Pemeriksaan Pengajuan
            </span>
          </div>

          <h3 className="text-xl font-extrabold text-[#163B70]">
            Verifikasi Event
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            Periksa dan tinjau pengajuan event dari penyelenggara sebelum ditampilkan kepada pengunjung.
          </p>
        </div>

<div className="inline-flex items-center gap-3 rounded-xl bg-yellow-50 px-4 py-2.5">
  <span className="text-lg">⏳</span>

  <span className="text-sm font-semibold text-yellow-700">
    Menunggu:
  </span>

  <span className="text-lg font-extrabold text-yellow-600">
    {daftarEvent.filter(event => event.status === 'menunggu').length}
  </span>
</div>

      </div>
    </div>

    {/* DAFTAR EVENT */}
    {loading ? (
      <div className="rounded-2xl border border-slate-100 bg-white p-12 text-center shadow-sm">
        <p className="text-sm font-medium text-slate-500">
          Memuat data pengajuan event...
        </p>
      </div>

    ) : daftarEvent.filter(event => event.status === 'menunggu').length === 0 ? (

      <div className="rounded-2xl border border-slate-100 bg-white p-12 text-center shadow-sm">

        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-blue-50 text-4xl">
          📭
        </div>

        <h4 className="mt-5 text-lg font-extrabold text-[#163B70]">
          Belum Ada Pengajuan Event
        </h4>

        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-500">
          Saat penyelenggara mengajukan event baru, data pengajuan akan muncul di halaman ini untuk diperiksa.
        </p>

        <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-green-50 px-4 py-2 text-xs font-bold text-green-600">
          ✓ Semua pengajuan telah diperiksa
        </div>

      </div>

    ) : (

      <div className="grid gap-6 lg:grid-cols-2">

        {daftarEvent
          .filter(event => event.status === 'menunggu')
          .map(event => (

            <div
              key={event.id}
              className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
            >

              <div className="h-1.5 bg-gradient-to-r from-yellow-400 to-yellow-300"></div>

              <div className="p-6">

                {/* STATUS */}
                <div className="flex items-center justify-between gap-3">

                  <span className="inline-flex items-center gap-2 rounded-full bg-yellow-50 px-3 py-1.5 text-xs font-bold text-yellow-700">
                    <span className="h-2 w-2 rounded-full bg-yellow-500"></span>
                    Menunggu Verifikasi
                  </span>

                  <span className="text-xs font-medium text-slate-400">
                    ID Event #{event.id}
                  </span>

                </div>

                {/* NAMA EVENT */}
                <h4 className="mt-5 text-xl font-extrabold leading-snug text-[#163B70] transition group-hover:text-blue-700">
                  {event.nama_event}
                </h4>

                {/* INFORMASI EVENT */}
                <div className="mt-6 space-y-4 border-t border-slate-100 pt-5">

                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50">
                      🏷️
                    </div>

                    <div>
                      <p className="text-xs font-medium text-slate-400">
                        Kategori
                      </p>

                      <p className="mt-1 text-sm font-bold text-slate-700">
                        {event.kategori}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50">
                      📍
                    </div>

                    <div>
                      <p className="text-xs font-medium text-slate-400">
                        Lokasi
                      </p>

                      <p className="mt-1 text-sm font-bold text-slate-700">
                        {event.lokasi}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50">
                      👤
                    </div>

                    <div>
                      <p className="text-xs font-medium text-slate-400">
                        Penyelenggara
                      </p>

                      <p className="mt-1 text-sm font-bold text-slate-700">
                        {event.nama_penyelenggara}
                      </p>
                    </div>
                  </div>

                </div>

                {/* TOMBOL AKSI */}
<div className="mt-6 flex flex-wrap gap-3 border-t border-slate-100 pt-5">

  <button
    onClick={() => handleVerifikasi(event, 'aktif')}
    className="flex-1 rounded-xl bg-green-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition duration-200 hover:bg-green-700 hover:shadow-md"
  >
    ✓ Setujui Event
  </button>

  <button
    onClick={() => handleVerifikasi(event, 'ditolak')}
    className="flex-1 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-bold text-red-600 transition duration-200 hover:bg-red-600 hover:text-white"
  >
    ✕ Tolak Event
  </button>

</div>

              </div>
            </div>

          ))}

      </div>
    )}

  </div>
)}

{/* DATA PENGGUNA */}
{halamanAktif === 'Data Pengguna' && (
  <div className="mt-1 space-y-6">

    {/* HEADER DATA PENGGUNA */}
    <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5">
            <span className="h-2 w-2 rounded-full bg-blue-500"></span>
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
              Manajemen Pengguna
            </span>
          </div>

          <h3 className="text-xl font-extrabold text-[#163B70]">
            Data Pengguna
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            Kelola dan pantau seluruh pengguna yang terdaftar di platform SI-EVENT.
          </p>
        </div>

<div className="flex items-center gap-3 rounded-xl border border-blue-100 bg-blue-50 px-4 py-2.5">
  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-lg shadow-sm">
    👥
  </div>

  <div>
    <p className="text-xs font-semibold text-blue-500">
      Total Pengguna
    </p>
    <p className="text-xl font-extrabold text-[#163B70]">
      {daftarPengguna.length}
    </p>
  </div>
</div>

      </div>
    </div>

    {/* TABEL DATA PENGGUNA */}
    <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-6">

        <div>
          <h4 className="text-lg font-extrabold text-[#163B70]">
            Daftar Pengguna Terdaftar
          </h4>

          <p className="mt-1 text-sm text-slate-500">
            Informasi akun pengguna dan hak akses sistem.
          </p>
        </div>

        <span className="rounded-xl bg-blue-50 px-4 py-2 text-sm font-bold text-blue-700">
          {daftarPengguna.length} Pengguna
        </span>

      </div>

      {loadingPengguna ? (

        <div className="p-12 text-center">
          <p className="text-sm font-medium text-slate-500">
            Memuat data pengguna...
          </p>
        </div>

      ) : daftarPengguna.length === 0 ? (

        <div className="p-12 text-center">

          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-blue-50 text-4xl">
            👥
          </div>

          <h4 className="mt-5 text-lg font-extrabold text-[#163B70]">
            Belum Ada Pengguna
          </h4>

          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-500">
            Data pengguna yang terdaftar di platform SI-EVENT akan ditampilkan di sini.
          </p>

        </div>

      ) : (

        <div className="overflow-x-auto">

          <table className="w-full min-w-[850px] text-left">

            <thead>
              <tr className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
                <th className="px-6 py-4">No.</th>
                <th className="px-6 py-4">Nama Pengguna</th>
                <th className="px-6 py-4">NIM</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4 text-center">Status Akun</th>
                <th className="px-6 py-4 text-center">Aksi</th>
              </tr>
            </thead>

            <tbody>

              {daftarPengguna.map((pengguna, index) => (

                <tr
                  key={pengguna.id}
                  className="border-t border-slate-100 text-sm transition-colors hover:bg-blue-50/40"
                >

                  <td className="px-6 py-4 font-medium text-slate-500">
                    {index + 1}
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">

                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 font-bold text-[#163B70]">
                        {pengguna.nama?.charAt(0)?.toUpperCase() || '?'}
                      </div>

                      <span className="font-bold text-[#163B70]">
                        {pengguna.nama}
                      </span>

                    </div>
                  </td>

<td className="px-6 py-4">

  {pengguna.role === 'mahasiswa' ? (
    <span className="font-medium text-slate-600">
      {pengguna.nim || '-'}
    </span>
  ) : (
    <span className="inline-flex rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-400">
      Tidak berlaku
    </span>
  )}

</td>

                  <td className="px-6 py-4 text-slate-600">
                    {pengguna.email}
                  </td>

<td className="px-6 py-4">

  <span
    className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold capitalize ${
      pengguna.role === 'mahasiswa'
        ? 'border border-blue-100 bg-blue-50 text-blue-700'
        : 'border border-amber-100 bg-amber-50 text-amber-700'
    }`}
  >
    {pengguna.role === 'mahasiswa' ? '🎓 Mahasiswa' : '🏢 Penyelenggara'}
  </span>

</td>

<td className="px-6 py-4 text-center">
  <span
    className={`inline-flex items-center justify-center whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold ${
      pengguna.status === 'aktif'
        ? 'border border-green-100 bg-green-50 text-green-700'
        : 'border border-red-100 bg-red-50 text-red-600'
    }`}
  >
    <span className="mr-1.5">●</span>
    {pengguna.status === 'aktif' ? 'Aktif' : 'Nonaktif'}
  </span>
</td>

                  <td className="px-6 py-4">

                    <div className="flex justify-center gap-2">

{pengguna.role === 'mahasiswa' && (
  <button
    onClick={() => handleEditPengguna(pengguna)}
    className="rounded-lg border border-blue-100 bg-blue-50 px-4 py-2 text-xs font-bold text-blue-700 transition duration-200 hover:bg-blue-600 hover:text-white"
  >
    ✎ Edit
  </button>
)}

{pengguna.role === 'penyelenggara' && (
  <button
    onClick={() => handleUbahStatusPengguna(pengguna)}
    className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
      pengguna.status === 'aktif'
        ? 'border border-red-100 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white'
        : 'border border-green-100 bg-green-50 text-green-700 hover:bg-green-600 hover:text-white'
    }`}
  >
    {pengguna.status === 'aktif' ? 'Nonaktifkan' : 'Aktifkan'}
  </button>
)}

{pengguna.role === 'mahasiswa' && (
  <button
    onClick={() => handleHapusPengguna(pengguna)}
    className="rounded-lg border border-red-100 bg-red-50 px-4 py-2 text-xs font-bold text-red-600 transition duration-200 hover:bg-red-600 hover:text-white"
  >
    ✕ Hapus
  </button>
)}

                    </div>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      )}

    </div>

  </div>
)}

  {/* KELOLA EVENT */}
  {halamanAktif === 'Kelola Event' && (
    <div className="mt-1 space-y-6">

      {/* HEADER KELOLA EVENT */}
      <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">

        <div className="flex flex-wrap items-center justify-between gap-4">

          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5">
              <span className="h-2 w-2 rounded-full bg-blue-500"></span>
              <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
                Manajemen Event
              </span>
            </div>

            <h3 className="text-xl font-extrabold text-[#163B70]">
              Kelola Event
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Pantau dan kelola seluruh event yang terdaftar di platform SI-EVENT.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-blue-100 bg-blue-50 px-5 py-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-xl">
              📅
            </div>

            <div>
              <p className="text-xs font-semibold text-blue-700">
                Total Event
              </p>

              <p className="text-2xl font-black text-[#163B70]">
                {daftarEvent.length}
              </p>
            </div>
          </div>

        </div>
      </div>

      {/* TABEL SELURUH EVENT */}
      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-6">

          <div>
            <h4 className="text-lg font-extrabold text-[#163B70]">
              Daftar Seluruh Event
            </h4>

            <p className="mt-1 text-sm text-slate-500">
              Informasi event dan penyelenggara yang terdaftar.
            </p>
          </div>

          <span className="rounded-xl bg-blue-50 px-4 py-2 text-sm font-bold text-blue-700">
            {daftarEvent.length} Event
          </span>

        </div>

        {loading ? (

          <div className="p-12 text-center">
            <p className="text-sm font-medium text-slate-500">
              Memuat data event...
            </p>
          </div>

        ) : daftarEvent.length === 0 ? (

          <div className="p-12 text-center">

            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-blue-50 text-4xl">
              📅
            </div>

            <h4 className="mt-5 text-lg font-extrabold text-[#163B70]">
              Belum Ada Event
            </h4>

            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-500">
              Event yang didaftarkan oleh penyelenggara akan ditampilkan di halaman ini.
            </p>

          </div>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full min-w-[1050px] text-left">

              <thead>
                <tr className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-4">No.</th>
                  <th className="px-6 py-4">Nama Event</th>
                  <th className="px-6 py-4">Penyelenggara</th>
                  <th className="px-6 py-4">Lokasi</th>
                  <th className="px-6 py-4">Kuota</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-center">Aksi</th>
                </tr>
              </thead>

              <tbody>

                {daftarEvent.map((event, index) => (

                  <tr
                    key={event.id}
                  className="border-t border-slate-100 text-sm transition-colors hover:bg-blue-50/40"
                >

                  <td className="px-6 py-4 font-medium text-slate-500">
                    {index + 1}
                  </td>

                  <td className="px-6 py-4">
                    <span className="font-bold text-[#163B70]">
                      {event.nama_event}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-slate-600">
                    {event.nama_penyelenggara}
                  </td>

                  <td className="px-6 py-4 text-slate-600">
                    {event.lokasi}
                  </td>

                  <td className="px-6 py-4 font-semibold text-slate-700">
                    {event.kuota}
                  </td>

                  <td className="px-6 py-4">

                    <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold capitalize ${
                      event.status === 'aktif'
                        ? 'bg-green-50 text-green-700'
                        : event.status === 'menunggu'
                        ? 'bg-yellow-50 text-yellow-700'
                        : 'bg-red-50 text-red-700'
                    }`}>
                      <span className={`h-2 w-2 rounded-full ${
                        event.status === 'aktif'
                          ? 'bg-green-500'
                          : event.status === 'menunggu'
                          ? 'bg-yellow-500'
                          : 'bg-red-500'
                      }`}></span>

                      {event.status}
                    </span>

                  </td>

                  <td className="px-6 py-4">

                    <div className="flex justify-center">

                      <button
                        onClick={() => handleHapusEvent(event.id)}
                        className="rounded-lg border border-red-100 bg-red-50 px-4 py-2 text-xs font-bold text-red-600 transition duration-200 hover:bg-red-600 hover:text-white"
                      >
                        ✕ Hapus
                      </button>

                    </div>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      )}

    </div>

  </div>
)}

{/* PENGATURAN AKUN ADMIN */}
{halamanAktif === 'Pengaturan Akun' && (
  <div className="mt-1 space-y-6">

    {/* HEADER */}
    <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
      <div className="flex items-center gap-4">

        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-3xl">
          ⚙️
        </div>

        <div>
          <h3 className="text-xl font-extrabold text-[#163B70]">
            Pengaturan Akun
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Kelola informasi pribadi dan keamanan akun Administrator.
          </p>
        </div>

      </div>
    </div>

    {/* FORM PENGATURAN */}
    <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">

      <form onSubmit={handleSimpanAkun} className="max-w-2xl space-y-6">

        {/* INFORMASI AKUN */}
        <div>
          <h4 className="text-lg font-extrabold text-[#163B70]">
            Informasi Administrator
          </h4>

          <p className="mt-1 text-sm text-slate-500">
            Perbarui nama dan email yang digunakan untuk login.
          </p>
        </div>

        {/* NAMA */}
        <div>
          <label className="mb-2 block text-sm font-bold text-slate-700">
            Nama Administrator
          </label>

          <input
            type="text"
            value={formAkun.nama}
            onChange={(e) =>
              setFormAkun({ ...formAkun, nama: e.target.value })
            }
            required
            maxLength={100}
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            placeholder="Masukkan nama administrator"
          />
        </div>

        {/* EMAIL */}
        <div>
          <label className="mb-2 block text-sm font-bold text-slate-700">
            Email Login
          </label>

          <input
            type="email"
            value={formAkun.email}
            onChange={(e) =>
              setFormAkun({ ...formAkun, email: e.target.value })
            }
            required
            maxLength={100}
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            placeholder="Masukkan email"
          />
        </div>

        <div className="border-t border-slate-100 pt-6">
          <h4 className="text-lg font-extrabold text-[#163B70]">
            Keamanan Akun
          </h4>

          <p className="mt-1 text-sm text-slate-500">
            Masukkan password lama untuk mengonfirmasi perubahan akun.
          </p>
        </div>

{/* PASSWORD LAMA */}
<div>
  <label className="mb-2 block text-sm font-bold text-slate-700">
    Password Lama
  </label>

  <div className="relative">
    <input
      type="password"
      value={formAkun.password_lama}
      onChange={(e) =>
        setFormAkun({ ...formAkun, password_lama: e.target.value })
      }
      autoComplete="current-password"
      className="w-full rounded-xl border border-slate-200 px-4 py-3 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      placeholder="Masukkan password lama"
    />

  </div>
</div>

{/* PASSWORD BARU */}
<div>
  <label className="mb-2 block text-sm font-bold text-slate-700">
    Password Baru
    <span className="ml-2 text-xs font-medium text-slate-400">
      (Opsional)
    </span>
  </label>

  <div className="relative">
    <input
      type="password"
      value={formAkun.password_baru}
      onChange={(e) =>
        setFormAkun({ ...formAkun, password_baru: e.target.value })
      }
      minLength={8}
      autoComplete="new-password"
      className="w-full rounded-xl border border-slate-200 px-4 py-3 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      placeholder="Kosongkan jika tidak ingin mengganti password"
    />

  </div>

  <p className="mt-2 text-xs text-slate-400">
    Password baru minimal 8 karakter.
  </p>
</div>

        {/* TOMBOL SIMPAN */}
        <div className="border-t border-slate-100 pt-5">

          <button
            type="submit"
            disabled={loadingAkun}
            className="rounded-xl bg-[#163B70] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-blue-900/20 transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loadingAkun ? 'Menyimpan...' : '💾 Simpan Perubahan'}
          </button>

        </div>

      </form>

    </div>

  </div>
)}

</main>
{/* MODAL EDIT PENGGUNA */}
{tampilFormEditPengguna && penggunaEdit && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">

    <div className="w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl">

      {/* HEADER MODAL */}
      <div className="bg-gradient-to-r from-[#102C52] to-[#163B70] px-7 py-6 text-white">
        <div className="flex items-center justify-between">

          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 text-2xl">
              ✏️
            </div>

            <div>
              <h3 className="text-xl font-extrabold">
                Edit Pengguna
              </h3>
              <p className="mt-1 text-sm text-blue-100">
                Perbarui informasi akun mahasiswa
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setTampilFormEditPengguna(false)
              setPenggunaEdit(null)
            }}
            className="rounded-lg px-3 py-2 text-xl text-white/80 transition hover:bg-white/15 hover:text-white"
          >
            ×
          </button>

        </div>
      </div>

      {/* FORM */}
      <form onSubmit={handleSimpanEditPengguna} className="space-y-5 p-7">

        {/* NAMA */}
        <div>
          <label className="mb-2 block text-sm font-bold text-slate-700">
            Nama Lengkap
          </label>

          <input
            type="text"
            value={penggunaEdit.nama}
            onChange={(e) =>
              setPenggunaEdit({ ...penggunaEdit, nama: e.target.value })
            }
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
            placeholder="Masukkan nama lengkap"
            required
          />
        </div>

        {/* NIM */}
        <div>
          <label className="mb-2 block text-sm font-bold text-slate-700">
            NIM
          </label>

          <input
            type="text"
            value={penggunaEdit.nim}
            onChange={(e) =>
              setPenggunaEdit({ ...penggunaEdit, nim: e.target.value })
            }
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
            placeholder="Masukkan NIM"
            required
          />
        </div>

        {/* EMAIL */}
        <div>
          <label className="mb-2 block text-sm font-bold text-slate-700">
            Email
          </label>

          <input
            type="email"
            value={penggunaEdit.email}
            onChange={(e) =>
              setPenggunaEdit({ ...penggunaEdit, email: e.target.value })
            }
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
            placeholder="Masukkan email"
            required
          />
        </div>

  {/* TOMBOL */}
<div className="flex justify-end gap-3 border-t border-slate-100 pt-5">

  <button
    type="button"
    onClick={() => {
      setTampilFormEditPengguna(false)
      setPenggunaEdit(null)
    }}
    disabled={loadingSimpanPengguna}
    className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
  >
    Batal
  </button>

  <button
    type="submit"
    disabled={loadingSimpanPengguna}
    className="rounded-xl bg-[#163B70] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-blue-900/20 transition hover:bg-[#102C52] disabled:cursor-not-allowed disabled:opacity-60"
  >
    {loadingSimpanPengguna ? 'Menyimpan...' : 'Simpan Perubahan'}
  </button>

</div>

</form>
</div>
</div>
)}

{/* ========================================== */}
{/* MODAL KONFIRMASI HAPUS PENGGUNA */}
{/* ========================================== */}

{penggunaHapus && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">

    <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">

      {/* HEADER MODAL */}
      <div className="bg-gradient-to-r from-[#102C52] to-[#163B70] px-7 py-6 text-white">

        <div className="flex items-center justify-between">

          <div>
            <h3 className="text-xl font-extrabold">
              Hapus Pengguna
            </h3>

            <p className="mt-1 text-sm text-blue-100">
              Konfirmasi penghapusan akun mahasiswa
            </p>
          </div>

          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 text-2xl">
            🗑️
          </div>

        </div>
      </div>

      {/* ISI MODAL */}
      <div className="space-y-5 p-7">

        <div className="rounded-2xl border border-red-100 bg-red-50 p-5">

          <div className="mb-3 flex items-center gap-3">
            <span className="text-2xl">⚠️</span>

            <p className="font-bold text-red-700">
              Apakah kamu yakin?
            </p>
          </div>

          <p className="text-sm leading-relaxed text-red-600">
            Kamu akan menghapus akun mahasiswa berikut beserta
            seluruh riwayat pendaftaran dan kehadirannya.
            Tindakan ini tidak dapat dibatalkan.
          </p>

        </div>

        {/* DATA PENGGUNA */}
        <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">

          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Pengguna yang akan dihapus
          </p>

          <p className="mt-2 font-bold text-[#163B70]">
            {penggunaHapus.nama}
          </p>

          <p className="mt-1 text-sm text-slate-500">
            {penggunaHapus.email}
          </p>

        </div>

        {/* TOMBOL AKSI */}
        <div className="flex gap-3 pt-2">

          <button
            type="button"
            onClick={() => setPenggunaHapus(null)}
            disabled={loadingHapusPengguna}
            className="flex-1 rounded-xl border border-slate-200 px-4 py-3 font-bold text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
          >
            Batal
          </button>

          <button
            type="button"
            onClick={handleKonfirmasiHapusPengguna}
            disabled={loadingHapusPengguna}
            className="flex-1 rounded-xl bg-red-600 px-4 py-3 font-bold text-white shadow-lg shadow-red-200 transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loadingHapusPengguna ? 'Menghapus...' : 'Ya, Hapus'}
          </button>

        </div>

      </div>
    </div>
  </div>
)}

{/* MODAL KONFIRMASI UBAH STATUS */}
{penggunaUbahStatus && (
  <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
    <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">

      <div className="bg-gradient-to-r from-[#102C52] to-[#163B70] px-7 py-6 text-white">
        <h3 className="text-xl font-extrabold">
          {penggunaUbahStatus.status === 'aktif'
            ? 'Nonaktifkan Akun'
            : 'Aktifkan Akun'}
        </h3>

        <p className="mt-1 text-sm text-blue-100">
          Konfirmasi perubahan status penyelenggara
        </p>
      </div>

      <div className="space-y-5 p-7">

        <div className="rounded-2xl border border-amber-100 bg-amber-50 p-5">
          <p className="font-bold text-amber-700">
            Apakah kamu yakin?
          </p>

          <p className="mt-2 text-sm leading-relaxed text-amber-600">
            {penggunaUbahStatus.status === 'aktif'
              ? 'Akun ini akan dinonaktifkan dan tidak dapat digunakan untuk login.'
              : 'Akun ini akan diaktifkan kembali dan dapat digunakan untuk login.'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Akun Penyelenggara
          </p>

          <p className="mt-2 font-bold text-[#163B70]">
            {penggunaUbahStatus.nama}
          </p>

          <p className="mt-1 text-sm text-slate-500">
            {penggunaUbahStatus.email}
          </p>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => setPenggunaUbahStatus(null)}
            disabled={loadingUbahStatus}
            className="flex-1 rounded-xl border border-slate-200 px-4 py-3 font-bold text-slate-600 transition hover:bg-slate-100"
          >
            Batal
          </button>

          <button
            type="button"
            onClick={handleKonfirmasiUbahStatus}
            disabled={loadingUbahStatus}
            className={`flex-1 rounded-xl px-4 py-3 font-bold text-white transition disabled:opacity-50 ${
              penggunaUbahStatus.status === 'aktif'
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-green-600 hover:bg-green-700'
            }`}
          >
            {loadingUbahStatus
              ? 'Memproses...'
              : penggunaUbahStatus.status === 'aktif'
                ? 'Ya, Nonaktifkan'
                : 'Ya, Aktifkan'}
          </button>
        </div>

      </div>
    </div>
  </div>
)}

{/* MODAL KONFIRMASI VERIFIKASI EVENT */}
{eventVerifikasi && (
  <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">

    <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">

      {/* HEADER */}
      <div className="bg-gradient-to-r from-[#102C52] to-[#163B70] px-7 py-6 text-white">
        <h3 className="text-xl font-extrabold">
          Konfirmasi Verifikasi Event
        </h3>

        <p className="mt-1 text-sm text-blue-100">
          Pastikan keputusan verifikasi sudah benar.
        </p>
      </div>

      {/* ISI MODAL */}
      <div className="space-y-5 p-7">

        <div className={`rounded-2xl border p-5 ${
          eventVerifikasi.status === 'aktif'
            ? 'border-green-100 bg-green-50'
            : 'border-red-100 bg-red-50'
        }`}>

          <p className="text-sm font-semibold text-slate-500">
            Event yang akan diverifikasi:
          </p>

          <h4 className="mt-2 text-lg font-extrabold text-[#163B70]">
            {eventVerifikasi.nama}
          </h4>

          <p className="mt-3 text-sm font-bold">
            Keputusan: {eventVerifikasi.status === 'aktif' ? 'Setujui Event' : 'Tolak Event'}
          </p>
        </div>

        <p className="text-sm leading-relaxed text-slate-500">
          {eventVerifikasi.status === 'aktif'
            ? 'Apakah kamu yakin ingin menyetujui event ini? Event akan ditampilkan kepada pengunjung.'
            : 'Apakah kamu yakin ingin menolak pengajuan event ini?'}
        </p>

        {/* TOMBOL */}
        <div className="flex gap-3">

          <button
            type="button"
            onClick={() => setEventVerifikasi(null)}
            disabled={loadingVerifikasi}
            className="flex-1 rounded-xl border border-slate-200 px-4 py-3 font-bold text-slate-600 transition hover:bg-slate-100"
          >
            Batal
          </button>

          <button
            type="button"
            onClick={handleKonfirmasiVerifikasi}
            disabled={loadingVerifikasi}
            className={`flex-1 rounded-xl px-4 py-3 font-bold text-white transition disabled:opacity-50 ${
              eventVerifikasi.status === 'aktif'
                ? 'bg-green-600 hover:bg-green-700'
                : 'bg-red-600 hover:bg-red-700'
            }`}
          >
            {loadingVerifikasi
              ? 'Memproses...'
              : 'Ya, Konfirmasi'}
          </button>

        </div>

      </div>
    </div>
  </div>
)}

{eventHapusId !== null && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">

    <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">

      {/* HEADER MODAL */}
      <div className="bg-gradient-to-r from-[#102C52] to-[#163B70] px-7 py-6 text-white">

        <div className="flex items-center justify-between">

          <div>
            <h3 className="text-xl font-extrabold">
              Hapus Event
            </h3>

            <p className="mt-1 text-sm text-blue-100">
              Konfirmasi penghapusan event
            </p>
          </div>

          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 text-2xl">
            🗑️
          </div>

        </div>
      </div>

      {/* ISI MODAL */}
      <div className="space-y-5 p-7">

        <div className="rounded-2xl border border-red-100 bg-red-50 p-5">

          <div className="mb-3 flex items-center gap-3">
            <span className="text-2xl">⚠️</span>

            <p className="font-bold text-red-700">
              Apakah kamu yakin?
            </p>
          </div>

          <p className="text-sm leading-relaxed text-red-600">
            Kamu akan menghapus event ini beserta seluruh
            data pendaftaran dan kehadiran peserta.
            Tindakan ini tidak dapat dibatalkan.
          </p>

        </div>

        {/* TOMBOL AKSI */}
        <div className="flex gap-3 pt-2">

          <button
            type="button"
            onClick={() => setEventHapusId(null)}
            disabled={loadingHapusEvent}
            className="flex-1 rounded-xl border border-slate-200 px-4 py-3 font-bold text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
          >
            Batal
          </button>

          <button
            type="button"
            onClick={handleKonfirmasiHapusEvent}
            disabled={loadingHapusEvent}
            className="flex-1 rounded-xl bg-red-600 px-4 py-3 font-bold text-white shadow-lg shadow-red-200 transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loadingHapusEvent ? 'Menghapus...' : 'Ya, Hapus'}
          </button>

        </div>

      </div>
    </div>
  </div>
)}


{notifikasiAdmin && (
  <div className="fixed right-6 top-6 z-[100] w-full max-w-sm">

<div className={`flex items-start gap-4 rounded-2xl border bg-white p-5 shadow-2xl ${
  notifikasiAdmin.tipe === 'success'
    ? 'border-green-100'
    : notifikasiAdmin.tipe === 'warning'
      ? 'border-yellow-100'
      : 'border-red-100'
}`}>

<div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl ${
  notifikasiAdmin.tipe === 'success'
    ? 'bg-green-100 text-green-600'
    : notifikasiAdmin.tipe === 'warning'
      ? 'bg-yellow-100 text-yellow-600'
      : 'bg-red-100 text-red-600'
}`}>
        {notifikasiAdmin.tipe === 'success'
  ? '✓'
  : notifikasiAdmin.tipe === 'warning'
    ? '!'
    : '✕'}
      </div>

      <div className="min-w-0 flex-1">

        <h4 className={`font-extrabold ${
          notifikasiAdmin.tipe === 'success'
            ? 'text-green-700'
            : 'text-red-700'
        }`}>
          {notifikasiAdmin.tipe === 'success'
  ? 'Berhasil!'
  : notifikasiAdmin.tipe === 'warning'
    ? 'Perhatian!'
    : 'Terjadi Kesalahan'}
        </h4>

        <p className="mt-1 text-sm leading-relaxed text-slate-600">
          {notifikasiAdmin.pesan}
        </p>

      </div>

      <button
        type="button"
        onClick={() => setNotifikasiAdmin(null)}
        className="text-slate-400 transition hover:text-slate-700"
      >
        ✕
      </button>

    </div>
  </div>
)}

    </div>
  )
}

export default DashboardAdmin