import { jsPDF } from 'jspdf'
import QRCode from 'qrcode'
import { useEffect, useState } from 'react'

function Tiket({ data, event, onKembali }) {
  const kodeTiket = data?.kodeTiket || 'Belum tersedia'
  const [qrCode, setQrCode] = useState('')

  // Membuat QR Code berdasarkan kode tiket
  useEffect(() => {
    QRCode.toDataURL(kodeTiket, {
      width: 200,
      margin: 2,
    })
      .then(setQrCode)
      .catch((error) => {
        console.error('Gagal membuat QR Code:', error)
      })
  }, [kodeTiket])

  // Mengunduh tiket dalam format PDF
async function handleUnduhPDF() {
  try {
    const qrPDF = await QRCode.toDataURL(kodeTiket, {
      width: 300,
      margin: 2,
    })

    const doc = new jsPDF()

    // HEADER
    doc.setFillColor(16, 45, 85)
    doc.rect(0, 0, 210, 43, 'F')

    doc.setTextColor(255, 255, 255)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(23)
    doc.text('SI-EVENT.', 20, 19)

    doc.setFontSize(10)
    doc.setTextColor(255, 210, 70)
    doc.text('PLATFORM EVENT MAHASISWA UNSRI', 20, 27)

    doc.setTextColor(255, 255, 255)
    doc.setFontSize(15)
    doc.text('E-TICKET PESERTA EVENT', 190, 21, {
      align: 'right',
    })

    // AKSEN KUNING
    doc.setFillColor(247, 201, 72)
    doc.rect(0, 43, 210, 3, 'F')

    // INFORMASI EVENT
    doc.setTextColor(22, 59, 112)
    doc.setFontSize(10)
    doc.text('DETAIL KEGIATAN', 20, 59)

    doc.setFontSize(19)
    doc.setFont('helvetica', 'bold')

    const judulEvent = doc.splitTextToSize(
      data?.title || event?.title || '-',
      170
    )

    doc.text(judulEvent.slice(0, 2), 20, 70)

    doc.setDrawColor(220, 225, 232)
    doc.line(20, 88, 190, 88)

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(11)
    doc.setTextColor(90, 100, 115)

    doc.text('Tanggal Event', 20, 101)
    doc.text(data?.date || event?.date || '-', 75, 101)

    doc.text('Lokasi', 20, 113)
    doc.text(
      doc.splitTextToSize(
        data?.location || event?.location || 'Universitas Sriwijaya',
        110
      ).slice(0, 2),
      75,
      113
    )

    doc.text('Kategori', 20, 130)
    doc.text(data?.category || event?.category || '-', 75, 130)

    // INFORMASI PESERTA
    doc.setFillColor(244, 247, 251)
    doc.roundedRect(15, 143, 180, 59, 3, 3, 'F')

    doc.setTextColor(22, 59, 112)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(11)
    doc.text('INFORMASI PESERTA', 22, 154)

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(10)
    doc.setTextColor(75, 85, 99)

    doc.text(`Nama: ${data?.nama || '-'}`, 22, 166)
    doc.text(`NIM: ${data?.nim || '-'}`, 22, 176)
    doc.text(`Program Studi: ${data?.prodi || '-'}`, 22, 186)
    doc.text(`Status: ${data?.status || 'TERDAFTAR'}`, 22, 196)

    // KODE TIKET
    doc.setFillColor(255, 249, 225)
    doc.roundedRect(20, 211, 170, 27, 3, 3, 'F')

    doc.setTextColor(22, 59, 112)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(9)
    doc.text('UNIQUE TICKET CODE', 105, 221, {
      align: 'center',
    })

    doc.setFontSize(16)
    doc.text(kodeTiket, 105, 232, {
      align: 'center',
    })

    // QR CODE
    doc.addImage(qrPDF, 'PNG', 85, 242, 40, 40)

    // FOOTER
    doc.setDrawColor(220, 225, 232)
    doc.line(20, 285, 190, 285)

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.setTextColor(120, 130, 145)

    doc.text(
      'SI-EVENT - Satu Kampus, Banyak Pengalaman.',
      105,
      291,
      { align: 'center' }
    )

    // SIMPAN PDF
    doc.save(`${kodeTiket}.pdf`)

  } catch (error) {
    console.error('Gagal mengunduh tiket:', error)
    alert('Maaf, tiket PDF gagal dibuat. Silakan coba lagi.')
  }
}

return (
  <div className="min-h-screen bg-gradient-to-br from-slate-100 via-[#F7F7F2] to-blue-50 px-4 py-10 md:px-6 md:py-14">
    <div className="mx-auto max-w-3xl">

      {/* Tombol Kembali */}
      <button
        onClick={onKembali}
        className="mb-7 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 font-bold text-[#163B70] shadow-sm transition hover:-translate-y-1 hover:shadow-md"
      >
        Kembali ke Beranda
      </button>

      {/* KARTU TIKET */}
      <div className="overflow-hidden rounded-[2rem] bg-white shadow-2xl shadow-blue-900/10">

        {/* HEADER */}
        <div className="relative overflow-hidden bg-gradient-to-br from-[#102D55] via-[#163B70] to-[#214F8D] px-5 py-8 text-white sm:px-7 sm:py-10 md:px-10">

          <div className="absolute -right-12 -top-16 h-56 w-56 rounded-full border-[25px] border-white/5" />
          <div className="absolute -bottom-24 -left-12 h-48 w-48 rounded-full bg-yellow-400/10 blur-2xl" />

          <div className="relative flex items-center justify-between gap-4">
            <div>
              <p className="text-2xl font-black tracking-tight">
                SI-EVENT<span className="text-yellow-400">.</span>
              </p>
              <p className="mt-1 text-xs font-semibold tracking-[0.2em] text-blue-200">
                PLATFORM EVENT MAHASISWA UNSRI
              </p>
            </div>

            <div className="rounded-full border border-yellow-400/40 bg-yellow-400/10 px-4 py-2 text-xs font-bold tracking-widest text-yellow-300">
              OFFICIAL TICKET
            </div>
          </div>

          <div className="relative mt-12">
            <p className="text-sm font-bold tracking-[0.3em] text-yellow-400">
              DIGITAL ADMISSION
            </p>

            <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl md:text-5xl">
              E-TICKET
            </h1>

            <p className="mt-3 max-w-md text-sm leading-relaxed text-blue-100">
              Bukti pendaftaran resmi peserta kegiatan
              Universitas Sriwijaya.
            </p>
          </div>

          <div className="relative mt-8 h-1 w-20 rounded-full bg-yellow-400" />
        </div>

        {/* INFORMASI EVENT */}
        <div className="border-b border-dashed border-slate-300 p-5 sm:p-7 md:p-10">

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="rounded-full bg-blue-50 px-4 py-2 text-xs font-bold tracking-wider text-[#163B70]">
              DETAIL KEGIATAN
            </span>

            <span className="text-xs font-semibold text-slate-400">
              UNIVERSITAS SRIWIJAYA
            </span>
          </div>

          <h2 className="mt-5 text-2xl font-black leading-snug text-[#163B70] md:text-3xl">
            {data?.title || event?.title || '-'}
          </h2>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">

            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Tanggal Event
              </p>
              <p className="mt-2 font-bold text-slate-700">
                {data?.date || event?.date || '-'}
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Lokasi Event
              </p>
              <p className="mt-2 font-bold text-slate-700">
                {data?.location || event?.location || 'Universitas Sriwijaya'}
              </p>
            </div>

          </div>
          <div className="mt-5 rounded-2xl bg-blue-50 p-4">
  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
    Kategori Event
  </p>
  <p className="mt-2 font-bold text-[#163B70]">
    {data?.category || event?.category || '-'}
  </p>
</div>

        </div>

        {/* INFORMASI PESERTA */}
        <div className="p-5 sm:p-7 md:p-10">

          <div className="mb-6">
            <p className="text-xs font-bold tracking-[0.2em] text-slate-400">
              PARTICIPANT INFORMATION
            </p>
            <h3 className="mt-2 text-xl font-black text-[#163B70]">
              Informasi Peserta
            </h3>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">

            <div>
              <p className="text-sm text-slate-400">Nama Lengkap</p>
              <p className="mt-1 font-bold text-slate-800">
                {data?.nama || '-'}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-400">Nomor Induk Mahasiswa</p>
              <p className="mt-1 font-bold text-slate-800">
                {data?.nim || '-'}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-400">Program Studi</p>
              <p className="mt-1 font-bold text-slate-800">
                {data?.prodi || '-'}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-400">Status Pendaftaran</p>
              <span className={`mt-2 inline-flex rounded-full px-4 py-2 text-xs font-black ${
                String(data?.status || 'TERDAFTAR').toUpperCase() === 'HADIR'
                  ? 'bg-blue-100 text-blue-700'
                  : String(data?.status || 'TERDAFTAR').toUpperCase() === 'DIBATALKAN'
                    ? 'bg-red-100 text-red-700'
                    : 'bg-green-100 text-green-700'
              }`}>
                {data?.status || 'TERDAFTAR'}
              </span>
            </div>

          </div>

          {/* KODE TIKET */}
          <div className="mt-9 overflow-hidden rounded-2xl border border-yellow-200 bg-gradient-to-r from-yellow-50 to-amber-50 p-6 text-center">

            <p className="text-xs font-black tracking-[0.25em] text-slate-500">
              UNIQUE TICKET CODE
            </p>

            <p className="mt-3 break-all text-2xl font-black tracking-widest text-[#163B70] md:text-3xl">
              {kodeTiket}
            </p>

            <p className="mt-3 text-xs text-slate-500">
              Simpan kode ini sebagai identitas tiket kamu.
            </p>

          </div>

          {/* QR CODE */}
          {qrCode && (
            <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-sm">

              <p className="text-sm font-black tracking-widest text-[#163B70]">
                SCAN YOUR TICKET
              </p>

              <p className="mt-2 text-xs text-slate-400">
                QR Code Verifikasi Kehadiran
              </p>

              <div className="mx-auto mt-5 inline-block rounded-2xl border-4 border-slate-100 bg-white p-3">
                <img
                  src={qrCode}
                  alt="QR Code Tiket SI-EVENT"
                  className="h-40 w-40 sm:h-48 sm:w-48"
                />
              </div>

              <p className="mt-4 text-xs leading-relaxed text-slate-500">
                Tunjukkan QR Code ini kepada panitia
                saat melakukan verifikasi kehadiran.
              </p>

            </div>
          )}

          {/* FOOTER */}
          <div className="mt-9 border-t border-dashed border-slate-200 pt-7 text-center">

            <p className="text-lg font-black text-[#163B70]">
              SI-EVENT<span className="text-yellow-400">.</span>
            </p>

            <p className="mt-2 text-sm font-semibold text-slate-500">
              Satu Kampus, Banyak Pengalaman.
            </p>

            <p className="mt-2 text-xs text-slate-400">
              Universitas Sriwijaya
            </p>

          </div>

          {/* TOMBOL PDF */}
          <button
            onClick={handleUnduhPDF}
            className="mt-8 flex w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-[#163B70] to-[#214F8D] px-6 py-4 font-bold text-white shadow-lg shadow-blue-900/20 transition duration-300 hover:-translate-y-1 hover:shadow-xl"
          >
            <span className="text-xl"></span>
            Unduh E-Ticket PDF
          </button>

        </div>
      </div>

      <p className="mt-6 text-center text-xs text-slate-400">
        Pastikan tiket ini disimpan dan ditunjukkan kepada panitia saat acara.
      </p>

    </div>
  </div>
)
}

export default Tiket