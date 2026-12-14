# BIU Campus PWA

Dashboard akademik pendamping eCampus Universitas Bina Insani. PWA ini dibuat untuk menampilkan informasi akademik dalam antarmuka yang lebih nyaman. eCampus tetap menjadi sumber data utama.

## Status yang perlu dipahami

**Yang sudah disiapkan:**
- Frontend React + Vite dengan layout responsif desktop dan mobile.
- PWA manifest dan service worker agar dapat dipasang dari browser yang mendukung.
- Halaman Ringkasan, Jadwal Kuliah, Daftar Tugas, Materi, Ujian, Kalender Akademik, Pengumuman, dan Kehadiran Dosen.
- Mode dashboard contoh agar UI dapat diperiksa tanpa akun eCampus.
- Backend FastAPI dengan health check.
- Extractor tugas yang diadaptasi dari logika `biu.py` yang sudah diuji.
- Konfigurasi awal deploy Vercel dan Render.

**Belum aktif:**
- Login NIM/password eCampus dari PWA.
- Sesi browser terisolasi untuk setiap mahasiswa.
- Sinkronisasi data asli dan penyimpanan per mahasiswa.
- Scraper untuk menu selain daftar tugas.
- Sinkronisasi terjadwal.

Ini bukan sekadar pengaturan hosting yang belum diisi. Integrasi login eCampus memang belum dapat dibuat secara aman tanpa menguji alur login sebenarnya di browser server. Script `biu.py` yang tersedia masih memakai browser lokal (`headless=False`) dan meminta pengguna login manual, sehingga tidak dapat langsung menjadi endpoint login multi-mahasiswa.

## 1. Lihat UI di komputer Windows

Persyaratan: Node.js versi LTS dan Python 3.12 atau lebih baru.

1. Ekstrak ZIP.
2. Buka folder hasil ekstrak.
3. Klik dua kali `run-frontend-windows.bat`.
4. Buka alamat `http://localhost:5173`.
5. Pilih **Jelajahi dashboard contoh**.

Untuk menjalankan backend lokal juga, klik dua kali `run-backend-windows.bat`. Backend akan tersedia di `http://localhost:8000`, dokumentasi API di `http://localhost:8000/docs`, dan health check di `http://localhost:8000/api/health`.

Alternatif manual frontend:

```bash
cd frontend
npm install
npm run dev
```

Alternatif manual backend:

```bash
cd backend
python -m venv .venv
# Windows PowerShell: .venv\Scripts\Activate.ps1
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

## 2. Deploy frontend ke Vercel

1. Upload/push folder project ini ke repository GitHub.
2. Di Vercel, pilih **Add New Project** dan import repository.
3. Isi **Root Directory** dengan `frontend`.
4. Framework preset: **Vite**.
5. Build command: `npm run build`.
6. Output directory: `dist`.
7. Deploy.

File `frontend/vercel.json` sudah disertakan untuk fallback routing. File `frontend/.env.example` adalah contoh variabel lingkungan; salin menjadi `.env` hanya untuk pengembangan lokal.

## 3. Deploy backend ke Render

1. Buat Web Service baru dari repository yang sama, atau gunakan Blueprint berdasarkan `backend/render.yaml`.
2. Jika membuat Web Service manual, set **Root Directory** ke `backend`.
3. Build command: `pip install -r requirements.txt`.
4. Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`.
5. Tambahkan environment variable `CORS_ORIGINS` dengan URL frontend Vercel yang sebenarnya, misalnya `https://nama-project.vercel.app` (tanpa garis miring di akhir).
6. Setelah deploy, buka `https://URL-BACKEND/api/health`.

Jangan menganggap backend sudah melakukan scraping hanya karena health check menampilkan status `ok`. Health check hanya memastikan API hidup.

## 4. Hubungkan URL API ke Vercel

Setelah backend hidup, buka Project Settings → Environment Variables di Vercel. Tambahkan:

```env
VITE_API_URL=https://URL-BACKEND
```

Ganti dengan URL backend milikmu, lalu lakukan redeploy frontend.

## 5. Struktur penting

```text
frontend/                         React + Vite + PWA
  src/main.jsx                    Tampilan dan navigasi
  src/style.css                   Styling
  public/                         Manifest, ikon, service worker
  vercel.json                     Konfigurasi Vercel
backend/                          API Python
  app/main.py                     FastAPI dan health check
  app/scrapers/task_extractor.py  Extractor tugas dari halaman aktif
  app/scrapers/biu_legacy.py      Arsip script awal
  render.yaml                     Blueprint Render
run-frontend-windows.bat          Jalankan UI lokal
run-backend-windows.bat           Jalankan API lokal
```

## 6. Batasan extractor tugas

`task_extractor.py` hanya mengekstrak kartu tugas dari halaman e-Learning yang sudah terbuka dan terautentikasi. Fungsi ini tidak melakukan login, tidak meluncurkan browser, dan tidak menyimpan data ke database. Tanggal yang ditemukan pada kartu belum tentu tenggat pengumpulan yang sebenarnya; UI harus menampilkan hal tersebut secara hati-hati.

## 7. Pekerjaan sebelum dipakai mahasiswa sungguhan

1. Uji login eCampus di browser server dan pastikan selector serta alur autentikasinya.
2. Rancang sesi browser terisolasi per mahasiswa dan autentikasi PWA sendiri.
3. Simpan data hasil scraping per user di PostgreSQL.
4. Hubungkan extractor tugas ke sesi yang valid.
5. Petakan DOM jadwal, materi, ujian, kalender, pengumuman, dan kehadiran dosen.
6. Tambahkan worker dan interval sinkronisasi dengan pembatasan request.
7. Uji keamanan, logout, kedaluwarsa sesi, dan pemisahan data antarmahasiswa.

**Keamanan:** jangan memasukkan password eCampus ke build/demo ini. Jangan simpan password plaintext atau token sesi di `localStorage`. Pastikan penggunaan otomasi sesuai kebijakan kampus dan ketentuan eCampus.
