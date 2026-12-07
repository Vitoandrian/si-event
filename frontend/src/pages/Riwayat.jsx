import { useState } from 'react'

function Riwayat({ riwayat, onKembali, onBatalkan, onLihatTiket }) {
  const [konfirmasiBatalkan, setKonfirmasiBatalkan] = useState(null)
  const [filterStatus, setFilterStatus] = useState('SEMUA')

  // STATISTIK RIWAYAT PENDAFTARAN
const totalPendaftaran = riwayat.length

const totalTerdaftar = riwayat.filter(
  (item) => item.status === 'TERDAFTAR'
).length

const totalHadir = riwayat.filter(
  (item) => item.status === 'HADIR'
).length

// FILTER RIWAYAT BERDASARKAN STATUS
const riwayatDifilter = filterStatus === 'SEMUA'
  ? riwayat
  : riwayat.filter((item) => item.status === filterStatus)

function handleBatalkan(kodeTiket) {
  setKonfirmasiBatalkan(kodeTiket)
}

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#102D55] via-[#163B70] to-[#0B1F3A] px-4 py-10 md:px-6 md:py-14">
      <div className="mx-auto max-w-5xl">

        {/* KARTU UTAMA */}
        <div className="rounded-3xl border border-white/20 bg-white p-5 shadow-2xl sm:p-6 md:p-10">

<button
  onClick={onKembali}
  className="group mb-8 inline-flex items-center gap-3 rounded-xl border border-blue-100 bg-white px-5 py-3 font-bold text-[#163B70] shadow-sm transition-all duration-300 hover:-translate-x-1 hover:border-[#163B70] hover:bg-[#163B70] hover:text-white hover:shadow-lg"
>
  <span className="text-lg transition-transform duration-300 group-hover:-translate-x-1">
    
  </span>
  Kembali ke Beranda
</button>

          {/* HEADER */}
          <div>
            <p className="block w-fit rounded-full bg-yellow-100 px-4 py-2 text-xs font-black tracking-[0.2em] text-[#163B70]">
              AKTIVITAS MAHASISWA
            </p>

            <h1 className="mt-4 text-2xl font-black tracking-tight text-[#163B70] sm:text-3xl md:text-4xl">
              Riwayat Event Saya
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-slate-500 md:text-base">
              Lihat seluruh kegiatan yang pernah kamu daftarkan melalui
              platform SI-EVENT.
            </p>
          </div>

          {/* RINGKASAN STATISTIK */}
          <div className="mt-8 grid gap-4 sm:grid-cols-3">

{/* TOTAL PENDAFTARAN */}
<div className="group relative overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white p-4 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-5">
  <div className="flex items-center justify-between">
    <p className="text-sm font-bold text-slate-500">
      Total Pendaftaran
    </p>

    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#163B70] text-xl text-white shadow-md">
      📋
    </div>
  </div>

  <h3 className="mt-4 text-4xl font-black text-[#163B70]">
    {totalPendaftaran}
  </h3>

  <p className="mt-1 text-xs font-medium text-slate-500">
    Seluruh event yang didaftarkan
  </p>

  <div className="absolute -bottom-8 -right-5 h-24 w-24 rounded-full bg-blue-100/50 transition duration-500 group-hover:scale-150"></div>
</div>

{/* EVENT TERDAFTAR */}
<div className="group relative overflow-hidden rounded-2xl border border-green-100 bg-gradient-to-br from-green-50 to-white p-4 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-5">
  <div className="flex items-center justify-between">
    <p className="text-sm font-bold text-slate-500">
      Event Terdaftar
    </p>

    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-600 text-xl text-white shadow-md">
      ✓
    </div>
  </div>

  <h3 className="mt-4 text-4xl font-black text-green-700">
    {totalTerdaftar}
  </h3>

  <p className="mt-1 text-xs font-medium text-slate-500">
    Menunggu untuk diikuti
  </p>

  <div className="absolute -bottom-8 -right-5 h-24 w-24 rounded-full bg-green-100/50 transition duration-500 group-hover:scale-150"></div>
</div>

{/* EVENT HADIR */}
<div className="group relative overflow-hidden rounded-2xl border border-purple-100 bg-gradient-to-br from-purple-50 to-white p-4 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-5">
  <div className="flex items-center justify-between">
    <p className="text-sm font-bold text-slate-500">
      Event Dihadiri
    </p>

    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-600 text-xl text-white shadow-md">
      ★
    </div>
  </div>

  <h3 className="mt-4 text-4xl font-black text-purple-700">
    {totalHadir}
  </h3>

  <p className="mt-1 text-xs font-medium text-slate-500">
    Event yang sudah dihadiri
  </p>

  <div className="absolute -bottom-8 -right-5 h-24 w-24 rounded-full bg-purple-100/50 transition duration-500 group-hover:scale-150"></div>
</div>

          </div>

{/* FILTER STATUS PENDAFTARAN */}
<div className="mt-10">
  <p className="mb-3 text-sm font-bold text-slate-600">
    Filter Status Pendaftaran
  </p>

  <div className="flex flex-wrap gap-2">
    {['SEMUA', 'TERDAFTAR', 'HADIR', 'DIBATALKAN'].map((status) => (
      <button
        key={status}
        onClick={() => setFilterStatus(status)}
        className={`rounded-xl px-5 py-3 text-sm font-bold transition ${
          filterStatus === status
            ? 'bg-[#163B70] text-white shadow-md'
            : 'border border-slate-200 bg-white text-slate-600 hover:bg-blue-50'
        }`}
      >
        {status === 'SEMUA' ? 'Semua' :
         status === 'TERDAFTAR' ? 'Terdaftar' :
         status === 'HADIR' ? 'Hadir' : 'Dibatalkan'}
      </button>
    ))}
  </div>
</div>

          {/* DAFTAR RIWAYAT */}
          <div className="mt-10 space-y-5">
            {riwayatDifilter.length > 0 ? (
              riwayatDifilter.map((item) => (
                <div
                  key={item.kodeTiket}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg sm:p-5 md:p-7"
                >
                  <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">

                    {/* INFORMASI EVENT */}
                    <div className="min-w-0">
                      <span className="inline-block rounded-full bg-yellow-100 px-4 py-2 text-xs font-bold text-yellow-800">
                        {item.category}
                      </span>

                      <h2 className="mt-4 break-words text-xl font-black text-[#163B70] md:text-2xl">
                        {item.title}
                      </h2>

<div className="mt-5 space-y-3 text-sm">

  {/* TANGGAL EVENT */}
  <div className="flex items-center gap-3 text-slate-500">
    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-lg">
      📅
    </span>

    <div>
      <p className="text-xs font-medium text-slate-400">
        Tanggal Event
      </p>
      <p className="font-bold text-slate-700">
        {item.date}
      </p>
    </div>
  </div>

  {/* KODE TIKET */}
  <div className="flex items-center gap-3 text-slate-500">
    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-yellow-50 text-lg">
      🎟️
    </span>

    <div className="min-w-0">
      <p className="text-xs font-medium text-slate-400">
        Kode Tiket
      </p>
      <p className="break-all font-bold text-slate-700">
        {item.kodeTiket}
      </p>
    </div>
  </div>

</div>
                    </div>

                    {/* STATUS DAN TOMBOL */}
                    <div className="flex w-full shrink-0 flex-col items-stretch gap-3 sm:w-auto sm:items-end">

                      <span
className={`rounded-full px-5 py-2 text-xs font-black tracking-wide ${
  item.status === 'DIBATALKAN'
    ? 'bg-red-100 text-red-700'
    : item.status === 'HADIR'
    ? 'bg-blue-100 text-blue-700'
    : 'bg-green-100 text-green-700'
}`}
                      >
                        {item.status}
                      </span>

                      {['TERDAFTAR', 'HADIR'].includes(item.status) && (
  <button
    type="button"
    onClick={() => onLihatTiket(item)}
   className="w-full rounded-xl bg-[#163B70] px-5 py-3 text-center text-sm font-bold text-white shadow-md transition duration-300 hover:-translate-y-1 hover:bg-blue-900 hover:shadow-lg sm:w-auto"
  >
    🎟️ Lihat Tiket
  </button>
)}

                      {item.status === 'TERDAFTAR' && (
                        <button
                          onClick={() => handleBatalkan(item.kodeTiket)}
                          className="w-full rounded-xl bg-red-600 px-5 py-3 text-center text-sm font-bold text-white shadow-sm transition duration-300 hover:-translate-y-1 hover:bg-red-700 hover:shadow-md sm:w-auto"
                        >
                          Batalkan Pendaftaran
                        </button>
                      )}

                    </div>
                  </div>
                </div>
              ))
            ) : (
              /* KONDISI BELUM ADA RIWAYAT */
              <div className="rounded-2xl border border-dashed border-blue-200 bg-blue-50/50 px-6 py-14 text-center">

                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-blue-100 text-4xl">
                  📅
                </div>

                <h2 className="mt-5 text-xl font-black text-[#163B70]">
                  Belum Ada Riwayat
                </h2>

                <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-500">
                  Kamu belum mendaftarkan event apa pun. Yuk, jelajahi
                  berbagai kegiatan menarik di SI-EVENT!
                </p>

                <button
                  onClick={onKembali}
                  className="mt-6 rounded-xl bg-[#163B70] px-6 py-3 font-bold text-white shadow-lg transition duration-300 hover:-translate-y-1 hover:bg-blue-900"
                >
                  Jelajahi Event
                </button>

              </div>
            )}
          </div>

        </div>

        {/* FOOTER */}
        <div className="mt-8 text-center text-xs text-blue-200">
          © 2026 SI-EVENT. Platform Event Mahasiswa Universitas Sriwijaya.
        </div>

      </div>
              {/* KONFIRMASI PEMBATALAN */}
        {konfirmasiBatalkan && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-3xl bg-white p-5 shadow-2xl sm:p-7">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-2xl font-black text-red-600">
                !
              </div>

              <h2 className="mt-4 text-center text-xl font-black text-[#163B70]">
                Batalkan Pendaftaran?
              </h2>

              <p className="mt-3 text-center text-sm leading-6 text-slate-600">
                Apakah kamu yakin ingin membatalkan pendaftaran event ini?
              </p>

              <div className="mt-7 flex gap-3">
                <button
                  type="button"
                  onClick={() => setKonfirmasiBatalkan(null)}
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-3 font-bold text-slate-600 transition hover:bg-slate-100"
                >
                  Tidak
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onBatalkan(konfirmasiBatalkan)
                    setKonfirmasiBatalkan(null)
                  }}
                  className="flex-1 rounded-xl bg-red-600 px-4 py-3 font-bold text-white transition hover:bg-red-700"
                >
                  Ya, Batalkan
                </button>
              </div>
            </div>
          </div>
        )}
    </div>
  )
}

export default Riwayat