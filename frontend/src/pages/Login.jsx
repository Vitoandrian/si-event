import { useState } from 'react'
function Login({ onKembali, onLogin, onDaftar, notifikasi }) {
  const [lihatPassword, setLihatPassword] = useState(false)
  const [loadingLogin, setLoadingLogin] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()

    if (loadingLogin) return

    const formData = new FormData(e.target)

    const data = {
      email: formData.get('email'),
      password: formData.get('password'),
    }

    setLoadingLogin(true)

    try {
      await onLogin(data)
    } finally {
      setLoadingLogin(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7F7F2] px-5 py-12">

      <div className="grid w-full max-w-5xl animate-[fadeIn_0.7s_ease-out] overflow-hidden rounded-3xl bg-white shadow-2xl md:grid-cols-2">

        {/* BAGIAN KIRI */}
<div className="relative isolate flex animate-[slideRight_0.8s_ease-out] flex-col justify-between overflow-hidden bg-gradient-to-br from-[#102C52] via-[#163B70] to-[#1E4C85] p-10 text-white md:p-14">
{/* ORNAMEN BACKGROUND */}
<div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border border-white/10"></div>

<div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full border border-yellow-400/20"></div>

<div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-blue-400/10 blur-3xl"></div>

<div className="pointer-events-none absolute right-10 top-1/2 h-3 w-3 rounded-full bg-yellow-400 shadow-[0_0_25px_8px_rgba(247,201,72,0.25)]"></div>
 <div className="relative z-10">
  <h1 className="text-3xl font-black tracking-wider">
    SI-EVENT<span className="text-yellow-400">.</span>
  </h1>

  <p className="mt-2 text-sm font-semibold tracking-widest text-blue-200">
    SISTEM INFORMASI EVENT MAHASISWA
  </p>
</div>

          <div className="relative z-10 my-14">
            <p className="font-bold tracking-[0.3em] text-yellow-400">
              SATU KAMPUS, BANYAK PENGALAMAN
            </p>

            <h2 className="mt-5 text-4xl font-black leading-tight md:text-5xl">
              TEMUKAN
              <br />
              PENGALAMAN
              <br />
              BARU.
            </h2>

<p className="mt-6 leading-8 text-blue-100">
  Temukan berbagai event menarik di lingkungan kampus,
  ikuti kegiatan yang sesuai dengan minatmu, kembangkan
  potensi diri, dan perluas koneksi bersama komunitas
  mahasiswa Universitas Sriwijaya.
</p>
          </div>

          <p className="relative z-10 text-sm text-blue-200">
            © 2026 SI-EVENT. Universitas Sriwijaya.
          </p>

        </div>

        {/* BAGIAN KANAN */}
        <div className="animate-[slideUp_0.8s_ease-out] p-8 md:p-14">

          <button
            onClick={onKembali}
            className="mb-10 font-semibold text-[#163B70] hover:text-yellow-600"
          >
            Kembali ke Beranda
          </button>

          <div>
            <p className="font-bold tracking-widest text-yellow-600">
              SELAMAT DATANG
            </p>

            <h2 className="mt-3 text-3xl font-black text-[#163B70]">
              Masuk ke Akun
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-500">
              Silakan masuk menggunakan akun SI-EVENT kamu.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-9 space-y-5">

            {/* EMAIL */}
<div className="relative">

  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg text-slate-400">
    ✉
  </span>

  <input
    type="email"
    name="email"
    placeholder="nama@email.com"
    required
    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-12 pr-4 outline-none transition-all duration-300 hover:border-blue-300 focus:border-[#163B70] focus:bg-white focus:ring-4 focus:ring-blue-100/80"
  />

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
      placeholder="Masukkan password"
      required
      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-12 pr-4 outline-none transition-all duration-300 hover:border-blue-300 focus:border-[#163B70] focus:bg-white focus:ring-4 focus:ring-blue-100/80"
    />

  </div>
</div>
            
            {/* NOTIFIKASI LOGIN */}
{notifikasi && (
  <div className={`rounded-xl border p-4 text-sm font-semibold ${
    notifikasi.tipe === 'success'
      ? 'border-green-200 bg-green-50 text-green-700'
      : 'border-red-200 bg-red-50 text-red-700'
  }`}>
    <div className="flex items-center gap-2">
      <span className="text-lg">
        {notifikasi.tipe === 'success' ? '✓' : '⚠'}
      </span>
      <p>{notifikasi.pesan}</p>
    </div>
  </div>
)}

{/* TOMBOL LOGIN */}
<button
  type="submit"
  disabled={loadingLogin}
  className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#163B70] py-4 font-bold text-white shadow-lg shadow-blue-900/20 transition duration-300 hover:-translate-y-1 hover:bg-blue-900 hover:shadow-xl hover:shadow-blue-900/30 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70"
>
  {loadingLogin ? (
    <>
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
      Memproses Login...
    </>
  ) : (
    'Masuk Sekarang'
  )}
</button>

          </form>

<div className="mt-8 text-center text-sm text-slate-500">
  Belum memiliki akun?

  <button
    type="button"
    onClick={onDaftar}
    className="ml-2 font-bold text-[#163B70] transition-all duration-300 hover:text-yellow-600 hover:underline hover:underline-offset-4"
  >
    Daftar Sekarang 
  </button>
</div>

        </div>
      </div>
    </div>
  )
}

export default Login