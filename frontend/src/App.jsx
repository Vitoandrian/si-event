import { useEffect, useState } from 'react'

import Pendaftaran from './pages/Pendaftaran'
import Tiket from './pages/Tiket'
import Riwayat from './pages/Riwayat'
import Login from './pages/Login'
import Registrasi from './pages/Registrasi'
import DashboardPenyelenggara from './pages/DashboardPenyelenggara'
import DashboardAdmin from './pages/DashboardAdmin'

// DATA EVENT SEMENTARA


const categories = [
  'Semua',
  'Seminar',
  'Lokakarya',
  'Kompetisi',
  'Webinar',
]

function App() {
  // STATE NAVIGASI
  const [halamanLogin, setHalamanLogin] = useState(false)
  const [halamanRegistrasi, setHalamanRegistrasi] = useState(false)
  const [halamanPendaftaran, setHalamanPendaftaran] = useState(false)
  const [halamanTiket, setHalamanTiket] = useState(false)
  const [halamanRiwayat, setHalamanRiwayat] = useState(false)
  const [halamanPenyelenggara, setHalamanPenyelenggara] = useState(false)
  const [menuAktif, setMenuAktif] = useState('beranda')
  // STATE NAVBAR MOBILE
  const [menuMobileTerbuka, setMenuMobileTerbuka] = useState(false)
  // STATE MODAL LOGOUT
  const [tampilKonfirmasiLogout, setTampilKonfirmasiLogout] = useState(false)
  const [loadingLogout, setLoadingLogout] = useState(false)
  const [notifikasiLogout, setNotifikasiLogout] = useState(null)
 
  // NOTIFIKASI MAHASISWA
  const [notifikasiMahasiswa, setNotifikasiMahasiswa] = useState(null)

  // NOTIFIKASI PEMBATALAN
  const [notifikasiPembatalan, setNotifikasiPembatalan] = useState(null)

  // NOTIFIKASI LOGIN
   const [notifikasiLogin, setNotifikasiLogin] = useState(null)
  
   // NOTIFIKASI REGISTRASI
   const [notifikasiRegistrasi, setNotifikasiRegistrasi] = useState(null)

   // NOTIFIKASI LOGIN OTOMATIS HILANG
useEffect(() => {
  if (!notifikasiLogin) return

  const timer = setTimeout(() => {
    setNotifikasiLogin(null)
  }, 3000)

  return () => clearTimeout(timer)
}, [notifikasiLogin])

// NOTIFIKASI REGISTRASI OTOMATIS HILANG
useEffect(() => {
  if (!notifikasiRegistrasi) return

  const timer = setTimeout(() => {
    setNotifikasiRegistrasi(null)
  }, 3000)

  return () => clearTimeout(timer)
}, [notifikasiRegistrasi])

  // NOTIFIKASI MAHASISWA OTOMATIS HILANG
useEffect(() => {
  if (!notifikasiMahasiswa) return

  const timer = setTimeout(() => {
    setNotifikasiMahasiswa(null)
  }, 3000)

  return () => clearTimeout(timer)
}, [notifikasiMahasiswa])
  
// NOTIFIKASI PEMBATALAN OTOMATIS HILANG
useEffect(() => {
  if (!notifikasiPembatalan) return

  const timer = setTimeout(() => {
    setNotifikasiPembatalan(null)
  }, 3000)

  return () => clearTimeout(timer)
}, [notifikasiPembatalan])

// CEK SESSION SAAT HALAMAN DIBUKA
useEffect(() => {
  async function cekSession() {
    try {
      const response = await fetch('/api/routes/check_session.php', {
        credentials: 'include',
      })

      const result = await response.json()

      if (response.ok && result.success) {
        const akun = result.data

        setUserLogin(akun)

if (akun.role === 'penyelenggara') {
  setHalamanPenyelenggara(true)
} else {
  setHalamanPenyelenggara(false)
}
      } else {
        setUserLogin(null)
      }
    } catch (error) {
      console.error('Gagal memeriksa session:', error)
      setUserLogin(null)
    }
  }

  cekSession()
}, [])

// STATE EVENT
const [events, setEvents] = useState([])
const [loadingEvents, setLoadingEvents] = useState(true)

const [search, setSearch] = useState('')
const [halamanEvent, setHalamanEvent] = useState(1)
const [selectedCategory, setSelectedCategory] = useState('Semua')
const [selectedEvent, setSelectedEvent] = useState(null)

// DATA PESERTA
const [dataPendaftar, setDataPendaftar] = useState(null)

// MENGAMBIL DATA EVENT DARI DATABASE
useEffect(() => {
  async function ambilEvent() {
    try {
      const response = await fetch('/api/routes/events.php')
      const result = await response.json()

      if (result.success) {
        const dataEvent = result.data.map((event) => ({
          id: event.id,
          title: event.nama_event,
          category: event.kategori,
          date: new Date(event.tanggal + 'T00:00:00').toLocaleDateString(
            'id-ID',
            {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            }
          ),
          location: event.lokasi,
          description: event.deskripsi,
image: event.gambar
  ? `/api/uploads/posters/${event.gambar}`
  : 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
          kuota: Number(event.kuota) || 0,

jumlah_terdaftar: Number(event.jumlah_terdaftar) || 0,

sisa_kuota: Math.max(
  (Number(event.kuota) || 0) -
  (Number(event.jumlah_terdaftar) || 0),
  0
),
          poster_position: event.poster_position || 'center',
        }))

        setEvents(dataEvent)
      }
    } catch (error) {
      console.error('Gagal mengambil data event:', error)
    } finally {
      setLoadingEvents(false)
    }
  }

  ambilEvent()
}, [])

  // AKUN PENGGUNA
  const [dataAkun, setDataAkun] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('eventin_akun')) || []
    } catch {
      return []
    }
  })

// PENGGUNA YANG SEDANG LOGIN
const [userLogin, setUserLogin] = useState(null)
const [tampilModalLogin, setTampilModalLogin] = useState(false)

// RIWAYAT PENDAFTARAN
const [dataRiwayat, setDataRiwayat] = useState([])
const [loadingRiwayat, setLoadingRiwayat] = useState(false)
const [refreshRiwayat, setRefreshRiwayat] = useState(0)

// AMBIL RIWAYAT PENDAFTARAN DARI DATABASE
useEffect(() => {
  async function ambilRiwayat() {
    if (!userLogin || userLogin.role !== 'mahasiswa') {
      setDataRiwayat([])
      return
    }

    setLoadingRiwayat(true)

    try {
      const response = await fetch('/api/routes/my_registrations.php', {
        credentials: 'include',
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Gagal mengambil riwayat.')
      }

      const riwayat = result.data.map((item) => ({
        id: item.id,
        title: item.nama_event,
        category: item.kategori,
        date: new Date(item.tanggal + 'T00:00:00').toLocaleDateString(
          'id-ID',
          {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          }
        ),
        location: item.lokasi,
        kodeTiket: item.kode_tiket,
        status: item.status.toUpperCase(),
      }))

      setDataRiwayat(riwayat)

    } catch (error) {
      console.error('Gagal mengambil riwayat:', error)
    } finally {
      setLoadingRiwayat(false)
    }
  }

 ambilRiwayat()
}, [userLogin, refreshRiwayat])

  // SIMPAN AKUN
  useEffect(() => {
    localStorage.setItem('eventin_akun', JSON.stringify(dataAkun))
  }, [dataAkun])

  // FILTER EVENT
  const filteredEvents = events.filter((event) => {
    const cocokNama = event.title
      .toLowerCase()
      .includes(search.toLowerCase())

    const cocokKategori =
      selectedCategory === 'Semua' ||
      event.category === selectedCategory

    return cocokNama && cocokKategori
  })

  // PAGINATION EVENT
const eventPerHalaman = 10

const totalHalaman = Math.ceil(filteredEvents.length / eventPerHalaman)

const indexAwal = (halamanEvent - 1) * eventPerHalaman

const eventDitampilkan = filteredEvents.slice(
  indexAwal,
  indexAwal + eventPerHalaman
)

// PROSES REGISTRASI
async function handleRegistrasi(data) {
    // VALIDASI KOLOM KOSONG
  if (!data.nama?.trim()) {
    setNotifikasiRegistrasi({
      tipe: 'warning',
      pesan: data.role === 'mahasiswa'
        ? 'Nama lengkap wajib diisi.'
        : 'Nama organisasi wajib diisi.',
    })
    return
  }

  if (data.role === 'mahasiswa' && !data.nim?.trim()) {
    setNotifikasiRegistrasi({
      tipe: 'warning',
      pesan: 'NIM wajib diisi.',
    })
    return
  }

  if (!data.email?.trim()) {
    setNotifikasiRegistrasi({
      tipe: 'warning',
      pesan: 'Email wajib diisi.',
    })
    return
  }

  if (!data.password) {
    setNotifikasiRegistrasi({
      tipe: 'warning',
      pesan: 'Password wajib diisi.',
    })
    return
  }

  if (data.password.length < 8) {
    setNotifikasiRegistrasi({
      tipe: 'warning',
      pesan: 'Password harus terdiri dari minimal 8 karakter.',
    })
    return
  }

  if (!data.konfirmasiPassword) {
    setNotifikasiRegistrasi({
      tipe: 'warning',
      pesan: 'Konfirmasi password wajib diisi.',
    })
    return
  }
  
  // PERIKSA KONFIRMASI PASSWORD
  if (data.password !== data.konfirmasiPassword) {
    setNotifikasiRegistrasi({
      tipe: 'error',
      pesan: 'Konfirmasi password tidak sesuai!',
    })
    return
  }

  // VALIDASI JENIS AKUN
  if (!['mahasiswa', 'penyelenggara'].includes(data.role)) {
    setNotifikasiRegistrasi({
      tipe: 'error',
      pesan: 'Jenis akun tidak valid.',
    })
    return
  }

  try {
    const response = await fetch('/api/routes/register.php', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        nama: data.nama,
        nim: data.role === 'mahasiswa' ? data.nim : null,
        email: data.email,
        password: data.password,
        role: data.role,
      }),
    })

    const result = await response.json()

    if (!response.ok || !result.success) {
      setNotifikasiRegistrasi({
        tipe: 'error',
        pesan: result.message || 'Registrasi gagal.',
      })
      return
    }

setHalamanRegistrasi(false)
setHalamanLogin(true)

setNotifikasiLogin({
  tipe: 'success',
  pesan: 'Registrasi berhasil! Silakan login menggunakan akun kamu.',
})

  } catch (error) {
    console.error('Gagal registrasi:', error)

    setNotifikasiRegistrasi({
      tipe: 'error',
      pesan: 'Tidak dapat terhubung ke server. Periksa koneksi backend.',
    })
  }
}

// PROSES LOGIN
async function handleLogin(data) {
  try {
    const response = await fetch('/api/routes/login.php', {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: data.email,
        password: data.password,
      }),
    })

    const result = await response.json()

    if (!response.ok || !result.success) {
      setNotifikasiLogin({
        pesan: result.message || 'Email atau password salah.',
        tipe: 'error',
      })
      return
    }

    setNotifikasiLogin(null)

    const akun = result.data

    setUserLogin(akun)
    setHalamanLogin(false)

    if (akun.role === 'penyelenggara') {
      setHalamanPenyelenggara(true)
    } else {
      setHalamanPenyelenggara(false)
    }

  } catch (error) {
    console.error('Gagal login:', error)

    setNotifikasiLogin({
      pesan: 'Tidak dapat terhubung ke server.',
      tipe: 'error',
    })
  }
}

// MEMBUKA MODAL KONFIRMASI LOGOUT
function handleLogout() {
  setTampilKonfirmasiLogout(true)
}

// PROSES LOGOUT SETELAH DIKONFIRMASI
async function handleKonfirmasiLogout() {
  setLoadingLogout(true)

  try {
    const response = await fetch('/api/routes/logout.php', {
      method: 'POST',
      credentials: 'include',
    })

    const result = await response.json()

    if (!response.ok || !result.success) {
      setNotifikasiLogout({
        pesan: result.message || 'Logout gagal.',
        tipe: 'error',
      })
      return
    }

    setTampilKonfirmasiLogout(false)

    setUserLogin(null)
    setHalamanPenyelenggara(false)
    setHalamanLogin(false)
    setHalamanRegistrasi(false)
    setHalamanRiwayat(false)
    setHalamanPendaftaran(false)
    setHalamanTiket(false)
    setSelectedEvent(null)

  } catch (error) {
    console.error('Gagal logout:', error)

    setNotifikasiLogout({
      pesan: 'Tidak dapat terhubung ke server.',
      tipe: 'error',
    })

  } finally {
    setLoadingLogout(false)
  }
}

// PROSES PENDAFTARAN EVENT
async function handleDaftar(e) {
  e.preventDefault()

  if (!userLogin) {
    setNotifikasiMahasiswa({
      pesan: 'Silakan login terlebih dahulu untuk mendaftar event.',
      tipe: 'error',
    })
    setHalamanLogin(true)
    return
  }

  try {
    const response = await fetch('/api/routes/register_event.php', {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        event_id: selectedEvent.id,
      }),
    })

    const result = await response.json()

    if (!response.ok || !result.success) {
      setNotifikasiMahasiswa({
        pesan: result.message || 'Pendaftaran event gagal.',
        tipe: 'error',
      })
      return
    }

    const formData = new FormData(e.target)
    const data = Object.fromEntries(formData.entries())

    const pendaftar = {
      ...data,
      nim: userLogin?.nim || '',
      title: selectedEvent.title,
      category: selectedEvent.category,
      date: selectedEvent.date,
      location: selectedEvent.location,
      kodeTiket: result.data.kode_tiket,
      status: 'TERDAFTAR',
    }

setDataPendaftar(pendaftar)

setRefreshRiwayat((sebelumnya) => sebelumnya + 1)

setNotifikasiMahasiswa({
  pesan: 'Pendaftaran event berhasil! Anda akan diarahkan ke tiket.',
  tipe: 'success',
})

setNotifikasiMahasiswa({
  pesan: 'Pendaftaran Berhasil! Tiket event kamu sudah diterbitkan dan tersimpan. Silakan lihat tiket atau kembali ke beranda.',
  tipe: 'success',
})

  } catch (error) {
    console.error('Gagal mendaftar event:', error)

    setNotifikasiMahasiswa({
      pesan: 'Tidak dapat terhubung ke server.',
      tipe: 'error',
    })
  }
}

// PROSES PEMBATALAN PENDAFTARAN
async function handleBatalkan(kodeTiket) {
  try {
    const response = await fetch('/api/routes/cancel_registration.php', {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        kode_tiket: kodeTiket,
      }),
    })

    const result = await response.json()

    if (!response.ok || !result.success) {
      setNotifikasiPembatalan({
        pesan: result.message || 'Pembatalan gagal.',
        tipe: 'error',
      })
      return
    }

    setRefreshRiwayat((sebelumnya) => sebelumnya + 1)

    setNotifikasiPembatalan({
      pesan: 'Pendaftaran berhasil dibatalkan!',
      tipe: 'success',
    })

  } catch (error) {
    console.error('Gagal membatalkan pendaftaran:', error)

    setNotifikasiPembatalan({
      pesan: 'Tidak dapat terhubung ke server.',
      tipe: 'error',
    })
  }
}

  // KEMBALI KE BERANDA
  function handleKembaliBeranda() {
    setHalamanLogin(false)
    setHalamanRegistrasi(false)
    setHalamanPendaftaran(false)
    setHalamanTiket(false)
    setHalamanRiwayat(false)
    setHalamanPenyelenggara(false)
    setSelectedEvent(null)
  }

  // HALAMAN REGISTRASI
if (halamanRegistrasi) {
  return (
    <Registrasi
      onKembali={() => {
        setHalamanRegistrasi(false)
        setHalamanLogin(true)
      }}
      onRegistrasi={handleRegistrasi}
      notifikasi={notifikasiRegistrasi}
    />
  )
}

  // HALAMAN LOGIN
  if (halamanLogin) {
    return (
      <Login
        onKembali={handleKembaliBeranda}
        onLogin={handleLogin}
        onDaftar={() => {
          setHalamanLogin(false)
          setHalamanRegistrasi(true)
        }}
        notifikasi={notifikasiLogin}
      />
    )
  }

// DASHBOARD ADMIN
if (userLogin?.role === 'admin') {
  return (
    <>
      <DashboardAdmin onLogout={handleLogout} />

      {tampilKonfirmasiLogout && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl">

            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-2xl">
                🚪
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  Konfirmasi Keluar
                </h2>
                <p className="text-sm text-slate-500">
                  SI-EVENT Admin
                </p>
              </div>
            </div>

            <p className="mb-7 text-sm text-slate-600">
              Apakah kamu yakin ingin keluar dari akun?
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setTampilKonfirmasiLogout(false)}
                disabled={loadingLogout}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Batal
              </button>

              <button
                onClick={handleKonfirmasiLogout}
                disabled={loadingLogout}
                className="rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {loadingLogout ? 'Memproses...' : 'Ya, Keluar'}
              </button>
            </div>

          </div>
        </div>
      )}
    </>
  )
}
  // DASHBOARD PENYELENGGARA
if (halamanPenyelenggara) {
  return (
    <>
      <DashboardPenyelenggara
        onKembali={handleKembaliBeranda}
        onLogout={handleLogout}
      />

      {tampilKonfirmasiLogout && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl">

            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-2xl">
                🚪
              </div>

              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  Konfirmasi Keluar
                </h2>
                <p className="text-sm text-slate-500">
                  SI-EVENT Penyelenggara
                </p>
              </div>
            </div>

            <p className="mb-7 text-sm text-slate-600">
              Apakah kamu yakin ingin keluar dari akun?
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setTampilKonfirmasiLogout(false)}
                disabled={loadingLogout}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Batal
              </button>

              <button
                onClick={handleKonfirmasiLogout}
                disabled={loadingLogout}
                className="rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {loadingLogout ? 'Memproses...' : 'Ya, Keluar'}
              </button>
            </div>

          </div>
        </div>
      )}
    </>
  )
}

// HALAMAN RIWAYAT
if (halamanRiwayat) {
  return (
    <>
<Riwayat
  riwayat={dataRiwayat}
  onKembali={handleKembaliBeranda}
  onBatalkan={handleBatalkan}
  onLihatTiket={(item) => {
    setDataPendaftar(item)
    setHalamanRiwayat(false)
    setHalamanTiket(true)
  }}
/>

      {/* NOTIFIKASI PEMBATALAN */}
      {notifikasiPembatalan && (
        <div className="fixed right-6 top-6 z-[120] w-full max-w-sm">
          <div className={`flex items-start gap-4 rounded-2xl border bg-white p-5 shadow-2xl ${
            notifikasiPembatalan.tipe === 'success'
              ? 'border-green-100'
              : 'border-red-100'
          }`}>
            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl ${
              notifikasiPembatalan.tipe === 'success'
                ? 'bg-green-100 text-green-600'
                : 'bg-red-100 text-red-600'
            }`}>
              {notifikasiPembatalan.tipe === 'success' ? '✓' : '✕'}
            </div>

            <div className="min-w-0 flex-1">
              <h4 className={`font-extrabold ${
                notifikasiPembatalan.tipe === 'success'
                  ? 'text-green-700'
                  : 'text-red-700'
              }`}>
                {notifikasiPembatalan.tipe === 'success'
                  ? 'Berhasil!'
                  : 'Pembatalan Gagal'}
              </h4>

              <p className="mt-1 text-sm leading-relaxed text-slate-600">
                {notifikasiPembatalan.pesan}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setNotifikasiPembatalan(null)}
              className="text-slate-400 transition hover:text-slate-700"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </>
  )
}

  // HALAMAN TIKET
  if (halamanTiket) {
    return (
      <Tiket
        data={dataPendaftar}
        event={selectedEvent}
        onKembali={handleKembaliBeranda}
      />
    )
  }

// HALAMAN PENDAFTARAN
if (halamanPendaftaran) {
  return (
    <Pendaftaran
      event={selectedEvent}
      user={userLogin}
      onKembali={() => setHalamanPendaftaran(false)}
      onDaftar={handleDaftar}
      onLihatTiket={() => {
        setHalamanPendaftaran(false)
        setHalamanTiket(true)
        setNotifikasiMahasiswa(null)
      }}
      notifikasi={notifikasiMahasiswa}
    />
  )
}

  return (
    <div className="min-h-screen bg-[#F7F7F2] text-slate-800">

{/* NAVBAR */}

<header className="relative z-50 bg-[#163B70] text-white">   <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 md:px-6 md:py-5">

{/* LOGO */}
<div>
  <h1 className="text-2xl font-black tracking-wider">
    SI-EVENT<span className="text-yellow-400">.</span>
  </h1>

  <p className="text-[10px] text-blue-200 sm:text-xs">
    PLATFORM EVENT MAHASISWA UNSRI
  </p>
</div>

{/* MENU DESKTOP */}
<div className="hidden items-center gap-8 font-medium md:flex">

  <a
    href="#beranda"
    onClick={() => setMenuAktif('beranda')}
    className={`relative transition-colors duration-300 hover:text-yellow-400 ${
      menuAktif === 'beranda'
        ? 'text-yellow-400 after:absolute after:-bottom-2 after:left-0 after:h-0.5 after:w-full after:rounded-full after:bg-yellow-400'
        : ''
    }`}
  >
    Beranda
  </a>

  <a
    href="#event"
    onClick={() => setMenuAktif('event')}
    className={`relative transition-colors duration-300 hover:text-yellow-400 ${
      menuAktif === 'event'
        ? 'text-yellow-400 after:absolute after:-bottom-2 after:left-0 after:h-0.5 after:w-full after:rounded-full after:bg-yellow-400'
        : ''
    }`}
  >
    Jelajahi Event
  </a>

  <a
    href="#kategori"
    onClick={() => setMenuAktif('kategori')}
    className={`relative transition-colors duration-300 hover:text-yellow-400 ${
      menuAktif === 'kategori'
        ? 'text-yellow-400 after:absolute after:-bottom-2 after:left-0 after:h-0.5 after:w-full after:rounded-full after:bg-yellow-400'
        : ''
    }`}
  >
    Kategori
  </a>

  <a
    href="#tentang"
    onClick={() => setMenuAktif('tentang')}
    className={`relative transition-colors duration-300 hover:text-yellow-400 ${
      menuAktif === 'tentang'
        ? 'text-yellow-400 after:absolute after:-bottom-2 after:left-0 after:h-0.5 after:w-full after:rounded-full after:bg-yellow-400'
        : ''
    }`}
  >
    Tentang Kami
  </a>

  {userLogin?.role === 'mahasiswa' && (
    <button
      onClick={() => setHalamanRiwayat(true)}
      className="transition-colors duration-300 hover:text-yellow-400"
    >
      Riwayat Saya
    </button>
  )}
</div>

{/* AKSES AKUN DESKTOP */}
<div className="hidden items-center gap-3 md:flex">
  {userLogin ? (
    <>
      <span className="text-sm font-semibold">
        Halo, {userLogin.nama}
      </span>

      {userLogin.role === 'penyelenggara' && (
        <button
          onClick={() => setHalamanPenyelenggara(true)}
          className="rounded-full bg-yellow-400 px-4 py-2 font-bold text-[#163B70]"
        >
          Dashboard
        </button>
      )}

      <button
        onClick={handleLogout}
        className="rounded-full border border-white px-4 py-2 font-bold transition hover:bg-white hover:text-[#163B70]"
      >
        Keluar
      </button>
    </>
  ) : (
    <button
      onClick={() => setHalamanLogin(true)}
      className="rounded-full bg-yellow-400 px-6 py-2 font-bold text-[#163B70] transition hover:bg-yellow-300"
    >
      Masuk
    </button>
  )}
</div>

{/* TOMBOL HAMBURGER MOBILE */}
<button
  type="button"
  onClick={() => setMenuMobileTerbuka(!menuMobileTerbuka)}
  className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/30 text-2xl transition hover:bg-white/10 md:hidden"
  aria-label="Buka menu navigasi"
  aria-expanded={menuMobileTerbuka}
>
  {menuMobileTerbuka ? '✕' : '☰'}
</button>

  </nav>

{/* DROPDOWN MENU MOBILE */}
{menuMobileTerbuka && (
<div className="border-t border-white/15 bg-[#102D55] px-5 py-5 shadow-xl md:hidden">

  <div className="flex flex-col gap-1 font-medium">

    <a
      href="#beranda"
      onClick={() => {
        setMenuAktif('beranda')
        setMenuMobileTerbuka(false)
      }}
      className="rounded-lg px-4 py-3 transition hover:bg-white/10 hover:text-yellow-400"
    >
      Beranda
    </a>

    <a
      href="#event"
      onClick={() => {
        setMenuAktif('event')
        setMenuMobileTerbuka(false)
      }}
      className="rounded-lg px-4 py-3 transition hover:bg-white/10 hover:text-yellow-400"
    >
      Jelajahi Event
    </a>

    <a
      href="#kategori"
      onClick={() => {
        setMenuAktif('kategori')
        setMenuMobileTerbuka(false)
      }}
      className="rounded-lg px-4 py-3 transition hover:bg-white/10 hover:text-yellow-400"
    >
      Kategori
    </a>

    <a
      href="#tentang"
      onClick={() => {
        setMenuAktif('tentang')
        setMenuMobileTerbuka(false)
      }}
      className="rounded-lg px-4 py-3 transition hover:bg-white/10 hover:text-yellow-400"
    >
      Tentang Kami
    </a>

    {userLogin?.role === 'mahasiswa' && (
      <button
        onClick={() => {
          setHalamanRiwayat(true)
          setMenuMobileTerbuka(false)
        }}
        className="rounded-lg px-4 py-3 text-left transition hover:bg-white/10 hover:text-yellow-400"
      >
        Riwayat Saya
      </button>
    )}

  </div>

  {/* AKSES AKUN MOBILE */}
  <div className="mt-4 border-t border-white/15 pt-4">

    {userLogin ? (
      <div className="flex flex-col gap-3">

        <p className="px-4 text-sm text-blue-200">
          Halo, {userLogin.nama}
        </p>

        {userLogin.role === 'penyelenggara' && (
          <button
            onClick={() => {
              setHalamanPenyelenggara(true)
              setMenuMobileTerbuka(false)
            }}
            className="rounded-xl bg-yellow-400 px-4 py-3 font-bold text-[#163B70]"
          >
            Dashboard
          </button>
        )}

        <button
          onClick={() => {
            handleLogout()
            setMenuMobileTerbuka(false)
          }}
          className="rounded-xl border border-white px-4 py-3 font-bold transition hover:bg-white hover:text-[#163B70]"
        >
          Keluar
        </button>

      </div>
    ) : (
      <button
        onClick={() => {
          setHalamanLogin(true)
          setMenuMobileTerbuka(false)
        }}
        className="w-full rounded-xl bg-yellow-400 px-4 py-3 font-bold text-[#163B70] transition hover:bg-yellow-300"
      >
        Masuk
      </button>
    )}

  </div>
</div>

)}

</header>

      <main>

{/* HERO */}
<section
  id="beranda"
  className="relative overflow-hidden bg-[#102D55] px-6 pt-8 pb-20 text-white md:pt-16 md:pb-28"
>
  {/* ANIMASI BACKGROUND */}
  <style>{`
    @keyframes sievent-float {
      0%, 100% {
        transform: translateY(0);
      }
      50% {
        transform: translateY(-14px);
      }
    }

    @keyframes sievent-fade-up {
      from {
        opacity: 0;
        transform: translateY(30px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @keyframes sievent-glow {
      0%, 100% {
        opacity: 0.35;
        transform: scale(1);
      }
      50% {
        opacity: 0.7;
        transform: scale(1.15);
      }
    }

    .sievent-float {
      animation: sievent-float 5s ease-in-out infinite;
    }

    .sievent-float-delay {
      animation: sievent-float 5s ease-in-out 1.5s infinite;
    }

    .sievent-fade-up {
      animation: sievent-fade-up 0.9s ease-out both;
    }

    .sievent-glow {
      animation: sievent-glow 7s ease-in-out infinite;
    }

    @media (prefers-reduced-motion: reduce) {
      .sievent-float,
      .sievent-float-delay,
      .sievent-fade-up,
      .sievent-glow {
        animation: none;
      }
    }
  `}</style>

  {/* DEKORASI BACKGROUND */}
  <div className="sievent-glow absolute -right-32 -top-32 h-96 w-96 rounded-full bg-blue-400/20 blur-3xl"></div>

  <div className="sievent-glow absolute -bottom-32 left-0 h-96 w-96 rounded-full bg-yellow-400/10 blur-3xl"></div>

  <div className="relative mx-auto grid max-w-7xl items-center gap-8 sm:gap-12 lg:grid-cols-2 lg:gap-16">

    {/* KONTEN KIRI */}
    <div className="- sievent-fade-up">

      <div className="mb-4 sm:mb-7 inline-flex items-center gap-3 rounded-full border border-white/20 bg-white/10 px-5 py-3 backdrop-blur">
        <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-yellow-400"></span>

        <span className="text-xs font-bold tracking-[0.2em] text-blue-100">
          PLATFORM EVENT MAHASISWA
        </span>
      </div>

      <h2 className="text-4xl font-black leading-[1.15] sm:text-5xl md:text-7xl">
        DUNIA KAMPUS.
        <br />

        <span className="text-yellow-400">
          PENUH CERITA.
        </span>
      </h2>

      <p className="mt-4 sm:mt-7 max-w-xl text-base leading-8 text-blue-100 md:text-lg">
        Temukan berbagai kegiatan menarik, perluas relasi,
        dan kembangkan potensimu bersama mahasiswa
        Universitas Sriwijaya.
      </p>

      {/* INFORMASI */}
{/* INFORMASI */}
<div className="mt-6 flex flex-wrap gap-4 border-t border-white/20 pt-5 sm:mt-10 sm:gap-10 sm:pt-7">

  <h3 className="text-sm font-black tracking-widest text-yellow-400">
    ✦ DISCOVER
  </h3>

  <h3 className="text-sm font-black tracking-widest text-yellow-400">
    ✦ CONNECT
  </h3>

  <h3 className="text-sm font-black tracking-widest text-yellow-400">
    ✦ EXPERIENCE
  </h3>

</div>
    </div>

    {/* GAMBAR KANAN */}
    <div className="- sievent-fade-up relative mx-auto w-full max-w-xl px-3 py-6">

      <div className="sievent-glow absolute -right-5 top-0 h-40 w-40 rounded-full bg-yellow-400/30 blur-3xl"></div>

      <div className="sievent-glow absolute -bottom-5 -left-5 h-40 w-40 rounded-full bg-blue-400/40 blur-3xl"></div>

      {/* GAMBAR UTAMA */}
      <div className="group relative overflow-hidden rounded-[2rem] border-[6px] border-white/10 shadow-2xl transition duration-500 hover:rotate-0 sm:rotate-1 sm:border-[8px]">

        <img
          src="hero-sievent.jpeg"
          alt="Kegiatan mahasiswa di lingkungan kampus"
          className="h-[300px] w-full object-cover transition duration-700 group-hover:scale-110 sm:h-[350px] md:h-[470px]"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-[#102D55]/90 via-transparent to-transparent"></div>

        <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-7">

<p className="text-xs font-black tracking-[0.2em] text-yellow-400">
  MORE THAN JUST AN EVENT
</p>

<h3 className="mt-3 text-2xl font-black md:text-3xl">
  Create Your Own Story.
</h3>

<p className="mt-2 text-xs leading-5 text-blue-100 sm:mt-3 sm:text-sm sm:leading-6">
  Setiap kegiatan adalah kesempatan untuk belajar,
  terhubung, dan menciptakan pengalaman baru.
</p>

        </div>
      </div>

      {/* KARTU MENGAMBANG 1 */}
      <div className="sievent-float absolute top-4 sm:top-16 flex items-center gap-3 rounded-2xl bg-white p-4 text-[#163B70] shadow-xl md:-left-10">

        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-yellow-100 text-2xl">
          🎓
        </div>

        <div>
<p className="text-sm font-black">
  Campus Activities
</p>

<p className="text-xs text-slate-500">
  Berbagai kegiatan kampus
</p>
        </div>

      </div>

      {/* KARTU MENGAMBANG 2 */}
      <div className="sievent-float-delay absolute -bottom-12 right-0 sm:-bottom-1 flex items-center gap-3 rounded-2xl bg-white p-4 text-[#163B70] shadow-xl md:-right-8">

        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-green-100 text-xl">
          ✨
        </div>

        <div>
<p className="text-sm font-black">
  Be Part of It
</p>

<p className="text-xs text-slate-500">
  Join the campus community
</p>
        </div>

      </div>

    </div>

  </div>
</section>

        {/* KATEGORI */}
        <section
          id="kategori"
          className="bg-[#F5F7FB] px-4 pt-14 pb-6 sm:px-6 sm:py-20"
        >
          <div className="mx-auto max-w-7xl">

            {/* JUDUL */}
            <div className="text-center">
              <p className="text-sm font-black tracking-[0.25em] text-yellow-500">
                FIND YOUR INTEREST
              </p>

              <h2 className="mt-3 text-3xl font-black text-[#163B70] md:text-4xl">
                Jelajahi Kategori Event
              </h2>

              <p className="mx-auto mt-4 max-w-xl leading-7 text-slate-500">
                Temukan berbagai kegiatan menarik sesuai minat,
                bakat, dan hal yang ingin kamu pelajari.
              </p>
            </div>

            {/* KARTU KATEGORI */}
            <div className="mt-12 grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-5">
              {categories.map((category) => {
                const icons = {
                  Semua: '🌟',
                  Seminar: '🎤',
                  Lokakarya: '🛠️',
                  Kompetisi: '🏆',
                  Webinar: '💻',
                }

                return (
                  <button
                    key={category}
                    onClick={() => {
                      setSelectedCategory(category)
                      setHalamanEvent(1)
                      document.getElementById('event')?.scrollIntoView({
                        behavior: 'smooth',
                      })
                    }}
                  className={`group relative overflow-hidden rounded-2xl border p-3 text-center transition-all duration-300 hover:-translate-y-2 hover:shadow-xl sm:p-5 ${
  selectedCategory === category
    ? 'border-[#163B70] bg-[#163B70] text-white shadow-lg'
    : 'border-slate-200 bg-white text-[#163B70] hover:border-yellow-400'
}`}
                  >
                    <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-yellow-400/10 transition-all duration-300 group-hover:scale-150"></div>

                    <div className="relative">
                      <div className="mx-auto flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-2xl bg-yellow-100 text-3xl transition duration-300 group-hover:rotate-6 group-hover:scale-110">
                        {icons[category] || '🎯'}
                      </div>

                      <h3 className="mt-3 text-sm font-black sm:mt-5 sm:text-basek">
                        {category}
                      </h3>

                      <p
                        className={`mt-2 text-xs ${
                          selectedCategory === category
                            ? 'text-blue-100'
                            : 'text-slate-500'
                        }`}
                      >
                        {category === 'Semua'
                          ? 'Semua kegiatan'
                          : `Event ${category}`}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>

          </div>
        </section>


        {/* DAFTAR EVENT */}
        <section
          id="event"
          className="bg-[#F5F7FB] px-4 pt-14 pb-6 sm:px-6 sm:py-20"
        >
          <div className="mx-auto max-w-7xl">

            {/* HEADER */}
            <div className="flex flex-col justify-between gap-7 md:flex-row md:items-end">

              <div>
<p className="font-black tracking-[0.25em] text-yellow-500">
  FIND YOUR MOMENT
</p>

<h2 className="mt-3 text-3xl font-black text-[#163B70] md:text-4xl">
  Jelajahi Berbagai Event
</h2>

<p className="mt-3 max-w-xl text-sm leading-7 text-slate-500 sm:text-base sm:leading-8">
  Dari seminar hingga festival, temukan berbagai kegiatan
  menarik yang sesuai dengan minat dan passion-mu.
</p>
              </div>

              {/* PENCARIAN */}
              <div className="relative w-full md:max-w-sm">
                <span className="absolute left-5 top-1/2 -translate-y-1/2 text-xl">
                  🔎
                </span>

                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
  setSearch(e.target.value)
  setHalamanEvent(1)
}}
                  placeholder="Cari nama event..."
                  className="w-full rounded-2xl border border-slate-200 bg-white py-4 pl-14 pr-5 text-sm shadow-sm outline-none transition focus:border-[#163B70] focus:ring-4 focus:ring-blue-100"
                />
              </div>

            </div>

            {/* LOADING */}
            {loadingEvents && (
              <div className="mt-12 rounded-2xl bg-white p-12 text-center shadow-sm">
                <p className="font-semibold text-slate-500">
                  Sedang memuat daftar event...
                </p>
              </div>
            )}

            {/* KARTU EVENT */}
            <div className="mt-8 grid grid-cols-2 gap-3 sm:mt-12 sm:grid-cols-2 md:grid-cols-3 lg:gap-8">
              {!loadingEvents && eventDitampilkan.map((event) => (
<article
  key={event.id}
  className="group overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm transition duration-500 hover:-translate-y-2 hover:shadow-2xl"
>

                  {/* GAMBAR */}
                  <div className="relative overflow-hidden">
                    <img
                      src={event.image}
                      alt={event.title}
                      style={{ objectPosition: event.poster_position || 'center' }}
                      className="h-56 w-full object-cover transition duration-700 ease-in-out group-hover:scale-110 sm:h-64"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-[#102D55]/50 to-transparent opacity-70"></div>

                    <span className="absolute left-5 top-5 rounded-full bg-yellow-400 px-4 py-2 text-xs font-black text-[#163B70] shadow-lg">
                      {event.category}
                    </span>
                  </div>

                  {/* INFORMASI EVENT */}
                  <div className="p-3 sm:p-4">

                    <h3 className="line-clamp-2 text-sm font-bold leading-snug text-[#163B70] transition duration-300 group-hover:text-blue-700 sm:text-lg">
  {event.title}
</h3>

<p className="hidden h-10 sm:mt-1 sm:block sm:line-clamp-2 sm:text-xs sm:leading-5 text-slate-500">
  {event.description}
</p>

                    <div className="mt-2 space-y-1 sm:mt-3 sm:space-y-2">

                      <div className="hidden items-center gap-3 text-sm text-slate-500 sm:flex">
                        <span className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl bg-blue-50 text-lg">
                          📅
                        </span>
                        <span>{event.date}</span>
                      </div>

                      <div className="hidden items-center gap-3 text-sm text-slate-500 sm:flex">
                        <span className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl bg-blue-50 text-lg">
                          📍
                        </span>
                        <span className="line-clamp-1">{event.location}</span>
                      </div>

                    </div>

<div className="mt-3 border-t border-slate-100 pt-3 sm:mt-4 sm:pt-4">
  <button
    onClick={() => setSelectedEvent(event)}
    className="group/btn flex w-full items-center justify-center gap-2 rounded-xl bg-[#163B70] py-2 text-xs font-bold sm:py-2.5 sm:text-sm text-white shadow-sm transition duration-300 hover:-translate-y-1 hover:bg-blue-900 hover:shadow-lg"
  >
    Lihat Detail
  </button>
</div>

                  </div>
                </article>
              ))}
            </div>

{/* PAGINATION */}
{!loadingEvents && totalHalaman > 1 && (
  <div className="mt-12 flex flex-wrap items-center justify-center gap-3">

    <button
      onClick={() => setHalamanEvent(halamanEvent - 1)}
      disabled={halamanEvent === 1}
      className="rounded-xl border border-[#163B70]/20 bg-white px-5 py-3 text-sm font-bold text-[#163B70] shadow-sm transition hover:-translate-y-1 hover:bg-[#163B70] hover:text-white disabled:opacity-30"
    >
      Sebelumnya
    </button>

    {Array.from({ length: totalHalaman }, (_, i) => i + 1).map((nomor) => (
      <button
        key={nomor}
        onClick={() => {
  setHalamanEvent(nomor)

  window.scrollTo({
    top: document.getElementById('event').offsetTop - 80,
    behavior: 'instant',
  })
}}
        className={`h-11 w-11 rounded-xl text-sm font-black shadow-sm transition hover:-translate-y-1 ${
          halamanEvent === nomor
            ? 'bg-[#F7C948] text-[#163B70] shadow-md'
            : 'border border-slate-200 bg-white text-[#163B70] hover:bg-[#163B70] hover:text-white'
        }`}
      >
        {nomor}
      </button>
    ))}

    <button
onClick={() => {
  setHalamanEvent(halamanEvent + 1)

  window.scrollTo({
    top: document.getElementById('event').offsetTop - 80,
    behavior: 'instant',
  })
}}
      disabled={halamanEvent === totalHalaman}
      className="rounded-xl bg-[#163B70] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:-translate-y-1 hover:bg-[#102D55] disabled:opacity-30"
    >
      Selanjutnya
    </button>

  </div>
)}

            {/* EVENT TIDAK DITEMUKAN */}
            {!loadingEvents && filteredEvents.length === 0 && (
              <div className="mt-12 rounded-3xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-3xl">
  🔍
</div>

                <h3 className="mt-5 text-xl font-black text-[#163B70]">
                  Event Belum Ditemukan
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  Coba gunakan kata kunci pencarian yang berbeda.
                </p>
              </div>
            )}

          </div>
        </section>


 
        {/* TENTANG */}
        <section
          id="tentang"
          className="bg-white px-4 py-16 sm:px-6 sm:py-24"
        >
          <div className="mx-auto max-w-7xl">

            <div className="grid items-center gap-10 sm:gap-14 lg:grid-cols-2">

              {/* KONTEN KIRI */}
              <div>
                <p className="inline-block rounded-full bg-yellow-100 px-5 py-2 text-sm font-black tracking-widest text-[#163B70]">
                  TENTANG SI-EVENT
                </p>

                <h2 className="mt-5 text-2xl font-black leading-tight text-[#163B70] sm:mt-6 sm:text-4xl md:text-5xl">
                  SATU PLATFORM,
                  <br />
                  <span className="text-yellow-500">
                    BANYAK PENGALAMAN.
                  </span>
                </h2>

                <p className="mt-5 max-w-xl text-sm leading-7 text-slate-600 sm:mt-7 sm:text-base sm:leading-8">
SI-EVENT merupakan platform digital yang dirancang untuk memudahkan mahasiswa Universitas Sriwijaya dalam memperoleh informasi dan mengikuti berbagai kegiatan kampus melalui satu tempat.
</p>

                <p className="mt-4 max-w-xl leading-8 text-slate-600">
Dengan informasi yang terpusat, SI-EVENT membantu mahasiswa mendapatkan akses kegiatan secara lebih praktis serta mendukung partisipasi aktif dalam kehidupan kampus.
</p>

<a
  href="#event"
  className="mt-6 inline-flex items-center rounded-xl bg-[#163B70] px-6 py-3 text-sm font-bold text-white shadow-lg transition duration-300 hover:-translate-y-1 hover:bg-blue-900 sm:mt-8 sm:px-7 sm:py-4 sm:text-base"
>
  Lihat Kegiatan
</a>
              </div>

              {/* KONTEN KANAN */}
              <div className="relative">
                <div className="absolute -right-5 -top-5 h-32 w-32 rounded-full bg-yellow-300/40 blur-2xl"></div>

                <div className="relative rounded-3xl bg-[#102D55] p-5 shadow-2xl transition duration-500 hover:-translate-y-1 hover:shadow-blue-900/30 sm:p-8 md:p-10">

<p className="text-xs font-black tracking-[0.25em] text-yellow-400">
  KEUNGGULAN PLATFORM
</p>

<h3 className="mt-3 text-xl font-black leading-snug text-white sm:text-2xl md:text-3xl">
  Semua Kebutuhan Event dalam Satu Platform
</h3>

                  <div className="mt-7 space-y-5 sm:mt-9 sm:space-y-7">

                    <div className="group flex gap-3 rounded-2xl p-2 transition duration-300 hover:bg-white/5 sm:gap-5 sm:p-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-yellow-400 text-xl transition duration-300 group-hover:scale-110 group-hover:rotate-3 sm:h-14 sm:w-14 sm:text-2xl">
                        🔎
                      </div>
                      <div>
                        <h4 className="font-extrabold text-white">
                          Temukan Event
                        </h4>
                        <p className="mt-2 text-sm leading-6 text-blue-100">
                          Cari berbagai kegiatan kampus berdasarkan
                          kategori dan minat.
                        </p>
                      </div>
                    </div>

                    <div className="group flex gap-3 rounded-2xl p-2 transition duration-300 hover:bg-white/5 sm:gap-5 sm:p-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-yellow-400 text-xl transition duration-300 group-hover:scale-110 group-hover:rotate-3 sm:h-14 sm:w-14 sm:text-2xl">
                        📝
                      </div>
                      <div>
                        <h4 className="font-extrabold text-white">
                          Pendaftaran Mudah
                        </h4>
                        <p className="mt-2 text-sm leading-6 text-blue-100">
                          Daftarkan diri ke event pilihan melalui
                          satu platform.
                        </p>
                      </div>
                    </div>

                    <div className="group flex gap-3 rounded-2xl p-2 transition duration-300 hover:bg-white/5 sm:gap-5 sm:p-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-yellow-400 text-xl transition duration-300 group-hover:scale-110 group-hover:rotate-3 sm:h-14 sm:w-14 sm:text-2xl">
                        🎟️
                      </div>
                      <div>
                        <h4 className="font-extrabold text-white">
                          Tiket Digital
                        </h4>
                        <p className="mt-2 text-sm leading-6 text-blue-100">
                          Akses informasi tiket dan riwayat
                          pendaftaran event.
                        </p>
                      </div>
                    </div>

                  </div>
                </div>
              </div>

            </div>
          </div>
        </section>

      </main>

      {/* FOOTER */}
<footer className="bg-[#102D55] px-4 py-8 text-sm text-blue-100 sm:px-6"> 
  <div className="mx-auto max-w-7xl">

    <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:gap-5 sm:text-left">

{/* LOGO DAN TAGLINE */}
<div>
  <h3 className="text-xl font-black tracking-wider text-white sm:text-2xl">
    SI-EVENT<span className="text-yellow-400">.</span>
  </h3>

  <p className="mt-2 max-w-xs text-xs font-semibold leading-5 text-blue-200 sm:text-sm">
    Jelajahi Kegiatan. Temukan Peluang. Ciptakan Pengalaman.
  </p>

  <p className="mt-3 max-w-sm text-xs leading-6 text-blue-100/80 sm:text-sm">
    Ruang digital mahasiswa untuk menemukan berbagai event kampus,
    mengembangkan potensi, dan membangun koneksi.
  </p>
</div>

{/* COPYRIGHT */}
<p className="text-[11px] leading-5 text-blue-200 sm:text-xs">
  © 2026 SI-EVENT. Platform Event Mahasiswa Universitas Sriwijaya.
</p>

</div>

<div className="mt-7 border-t border-white/10 pt-5 text-center text-xs text-blue-200">
  Developed with SI-EVENT.
</div>

</div>
</footer>

{/* MODAL DETAIL EVENT */}
{selectedEvent && !halamanPendaftaran && (

  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-5 backdrop-blur-sm">

    <div className="max-h-[90vh] w-full max-w-lg animate-[sievent-fade-up_0.4s_ease-out] overflow-y-auto rounded-3xl border border-slate-100 bg-white p-7 shadow-2xl">

      <h2 className="text-2xl font-black leading-snug text-[#163B70] md:text-3xl">
        {selectedEvent.title}
      </h2>

{/* POSTER DETAIL EVENT */}
<div className="mt-5 flex justify-center overflow-hidden rounded-2xl border border-slate-100 bg-slate-50 p-3">
  <img
    src={selectedEvent.image}
    alt={`Poster ${selectedEvent.title}`}
    className="h-[420px] w-auto max-w-full rounded-xl object-contain"
  />
</div>

{/* INFORMASI EVENT */}
<div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">

  {/* TANGGAL */}
  <div className="rounded-xl border border-slate-100 bg-blue-50 p-4">
    <p className="text-xs font-semibold text-slate-400">
      📅 TANGGAL EVENT
    </p>
    <p className="mt-2 font-bold text-[#163B70]">
      {selectedEvent.date}
    </p>
  </div>

  {/* LOKASI */}
  <div className="rounded-xl border border-slate-100 bg-blue-50 p-4">
    <p className="text-xs font-semibold text-slate-400">
      📍 LOKASI EVENT
    </p>
    <p className="mt-2 font-bold text-[#163B70]">
      {selectedEvent.location}
    </p>
  </div>

  {/* KATEGORI */}
  <div className="rounded-xl border border-slate-100 bg-blue-50 p-4">
    <p className="text-xs font-semibold text-slate-400">
      🏷️ KATEGORI
    </p>
    <p className="mt-2 font-bold text-[#163B70]">
      {selectedEvent.category}
    </p>
  </div>

  {/* KUOTA */}
  <div className="rounded-xl border border-slate-100 bg-blue-50 p-4">
    <p className="text-xs font-semibold text-slate-400">
      👥 KUOTA PESERTA
    </p>
    <p className="mt-2 font-bold text-[#163B70]">
      {selectedEvent.kuota} Peserta
    </p>
  </div>

  {/* JUMLAH TERDAFTAR */}
  <div className="rounded-xl border border-slate-100 bg-blue-50 p-4">
    <p className="text-xs font-semibold text-slate-400">
      ✅ SUDAH TERDAFTAR
    </p>
    <p className="mt-2 font-bold text-[#163B70]">
      {selectedEvent.jumlah_terdaftar} Peserta
    </p>
  </div>

  {/* SISA KUOTA */}
  <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-4">
    <p className="text-xs font-semibold text-slate-500">
      🎟️ SISA KUOTA
    </p>
    <p className="mt-2 font-bold text-[#163B70]">
      {selectedEvent.sisa_kuota} Peserta
    </p>
  </div>

</div>

{/* DESKRIPSI EVENT */}
<div className="mt-6">
  <h3 className="text-lg font-extrabold text-[#163B70]">
    Tentang Event
  </h3>

  <p className="mt-2 whitespace-pre-line text-sm leading-7 text-slate-600">
    {selectedEvent.description}
  </p>
</div>

<button
  onClick={() => {
    if (!userLogin) {
      setTampilModalLogin(true)
      return
    }

    if (userLogin.role !== 'mahasiswa') {
      window.alert('Pendaftaran event hanya tersedia untuk akun mahasiswa.')
      return
    }

    setHalamanPendaftaran(true)
  }}
  className="mt-7 w-full rounded-xl bg-yellow-400 py-4 font-extrabold text-[#163B70] shadow-md transition duration-300 hover:-translate-y-1 hover:bg-yellow-300 hover:shadow-lg"
>
  Daftar Event Sekarang
</button>

      <button
        onClick={() => setSelectedEvent(null)}
        className="mt-3 w-full rounded-xl border border-slate-200 py-3.5 font-bold text-slate-600 transition duration-300 hover:border-slate-300 hover:bg-slate-100 hover:text-[#163B70]"
      >
        Tutup
      </button>

    </div>
  </div>
)}

{/* ========================================== */}
{/* MODAL KONFIRMASI LOGOUT */}
{/* ========================================== */}

{tampilKonfirmasiLogout && (
  <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">

    <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">

      {/* HEADER */}
      <div className="bg-gradient-to-r from-[#102C52] to-[#163B70] px-7 py-6 text-white">

        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-extrabold">
              Konfirmasi Keluar
            </h3>

            <p className="mt-1 text-sm text-blue-100">
              Akhiri sesi akun SI-EVENT 
            </p>
          </div>

          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 text-2xl">
            🚪
          </div>
        </div>

      </div>

      {/* ISI MODAL */}
      <div className="space-y-5 p-7">

        <div className="rounded-2xl border border-amber-100 bg-amber-50 p-5">
          <div className="mb-3 flex items-center gap-3">
            <span className="text-2xl">⚠️</span>

            <p className="font-bold text-amber-800">
              Apakah kamu yakin ingin keluar?
            </p>
          </div>

          <p className="text-sm leading-relaxed text-amber-700">
            Kamu akan keluar dari akun SI-EVENT dan kembali ke halaman beranda.
          </p>
        </div>

        {/* TOMBOL */}
        <div className="flex gap-3 pt-2">

          <button
            type="button"
            onClick={() => setTampilKonfirmasiLogout(false)}
            disabled={loadingLogout}
            className="flex-1 rounded-xl border border-slate-200 px-4 py-3 font-bold text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
          >
            Batal
          </button>

          <button
            type="button"
            onClick={handleKonfirmasiLogout}
            disabled={loadingLogout}
            className="flex-1 rounded-xl bg-red-600 px-4 py-3 font-bold text-white shadow-lg shadow-red-200 transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loadingLogout ? 'Memproses...' : 'Ya, Keluar'}
          </button>

        </div>

      </div>
    </div>
  </div>
)}

{/* ========================================== */}
{/* MODAL LOGIN SEBELUM PENDAFTARAN */}
{/* ========================================== */}

{tampilModalLogin && (
  <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">

    <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">

      {/* HEADER */}
      <div className="bg-gradient-to-r from-[#102C52] to-[#163B70] px-7 py-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-extrabold">
              Login Diperlukan
            </h3>
            <p className="mt-1 text-sm text-blue-100">
              Satu langkah menuju pengalaman baru
            </p>
          </div>

          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 text-2xl">
            🎟️
          </div>
        </div>
      </div>

      {/* ISI MODAL */}
      <div className="space-y-5 p-7">
        <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5">
          <p className="font-bold text-[#163B70]">
            Ingin mendaftar event ini?
          </p>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Silakan masuk ke akun mahasiswa atau buat akun terlebih dahulu agar kamu bisa mendaftar event dan mendapatkan tiket digital SI-EVENT..
          </p>
        </div>

        {/* TOMBOL */}
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => {
              setTampilModalLogin(false)
              setHalamanLogin(true)
            }}
            className="w-full rounded-xl bg-[#163B70] px-4 py-3 font-bold text-white shadow-lg transition hover:bg-[#102C52]"
          >
            Masuk
          </button>

          <button
            type="button"
            onClick={() => {
              setTampilModalLogin(false)
              setHalamanRegistrasi(true)
            }}
            className="w-full rounded-xl bg-yellow-400 px-4 py-3 font-bold text-[#163B70] transition hover:bg-yellow-300"
          >
            Daftar Akun
          </button>

          <button
            type="button"
            onClick={() => setTampilModalLogin(false)}
            className="w-full rounded-xl border border-slate-200 px-4 py-3 font-bold text-slate-600 transition hover:bg-slate-100"
          >
            Nanti Saja
          </button>
        </div>
      </div>
    </div>
  </div>
)}

{/* ========================================== */}
{/* NOTIFIKASI LOGOUT */}
{/* ========================================== */}

{notifikasiLogout && (
  <div className="fixed right-6 top-6 z-[110] w-full max-w-sm">

    <div className="flex items-start gap-4 rounded-2xl border border-red-100 bg-white p-5 shadow-2xl">

      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-100 text-xl text-red-600">
        ✕
      </div>

      <div className="min-w-0 flex-1">
        <h4 className="font-extrabold text-red-700">
          Logout Gagal
        </h4>

        <p className="mt-1 text-sm leading-relaxed text-slate-600">
          {notifikasiLogout.pesan}
        </p>
      </div>

      <button
        type="button"
        onClick={() => setNotifikasiLogout(null)}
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

export default App