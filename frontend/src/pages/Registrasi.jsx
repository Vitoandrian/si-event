import { useState, useEffect, useRef } from 'react'

function Registrasi({ onKembali, onRegistrasi, notifikasi }) {
  const notifikasiRef = useRef(null)

useEffect(() => {
  if (notifikasi && notifikasiRef.current) {
    notifikasiRef.current.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    })
  }
}, [notifikasi])
  const [role, setRole] = useState('mahasiswa')

  const [loadingRegistrasi, setLoadingRegistrasi] = useState(false)

 async function handleSubmit(e) {
  e.preventDefault()

  if (loadingRegistrasi) return

  const formData = new FormData(e.target)
  const data = Object.fromEntries(formData.entries())

  setLoadingRegistrasi(true)

  try {
    await onRegistrasi(data)
  } finally {
    setLoadingRegistrasi(false)
  }
}

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7F7F2] px-5 py-12">

      <div className="grid w-full max-w-5xl animate-[fadeIn_0.7s_ease-out] rounded-3xl bg-white shadow-2xl md:grid-cols-2">

        {/* BAGIAN KIRI */}
        <div className="relative isolate flex animate-[slideRight_0.8s_ease-out] flex-col justify-between overflow-hidden bg-gradient-to-br from-[#102C52] via-[#163B70] to-[#1E4C85] p-10 text-white md:sticky md:top-0 md:h-screen md:rounded-l-3xl md:p-14">

          {/* ORNAMEN BACKGROUND */}
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border border-white/10"></div>

          <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full border border-yellow-400/20"></div>

          <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-blue-400/10 blur-3xl"></div>

          <div className="pointer-events-none absolute right-10 top-1/2 h-3 w-3 rounded-full bg-yellow-400 shadow-[0_0_25px_8px_rgba(247,201,72,0.25)]"></div>

          {/* LOGO */}
          <div className="relative z-10">
            <h1 className="text-3xl font-black tracking-wider">
              SI-EVENT<span className="text-yellow-400">.</span>
            </h1>

            <p className="mt-2 text-sm text-blue-200">
              PLATFORM EVENT MAHASISWA UNSRI
            </p>
          </div>

          {/* SLOGAN */}
          <div className="relative z-10 my-14">
            <p className="font-bold tracking-[0.3em] text-yellow-400">
              MULAI PERJALANANMU
            </p>

            <h2 className="mt-5 text-4xl font-black leading-tight md:text-5xl">
              BERGABUNG.
              <br />
              BERKEMBANG.
              <br />
              BERPRESTASI.
            </h2>

            <p className="mt-6 leading-8 text-blue-100">
              Buat akun SI-EVENT dan jadilah bagian dari
              komunitas mahasiswa yang aktif, kreatif,
              dan penuh pengalaman.
            </p>
          </div>

          {/* COPYRIGHT */}
          <p className="relative z-10 text-sm text-blue-200">
            © 2026 SI-EVENT — Universitas Sriwijaya
          </p>

        </div>

        {/* BAGIAN KANAN */}
        <div className="animate-[slideUp_0.8s_ease-out] p-8 md:p-12">

          {/* KEMBALI */}
          <button
            type="button"
            onClick={onKembali}
            className="mb-8 font-semibold text-[#163B70] transition-all duration-300 hover:-translate-x-1 hover:text-yellow-600"
          >
            Kembali ke Login
          </button>

          {/* JUDUL */}
          <p className="font-bold tracking-widest text-yellow-600">
            BUAT AKUN BARU
          </p>

          <h2 className="mt-3 text-3xl font-black text-[#163B70]">
            Daftar SI-EVENT
          </h2>

          <p className="mt-3 text-sm text-slate-500">
            Lengkapi informasi berikut untuk membuat akun.
          </p>

{/* NOTIFIKASI REGISTRASI */}
{notifikasi && (
  <div
    ref={notifikasiRef}
    className={`mt-5 flex items-start gap-3 rounded-2xl border p-4 shadow-sm transition-all duration-300 ${
      notifikasi.tipe === 'success'
        ? 'border-green-200 bg-green-50'
        : notifikasi.tipe === 'warning'
          ? 'border-yellow-200 bg-yellow-50'
          : 'border-red-200 bg-red-50'
    }`}
  >
    {/* IKON NOTIFIKASI */}
    <div
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xl font-bold ${
        notifikasi.tipe === 'success'
          ? 'bg-green-100 text-green-600'
          : notifikasi.tipe === 'warning'
            ? 'bg-yellow-100 text-yellow-600'
            : 'bg-red-100 text-red-600'
      }`}
    >
      {notifikasi.tipe === 'success'
        ? '✓'
        : notifikasi.tipe === 'warning'
          ? '⚠'
          : '✕'}
    </div>

    {/* PESAN NOTIFIKASI */}
    <div className="min-w-0 flex-1 pt-0.5">
      <p
        className={`text-sm font-extrabold ${
          notifikasi.tipe === 'success'
            ? 'text-green-700'
            : notifikasi.tipe === 'warning'
              ? 'text-yellow-700'
              : 'text-red-700'
        }`}
      >
        {notifikasi.tipe === 'success'
          ? 'Registrasi Berhasil'
          : notifikasi.tipe === 'warning'
            ? 'Perhatian!'
            : 'Registrasi Gagal'}
      </p>

      <p className="mt-1 text-sm leading-relaxed text-slate-600">
        {notifikasi.pesan}
      </p>
    </div>
  </div>
)}
          {/* FORM */}
          <form
  onSubmit={handleSubmit}
  noValidate
  className="mt-7 space-y-4"
>

{/* JENIS AKUN */}
<div>
  <label className="mb-2 block text-sm font-bold text-slate-700">
    Daftar Sebagai
  </label>

  <div className="grid grid-cols-2 gap-3">

    <button
      type="button"
      onClick={() => setRole('mahasiswa')}
      className={`rounded-xl border px-4 py-3 font-semibold transition ${
        role === 'mahasiswa'
          ? 'border-[#163B70] bg-blue-50 text-[#163B70]'
          : 'border-slate-200 text-slate-500 hover:border-[#163B70]'
      }`}
    >
      Mahasiswa
    </button>

    <button
      type="button"
      onClick={() => setRole('penyelenggara')}
      className={`rounded-xl border px-4 py-3 font-semibold transition ${
        role === 'penyelenggara'
          ? 'border-[#163B70] bg-blue-50 text-[#163B70]'
          : 'border-slate-200 text-slate-500 hover:border-[#163B70]'
      }`}
    >
      Penyelenggara
    </button>

  </div>

  <input type="hidden" name="role" value={role} />
  {/* KETERANGAN JENIS AKUN */}
<p className="mt-3 text-xs leading-5 text-slate-500">
  {role === 'mahasiswa'
    ? '🎓 Akun mahasiswa digunakan untuk mendaftar dan mengikuti berbagai event di lingkungan kampus.'
    : '🏢 Akun penyelenggara digunakan untuk membuat, mengelola, dan menyelenggarakan event. Event yang dibuat akan melalui verifikasi Admin sebelum ditampilkan.'}
</p>
</div>

{/* NAMA */}
<div>
  <label className="mb-2 block text-sm font-bold text-slate-700">
    {role === 'mahasiswa' ? 'Nama Lengkap' : 'Nama Organisasi'}
  </label>

<input
  type="text"
  name="nama"
  placeholder={
    role === 'mahasiswa'
      ? 'Masukkan nama lengkap'
      : 'Nama organisasi atau UKM'
  }
  required
  onInvalid={(e) =>
    e.target.setCustomValidity(
      role === 'mahasiswa'
        ? 'Nama lengkap wajib diisi.'
        : 'Nama organisasi wajib diisi.'
    )
  }
  onInput={(e) => e.target.setCustomValidity('')}
  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#163B70]"
/>
</div>


{/* NIM */}
{role === 'mahasiswa' && (
  <div>
    <label className="mb-2 block text-sm font-bold text-slate-700">
      NIM
    </label>

    <div className="relative">
      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg text-slate-400">
        🪪
      </span>

<input
  type="text"
  name="nim"
  placeholder="Masukkan NIM"
  required
  onInvalid={(e) =>
    e.target.setCustomValidity(
      'NIM wajib diisi.'
    )
  }
  onInput={(e) => e.target.setCustomValidity('')}
  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-12 pr-4 outline-none transition-all duration-300 hover:border-blue-300 focus:border-[#163B70] focus:bg-white focus:ring-4 focus:ring-blue-100/80"
/>
    </div>
  </div>
)}


            {/* EMAIL */}
            <div>
              <label className="mb-2 block text-sm font-bold text-slate-700">
                Email
              </label>

              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg text-slate-400">
                  ✉
                </span>

<input
  type="email"
  name="email"
  placeholder="nama@email.com"
  required
  onInvalid={(e) =>
    e.target.setCustomValidity(
      'Masukkan alamat email dengan format yang benar.'
    )
  }
  onInput={(e) => e.target.setCustomValidity('')}
  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-12 pr-4 outline-none transition-all duration-300 hover:border-blue-300 focus:border-[#163B70] focus:bg-white focus:ring-4 focus:ring-blue-100/80"
/>
              </div>
            </div>

            {/* PASSWORD */}
            <div>
              <label className="mb-2 block text-sm font-bold text-slate-700">
                Password
              </label>

              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg text-slate-400">
                  🔒
                </span>

<input
  type="password"
  name="password"
  placeholder="Minimal 8 karakter"
  minLength={8}
  required
  onInvalid={(e) =>
    e.target.setCustomValidity(
      'Password harus terdiri dari minimal 8 karakter.'
    )
  }
  onInput={(e) => e.target.setCustomValidity('')}
  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-12 pr-4 outline-none transition-all duration-300 hover:border-blue-300 focus:border-[#163B70] focus:bg-white focus:ring-4 focus:ring-blue-100/80"
/>

              </div>
            </div>

            {/* KONFIRMASI PASSWORD */}
            <div>
              <label className="mb-2 block text-sm font-bold text-slate-700">
                Konfirmasi Password
              </label>

              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg text-slate-400">
                  🔐
                </span>

<input
  type="password"
  name="konfirmasiPassword"
  placeholder="Ulangi password"
  minLength={8}
  required
  onInvalid={(e) =>
    e.target.setCustomValidity(
      'Konfirmasi password harus terdiri dari minimal 8 karakter.'
    )
  }
  onInput={(e) => e.target.setCustomValidity('')}
  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-12 pr-4 outline-none transition-all duration-300 hover:border-blue-300 focus:border-[#163B70] focus:bg-white focus:ring-4 focus:ring-blue-100/80"
/>

              </div>
            </div>

            {/* TOMBOL DAFTAR */}
            <button
              type="submit"
              disabled={loadingRegistrasi}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#163B70] py-4 font-bold text-white shadow-lg shadow-blue-900/20 transition duration-300 hover:-translate-y-1 hover:bg-blue-900 hover:shadow-xl hover:shadow-blue-900/30 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loadingRegistrasi ? (
                <>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
                  Memproses Pendaftaran...
                </>
              ) : (
                'Buat Akun'
              )}
            </button>

          </form>

          {/* KETERANGAN */}
          <p className="mt-6 text-center text-xs leading-5 text-slate-400">
            Dengan mendaftar, kamu menyetujui penggunaan layanan
            SI-EVENT sesuai ketentuan yang berlaku.
          </p>

        </div>
      </div>
    </div>
  )
}

export default Registrasi