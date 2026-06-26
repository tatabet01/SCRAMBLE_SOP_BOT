# 🤖 Scramble Bot SOP — Deploy ke Railway

Bot Telegram tebak istilah operasional (scramble) bertema edukasi SOP.
Berjalan sebagai service **always-on** di Railway → real-time, tanpa jeda.

---

## 📁 Isi proyek
```
scramble-bot-railway/
├── bot.js            # logika utama bot
├── words.js          # bank kata (EDIT di sini)
├── package.json      # dependency & start script
├── .env.example      # contoh environment variable
├── .gitignore
└── data/             # skor tersimpan di sini (otomatis)
```

---

## 🚀 Langkah Deploy (sekitar 10 menit)

### 1. Siapkan bot di Telegram
1. Buka **@BotFather** → `/newbot` → salin **TOKEN**.
2. **PENTING:** `/setprivacy` → pilih bot → **Disable**.
   Tanpa ini bot tidak bisa membaca jawaban member di grup.

### 2. Push proyek ke GitHub
1. Buat repo baru di GitHub (boleh private).
2. Upload semua file folder ini ke repo tersebut.
   (`bot.js`, `words.js`, `package.json`, `.gitignore`, dll.)
   > Jangan upload `node_modules/` atau token — sudah diblok `.gitignore`.

### 3. Deploy di Railway
1. Buka **railway.com** → **New Project** → **Deploy from GitHub repo**.
2. Pilih repo bot Anda. Railway otomatis deteksi Node.js & menjalankan `npm start`.
3. Masuk tab **Variables** → tambah:
   - `BOT_TOKEN` = token dari BotFather
   - `ADMIN_ID` = user id Anda (opsional, untuk `/tambahkata`)
4. Buka tab **Logs** → tunggu sampai muncul:
   `✅ Bot Scramble SOP aktif (long-polling)...`
5. Tambahkan bot ke grup kerja, ketik `/mulai`. Selesai!

### 4. (Opsional) Skor permanen
Skor disimpan di file `data/scores.json`. Filesystem Railway bersifat
sementara — skor bisa hilang saat redeploy. Agar permanen:
1. Tab **service → Settings → Volumes** → buat volume, mount di `/data`.
2. Tambah Variable `DATA_DIR` = `/data`.

---

## ✏️ Cara menambah / mengubah istilah
**Cara 1 (langsung di kode):** edit `words.js`, lalu push ke GitHub →
Railway auto-redeploy.

**Cara 2 (dari Telegram, tanpa coding):** sebagai admin, ketik di chat:
```
/tambahkata SLA | SOP | Service Level Agreement; batas waktu maksimal penanganan.
```

---

## 🎮 Perintah dalam game
| Perintah | Fungsi |
|----------|--------|
| `/mulai [jumlah]` | Mulai sesi (default 10 soal) |
| `/petunjuk` | Petunjuk (poin berkurang) |
| `/lewati` | Lewati soal ini |
| `/skor` | Papan peringkat grup |
| `/stop` | Hentikan sesi |
| `/help` | Bantuan |

---

## 💡 Cara kerja
1. Bot acak huruf sebuah istilah → contoh: `R E G N E I K N`
2. Member tebak dengan mengetik langsung di grup.
3. Yang **pertama** benar dapat poin, lalu bot **ungkap arti/SOP** istilah itu.
4. Poin berkurang jika memakai petunjuk. Papan peringkat tersimpan otomatis.

---

## 🛠️ Tes lokal dulu (opsional)
```bash
npm install
BOT_TOKEN=token_anda npm start
```
