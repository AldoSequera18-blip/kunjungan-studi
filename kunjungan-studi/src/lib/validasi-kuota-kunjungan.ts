import { db } from "@/lib/db";

const PESAN_KUOTA =
  "Pada tanggal dan rentang waktu tersebut sudah ada dua kunjungan resmi  dari instansi lain. Silakan pilih waktu berbeda";

/** Membatasi kunjungan yang waktunya bertumpang tindih pada tanggal yang sama. */
export async function validasiKuotaKunjungan(
  tanggal: string,
  mulai: string,
  selesai: string,
  asalInstansi: string,
  kecualiId?: number,
  jenisKunjungan: "RESMI" | "TIDAK_RESMI" = "RESMI"
): Promise<string | null> {
  if (jenisKunjungan !== "RESMI") return null;
  const kecuali = kecualiId === undefined ? "" : "AND id != ?";
  const params: (string | number)[] = [tanggal, selesai, mulai];
  if (kecualiId !== undefined) params.push(kecualiId);
  const bentrok = await db.prepare(
    `SELECT id, asal_instansi FROM visit_applications
      WHERE tanggal_usulan = ?
        AND jenis_kunjungan = 'RESMI'
        AND waktu_mulai_usulan < ? AND waktu_selesai_usulan > ?
        AND status NOT IN ('DRAFT','PERLU_PERBAIKAN','DITOLAK','DIBATALKAN')
        ${kecuali}`
  ).all(...params) as
    { id: number; asal_instansi: string }[];

  if (bentrok.length >= 2) return PESAN_KUOTA;
  if (bentrok.some((kunjungan) =>
    kunjungan.asal_instansi.trim().toLocaleLowerCase("id-ID") === asalInstansi.trim().toLocaleLowerCase("id-ID")
  )) {
    return "Instansi Anda sudah mengajukan kunjungan pada tanggal dan rentang waktu tersebut. Silakan pilih waktu berbeda.";
  }
  return null;
}
