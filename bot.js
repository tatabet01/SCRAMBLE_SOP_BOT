/***********************************************************************
 *  BOT SCRAMBLE EDUKASI — Tebak Istilah Operasional / SOP
 *  Runtime : Node.js (node-telegram-bot-api, mode long-polling)
 *  Hosting : Railway (always-on service, real-time)
 *
 *  ENV yang dibutuhkan:
 *    BOT_TOKEN  (wajib)  - token dari @BotFather
 *    ADMIN_ID   (opsional) - user id admin untuk /tambahkata
 *    DATA_DIR   (opsional) - folder simpan skor (default ./data)
 *                            Untuk skor permanen: mount Railway Volume,
 *                            set DATA_DIR=/data
 ***********************************************************************/

const TelegramBot = require('node-telegram-bot-api');
const fs   = require('fs');
const path = require('path');
let   WORDS = require('./words');

const TOKEN    = process.env.BOT_TOKEN;
const ADMIN_ID = Number(process.env.ADMIN_ID || 0);
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');

if (!TOKEN) { console.error('❌ BOT_TOKEN belum di-set di Railway Variables.'); process.exit(1); }

fs.mkdirSync(DATA_DIR, { recursive: true });
const SCORE_FILE = path.join(DATA_DIR, 'scores.json');
const WORD_FILE  = path.join(DATA_DIR, 'words_extra.json');

const DEFAULT_RONDE = 10;
const POIN_DASAR    = 10;
const PENALTI_HINT  = 3;
const POIN_MIN      = 3;

// ---- muat kata tambahan (yang dibuat via /tambahkata) ----
try {
  const extra = JSON.parse(fs.readFileSync(WORD_FILE, 'utf8'));
  if (Array.isArray(extra)) WORDS = WORDS.concat(extra);
} catch (e) { /* belum ada, abaikan */ }

// ---- state ----
const games = {};                 // chatId -> { daftar, posisi, hint }
let   scores = loadScores();      // { chatId: { userId: { nama, poin } } }

function loadScores() { try { return JSON.parse(fs.readFileSync(SCORE_FILE, 'utf8')); } catch (e) { return {}; } }
function saveScores() { try { fs.writeFileSync(SCORE_FILE, JSON.stringify(scores)); } catch (e) { console.error('saveScores', e); } }
function saveExtraWords(list) { try { fs.writeFileSync(WORD_FILE, JSON.stringify(list)); } catch (e) { console.error('saveWords', e); } }

const bot = new TelegramBot(TOKEN, { polling: true });

bot.setMyCommands([
  { command: 'mulai',    description: 'Mulai sesi scramble (mis. /mulai 10)' },
  { command: 'petunjuk', description: 'Minta petunjuk (kurangi poin)' },
  { command: 'lewati',   description: 'Lewati soal ini' },
  { command: 'skor',     description: 'Papan peringkat grup' },
  { command: 'stop',     description: 'Hentikan sesi' },
  { command: 'help',     description: 'Bantuan' }
]);

console.log('✅ Bot Scramble SOP aktif (long-polling). Pastikan privacy mode = Disable di @BotFather.');

/* =========================  ROUTER  ========================= */
bot.on('message', (msg) => {
  if (!msg.text) return;
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  const nama   = (msg.from.first_name || 'Pemain') +
                 (msg.from.username ? ' (@' + msg.from.username + ')' : '');
  const teks   = msg.text.trim();

  if (teks.charAt(0) === '/') {
    const cmd = teks.split(/\s+/)[0].split('@')[0].toLowerCase();
    const arg = teks.includes(' ') ? teks.substring(teks.indexOf(' ') + 1) : '';
    if (cmd === '/mulai')           cmdMulai(chatId, teks);
    else if (cmd === '/petunjuk')   cmdPetunjuk(chatId);
    else if (cmd === '/lewati')     cmdLewati(chatId);
    else if (cmd === '/skor')       cmdSkor(chatId);
    else if (cmd === '/stop')       cmdStop(chatId);
    else if (cmd === '/tambahkata') cmdTambahKata(chatId, userId, arg);
    else if (cmd === '/help' || cmd === '/start') cmdHelp(chatId);
    return;
  }
  cekJawaban(chatId, userId, nama, teks);
});

bot.on('polling_error', (e) => console.error('polling_error:', e.code || e.message));

/* =========================  PERINTAH  ========================= */
function cmdMulai(chatId, teks) {
  if (games[chatId]) { kirim(chatId, 'Masih ada sesi berjalan. /stop dulu untuk mengakhiri.'); return; }
  const m = teks.match(/\d+/);
  let jumlah = m ? parseInt(m[0], 10) : DEFAULT_RONDE;
  jumlah = Math.max(1, Math.min(jumlah, WORDS.length));

  const idx = WORDS.map((_, i) => i);
  acakArray(idx);
  games[chatId] = { daftar: idx.slice(0, jumlah), posisi: 0, hint: 0 };

  kirim(chatId,
    '🎮 <b>Scramble SOP dimulai!</b>\n' + jumlah + ' soal. Susun huruf jadi istilah yang benar.\n' +
    'Ketik jawaban langsung. /petunjuk bila buntu, /lewati untuk skip.');
  kirimSoal(chatId);
}

function cmdPetunjuk(chatId) {
  const g = games[chatId]; if (!g) return;
  const w = WORDS[g.daftar[g.posisi]];
  g.hint += 1;
  if (g.hint === 1)
    kirim(chatId, '💡 Petunjuk: ' + w.kata.length + ' huruf, diawali <b>' + w.kata.charAt(0) + '</b>. (-' + PENALTI_HINT + ' poin)');
  else
    kirim(chatId, '💡 Petunjuk: <i>' + esc(w.def) + '</i> (-' + PENALTI_HINT + ' poin)');
}

function cmdLewati(chatId) {
  const g = games[chatId]; if (!g) return;
  const w = WORDS[g.daftar[g.posisi]];
  kirim(chatId, '⏭️ Dilewati. Jawaban: <b>' + w.kata + '</b>\n📚 ' + esc(w.def));
  lanjut(chatId);
}

function cmdSkor(chatId) {
  const s = scores[chatId] || {};
  const arr = Object.values(s);
  if (!arr.length) { kirim(chatId, 'Belum ada skor. Ketik /mulai untuk main.'); return; }
  arr.sort((a, b) => b.poin - a.poin);
  const medali = ['🥇', '🥈', '🥉'];
  let out = '🏆 <b>Papan Peringkat</b>\n\n';
  arr.slice(0, 15).forEach((p, i) => {
    out += (medali[i] || (i + 1) + '.') + ' ' + esc(p.nama) + ' — <b>' + p.poin + '</b>\n';
  });
  kirim(chatId, out);
}

function cmdStop(chatId) {
  if (!games[chatId]) { kirim(chatId, 'Tidak ada sesi berjalan.'); return; }
  delete games[chatId];
  kirim(chatId, '🛑 Sesi dihentikan. /skor untuk lihat peringkat.');
}

function cmdTambahKata(chatId, userId, arg) {
  if (ADMIN_ID && userId !== ADMIN_ID) { kirim(chatId, '⚠️ Hanya admin yang dapat menambah kata.'); return; }
  const p = arg.split('|').map(s => s.trim());
  if (p.length < 3 || !p[0]) { kirim(chatId, 'Format: /tambahkata KATA | KATEGORI | DEFINISI'); return; }
  const baru = { kata: p[0].toUpperCase(), kategori: p[1], def: p[2] };
  WORDS.push(baru);
  let extra = [];
  try { extra = JSON.parse(fs.readFileSync(WORD_FILE, 'utf8')); } catch (e) {}
  extra.push(baru);
  saveExtraWords(extra);
  kirim(chatId, '✅ Kata ditambahkan: <b>' + esc(baru.kata) + '</b> (total ' + WORDS.length + ' kata)');
}

function cmdHelp(chatId) {
  kirim(chatId,
    '🤖 <b>Scramble SOP</b> — tebak istilah operasional dari huruf acak.\n\n' +
    '/mulai [jumlah] — mulai sesi (default ' + DEFAULT_RONDE + ')\n' +
    '/petunjuk — petunjuk (kurangi poin)\n' +
    '/lewati — lewati soal\n' +
    '/skor — papan peringkat\n' +
    '/stop — hentikan sesi\n\n' +
    'Yang pertama menjawab benar dapat poin, lalu bot ungkap arti SOP-nya.');
}

/* =========================  GAME INTI  ========================= */
function kirimSoal(chatId) {
  const g = games[chatId];
  const w = WORDS[g.daftar[g.posisi]];
  g.hint = 0;
  kirim(chatId,
    '🔤 Soal ' + (g.posisi + 1) + '/' + g.daftar.length +
    '  •  Kategori: <b>' + esc(w.kategori) + '</b>\n\n' +
    '<code>' + acak(w.kata) + '</code>\n\nSusun jadi istilah yang benar 👇');
}

function cekJawaban(chatId, userId, nama, teks) {
  const g = games[chatId]; if (!g) return;
  const w = WORDS[g.daftar[g.posisi]];
  if (normal(teks) !== normal(w.kata)) return;

  const poin = Math.max(POIN_MIN, POIN_DASAR - g.hint * PENALTI_HINT);
  tambahSkor(chatId, userId, nama, poin);
  kirim(chatId,
    '✅ Benar! ' + esc(nama) + ' <b>+' + poin + '</b> poin\n' +
    'Jawaban: <b>' + w.kata + '</b>\n📚 ' + esc(w.def));
  lanjut(chatId);
}

function lanjut(chatId) {
  const g = games[chatId];
  g.posisi += 1;
  if (g.posisi >= g.daftar.length) {
    delete games[chatId];
    kirim(chatId, '🏁 <b>Sesi selesai!</b> /skor untuk peringkat, atau /mulai lagi.');
  } else {
    kirimSoal(chatId);
  }
}

/* =========================  UTIL  ========================= */
function acak(kata) {
  const arr = kata.split('');
  let hasil, n = 0;
  do {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    hasil = arr.join('');
    n++;
  } while (hasil === kata && n < 12);
  return hasil.split('').join(' ');
}
function acakArray(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
}
function normal(s) { return String(s).toUpperCase().replace(/[^A-Z0-9]/g, ''); }
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

function tambahSkor(chatId, userId, nama, poin) {
  if (!scores[chatId]) scores[chatId] = {};
  if (!scores[chatId][userId]) scores[chatId][userId] = { nama, poin: 0 };
  scores[chatId][userId].nama = nama;
  scores[chatId][userId].poin += poin;
  saveScores();
}

function kirim(chatId, html) {
  bot.sendMessage(chatId, html, { parse_mode: 'HTML', disable_web_page_preview: true })
     .catch(e => console.error('sendMessage', e.message));
}
