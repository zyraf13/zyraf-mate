# Zyraf Mate — Chrome Extension

Asisten AI di side panel Chrome. Ngobrol sambil baca web — halaman dibaca otomatis tiap kirim, jadi nggak perlu copy-paste atau ganti tab.

Jalan **lokal** lewat gateway Hermes di PC sendiri (`http://127.0.0.1:8642`). Nggak ada data halaman yang dikirim ke cloud.

![panel](https://img.shields.io/badge/manifest-v3-blue) ![chrome](https://img.shields.io/badge/chrome-114%2B-green)

## Fitur

- **Auto-context** — tiap kirim, isi halaman dibaca ulang otomatis, termasuk teks di dalam iframe same-origin
- **Seleksi** — kirim hanya teks yang kamu blok
- **SS + Vision** — `captureVisibleTab` → data URI → model multimodal. Soal berbentuk gambar kebaca
- **Streaming** — jawaban muncul token per token via SSE
- **Mode chip** — Ringkas · Jelaskan · Jawab soal · Bahas · Terjemahkan
- **Riwayat slim** — gambar & blok konteks lama dibuang otomatis, payload nggak meledak
- **Jalan lokal** — gateway Hermes di `127.0.0.1:8642`, API key format `hs-…`

## Pasang

1. Clone repo
```bash
git clone https://github.com/zyraf13/zyraf-mate.git
```
2. Buka `chrome://extensions` → aktifkan **Developer mode**
3. **Load unpacked** → pilih folder repo
4. Klik ikon extension → side panel terbuka (`Alt+H` buat toggle)
5. Klik ⚙ → tempel API key `hs-…` dari `D:\hermes-home\.env` baris `API_SERVER_KEY=`

## Butuh gateway lokal

Extension ini bukan klien API publik — dia nembak API server Hermes di mesin sendiri:

```bash
hermes gateway status   # pastikan hidup
```

`.env` yang perlu diisi:

```env
API_SERVER_ENABLED=true
API_SERVER_KEY=hs-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
API_SERVER_CORS_ORIGINS=chrome-extension://<extension-id-kamu>
```

`API_SERVER_CORS_ORIGINS` **wajib** diisi origin extension. Kalau kosong, semua request kena `403` sebelum auth — body-nya kosong, jadi susah dilacak.

Extension ID didapat dari `chrome://extensions` setelah load unpacked. Ganti origin di `.env`, lalu restart gateway.

## Struktur

```
manifest.json     MV3; permissions: sidePanel, storage, contextMenus, activeTab, scripting
background.js     service worker — readPage (article/main/iframe), captureTab, context menu
sidepanel.html    UI panel
sidepanel.css     tema dark, teal #22d3ee + gold #facc15, Inter + JetBrains Mono
sidepanel.js      chat, streaming SSE, auto-context, slimHistory, persist/restore
options.html/js   halaman pengaturan (gateway URL, API key, model)
```

## Catatan teknis

- `host_permissions` harus `<all_urls>` (bukan `*://*/*`) — `captureVisibleTab` menolak yang lain
- `activeTab` **tidak** berlaku untuk klik di dalam side panel, jadi permission host harus eksplisit
- Vision lewat `data:image/...` base64; `file_path` dan `file_uri` ditolak gateway
- `captureVisibleTab` cuma ambil viewport kelihatan, bukan full page
- `chrome://`, Web Store, `view-source:` diblokir Chrome permanen

## Lisensi

MIT
