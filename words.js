// =======================================================================
//  BANK KATA — istilah operasional & SOP (EDIT BEBAS)
//  Tips: pakai kata 4–10 huruf agar scramble enak ditebak.
//  def = penjelasan singkat yang muncul saat jawaban benar (bahan belajar).
// =======================================================================
module.exports = [
  { kata: 'DEPOSIT',    kategori: 'Finansial',   def: 'Proses member menambah saldo ke akun.' },
  { kata: 'WITHDRAW',   kategori: 'Finansial',   def: 'Penarikan dana member; tim WD wajib cek mutasi sebelum approve.' },
  { kata: 'MUTASI',     kategori: 'Finansial',   def: 'Catatan keluar-masuk dana di rekening; dasar verifikasi DP/WD.' },
  { kata: 'REKENING',   kategori: 'Finansial',   def: 'Nomor akun bank asal/tujuan transaksi member.' },
  { kata: 'VERIFIKASI', kategori: 'SOP',         def: 'Mencocokkan data member dengan bukti sebelum diproses.' },
  { kata: 'ESKALASI',   kategori: 'Livechat',    def: 'Meneruskan kendala yang tak bisa ditangani CS ke level lebih tinggi.' },
  { kata: 'PENDING',    kategori: 'Status',      def: 'Transaksi yang masih menunggu konfirmasi/proses lanjutan.' },
  { kata: 'NOMINAL',    kategori: 'Finansial',   def: 'Jumlah uang pada sebuah transaksi.' },
  { kata: 'SALDO',      kategori: 'Finansial',   def: 'Sisa dana member di akun.' },
  { kata: 'NOTIFIKASI', kategori: 'Sistem',      def: 'Pemberitahuan otomatis atas transaksi/aktivitas.' },
  { kata: 'BACKUP',     kategori: 'Tim',         def: 'Personel pengganti saat staf utama cuti/berhalangan.' },
  { kata: 'KENDALA',    kategori: 'Operasional', def: 'Masalah/hambatan yang dilaporkan member atau sistem.' },
  { kata: 'FOLLOWUP',   kategori: 'CS',          def: 'Menindaklanjuti tiket/keluhan member hingga selesai.' },
  { kata: 'APPROVE',    kategori: 'Finansial',   def: 'Menyetujui transaksi setelah verifikasi.' },
  { kata: 'REJECT',     kategori: 'Finansial',   def: 'Menolak transaksi yang tidak memenuhi syarat.' },
  { kata: 'SHIFT',      kategori: 'Jadwal',      def: 'Pembagian jam kerja tim (pagi/sore/malam).' },
  { kata: 'DASHBOARD',  kategori: 'Sistem',      def: 'Panel pemantauan data/metrik secara ringkas.' },
  { kata: 'LIVECHAT',   kategori: 'CS',          def: 'Kanal obrolan langsung melayani member real-time.' },
  { kata: 'TIKET',      kategori: 'CS',          def: 'Catatan keluhan/permintaan member yang harus ditangani.' },
  { kata: 'LIMIT',      kategori: 'Finansial',   def: 'Batas maksimal nominal transaksi.' }
];
