import { db } from "@/lib/db";
import { wajibPemohon } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata = { title: "Ruangan & Fasilitas" };

export default async function RuanganFasilitasPemohon() {
  await wajibPemohon();
  const daftar = await db.prepare(
    `SELECT r.id, r.nama, r.kode, q.token FROM rooms r
     JOIN room_qr_codes q ON q.room_id = r.id AND q.tipe = 'PENGADUAN'
     WHERE r.status != 'TIDAK_AKTIF' ORDER BY r.kode`
  ).all() as { id: number; nama: string; kode: string; token: string }[];

  return <div className="space-y-6">
    <header>
      <h1 className="text-2xl font-bold text-slate-900">Ruangan &amp; Fasilitas</h1>
      <p className="mt-1 text-sm text-slate-600">Pindai QR Code untuk melaporkan kendala fasilitas pada ruangan terkait.</p>
    </header>
    {daftar.length ? <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {daftar.map((r) => <article key={r.id} className="card-pad text-center">
        <h2 className="font-bold text-slate-900">{r.nama}</h2>
        <p className="text-xs text-slate-500">{r.kode}</p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/api/qr/${r.token}`} alt={`QR pengaduan fasilitas ${r.nama}`} width={200} height={200} className="mx-auto mt-3 h-48 w-48" />
        <a href={`/api/qr/${r.token}`} download={`qr-pengaduan-${r.kode}.png`} className="btn-secondary btn-sm mt-3">Unduh QR</a>
      </article>)}
    </div> : <p className="hint">QR pengaduan fasilitas belum tersedia.</p>}
  </div>;
}
