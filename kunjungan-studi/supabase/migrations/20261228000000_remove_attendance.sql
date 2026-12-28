-- Hapus fitur daftar hadir, token QR absensi, serta jejak audit check-in/out.
DELETE FROM audit_logs WHERE aksi IN ('CHECKIN', 'CHECKOUT');
DELETE FROM room_qr_codes WHERE tipe = 'ABSENSI';
DROP TABLE IF EXISTS attendance;
