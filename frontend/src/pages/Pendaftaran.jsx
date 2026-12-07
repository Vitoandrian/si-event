function Pendaftaran({ event, user, onKembali, onDaftar, onLihatTiket, notifikasi }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#102D55] via-[#163B70] to-[#0B1F3A] px-4 py-10 md:px-6 md:py-14">
      <div className="mx-auto max-w-2xl rounded-3xl border border-white/20 bg-white p-5 shadow-2xl sm:p-6 md:p-10">

<button
  type="button"
  onClick={onKembali}
  className="group mb-7 inline-flex items-center gap-3 rounded-xl border border-blue-100 bg-white px-5 py-3 font-bold text-[#163B70] shadow-sm transition-all duration-300 hover:-translate-x-1 hover:border-[#163B70] hover:bg-[#163B70] hover:text-white hover:shadow-lg"
>
  <span className="text-lg transition-transform duration-300 group-hover:-translate-x-1">
    
  </span>
  Kembali
</button>

{/* HEADER FORMULIR */}
<div className="mt-2">

  <div className="inline-flex items-center gap-3 rounded-full bg-yellow-100 px-4 py-2">
    <span className="text-lg">📝</span>
    <span className="text-xs font-black tracking-[0.15em] text-[#163B70]">
      FORMULIR PENDAFTARAN
    </span>
  </div>

  <h1 className="mt-5 text-2xl font-black tracking-tight text-[#163B70] sm:text-3xl md:text-4xl">
    Daftar Event
  </h1>

  <p className="mt-3 text-sm leading-relaxed text-slate-500">
    Lengkapi informasi diri kamu untuk bergabung dalam event pilihanmu.
  </p>

</div>

<div className="group relative mt-7 overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 to-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-5">

  <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-full bg-blue-100/60 transition-transform duration-500 group-hover:scale-150" />

  <div className="relative flex items-start gap-4">

    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#163B70] text-xl text-white shadow-lg sm:h-14 sm:w-14 sm:text-2xl">
      🎫
    </div>

    <div className="min-w-0 flex-1">
      <p className="text-xs font-black tracking-[0.15em] text-blue-500">
        EVENT YANG DIPILIH
      </p>

      <h2 className="mt-2 break-words text-lg font-extrabold leading-snug text-[#163B70]">
        {event?.title || 'Silakan lengkapi data pendaftaran.'}
      </h2>

      <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-green-100 px-3 py-1.5 text-xs font-bold text-green-700">
        <span className="h-2 w-2 rounded-full bg-green-500" />
        Event pilihan kamu
      </div>
    </div>

  </div>
</div>

{/* NOTIFIKASI DI DALAM FORMULIR */}
{notifikasi && (
  <div className={`mt-6 rounded-2xl border p-5 ${
    notifikasi.tipe === 'success'
      ? 'border-green-200 bg-green-50'
      : 'border-red-200 bg-red-50'
  }`}>

    <div className="flex items-start gap-3">
      <span className={`text-xl font-black ${
        notifikasi.tipe === 'success'
          ? 'text-green-600'
          : 'text-red-600'
      }`}>
        {notifikasi.tipe === 'success' ? '✓' : '✕'}
      </span>

      <div>
        <p className={`font-extrabold ${
          notifikasi.tipe === 'success'
            ? 'text-green-700'
            : 'text-red-700'
        }`}>
          {notifikasi.tipe === 'success'
            ? 'Pendaftaran Berhasil!'
            : 'Pendaftaran Gagal'}
        </p>

        <p className="mt-1 text-sm leading-relaxed text-slate-600">
          {notifikasi.pesan}
        </p>
      </div>
    </div>

    {notifikasi.tipe === 'success' && (
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">

        <button
          type="button"
          onClick={onLihatTiket}
          className="flex-1 rounded-xl bg-[#163B70] px-5 py-3 font-bold text-white shadow-md transition-all duration-300 hover:-translate-y-1 hover:bg-blue-900"
        >
          🎟️ Lihat Tiket Sekarang 
        </button>

        <button
          type="button"
          onClick={onKembali}
          className="flex-1 rounded-xl border border-blue-200 bg-white px-5 py-3 font-bold text-[#163B70] transition-all duration-300 hover:bg-blue-50"
        >
          Kembali ke Beranda
        </button>

      </div>
    )}

  </div>
)}

        <form onSubmit={onDaftar} className="mt-8 space-y-5">

<div>
  <label className="mb-2 flex items-center gap-2 text-sm font-bold text-[#163B70]">
    <span>👤</span>
    Nama Lengkap
  </label>

  <input
    name="nama"
    type="text"
    required
    placeholder="Masukkan nama lengkap"
    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-700 outline-none transition-all duration-300 placeholder:text-slate-400 hover:border-blue-300 focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100"
  />
</div>

{/* NIM */}
<div>
  <label className="mb-2 block text-sm font-semibold text-slate-700">
    🎓 Nomor Induk Mahasiswa (NIM)
  </label>
  <input
    type="text"
    value={user?.nim || ''}
    readOnly
    className="w-full rounded-xl border border-slate-200 bg-slate-100 px-4 py-3 text-slate-600 outline-none cursor-not-allowed"
  />
  <p className="mt-1 text-xs text-slate-500">
    NIM diambil otomatis dari akun mahasiswa.
  </p>
</div>

<div>
  <label className="mb-2 flex items-center gap-2 text-sm font-bold text-[#163B70]">
    <span>🎓</span>
    Program Studi
  </label>

  <input
    name="prodi"
    type="text"
    required
    placeholder="Masukkan program studi"
    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-700 outline-none transition-all duration-300 placeholder:text-slate-400 hover:border-blue-300 focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100"
  />
</div>

<div>
  <label className="mb-2 flex items-center gap-2 text-sm font-bold text-[#163B70]">
    <span>✉️</span>
    Email
  </label>

  <input
    name="email"
    type="email"
    required
    placeholder="Masukkan email aktif"
    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-700 outline-none transition-all duration-300 placeholder:text-slate-400 hover:border-blue-300 focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100"
  />
</div>

<button
  type="submit"
  className="w-full rounded-xl bg-[#163B70] py-4 font-extrabold text-white shadow-lg transition duration-300 hover:-translate-y-1 hover:bg-blue-900 hover:shadow-xl"
>
  Kirim Pendaftaran
</button>

        </form>
      </div>
    </div>
  )
}

export default Pendaftaran