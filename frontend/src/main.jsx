import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Activity, ArrowDownRight, ArrowRight, Bell, BookOpen, CalendarDays, Check,
  ChevronDown, ChevronLeft, ChevronRight, Clock3, CloudDownload, FileText,
  GraduationCap, Home, LogOut, Menu, Search, Settings2, ShieldCheck,
  Sparkles, UserRound, Users, X, ClipboardList, BookMarked, RefreshCw
} from 'lucide-react';
import './style.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000';
const demo = {
  student: { name: 'Mahasiswa Demo', nim: '25XXXXXXXX', program: 'Sistem Informasi', semester: 'Semester 3' },
  tasks: [
    { id: 1, title: 'Analisis Kebutuhan Sistem', course: 'Analisis dan Perancangan Sistem Informasi', due: '12 Des 2026', status: 'Belum dikumpulkan', tone: 'warning' },
    { id: 2, title: 'Latihan Query Database', course: 'Basis Data', due: '14 Des 2026', status: 'Sudah dikumpulkan', tone: 'success' },
    { id: 3, title: 'Evaluasi Antarmuka', course: 'Interaksi Manusia dan Komputer', due: '17 Des 2026', status: 'Belum dikumpulkan', tone: 'warning' }
  ],
  schedule: [
    { time: '08.00 — 09.40', course: 'Bahasa Indonesia', room: 'R.205', lecturer: 'Nofia Angela', day: 'Rabu' },
    { time: '13.00 — 15.30', course: 'Interaksi Manusia dan Komputer', room: 'R.404', lecturer: 'Nadya Safitri', day: 'Rabu' }
  ],
  calendar: [
    { date: '10 Des 2026', title: 'Perkuliahan Pertemuan 12', detail: 'Semester Ganjil 2026/2027', status: 'Berlangsung' },
    { date: '18 Des 2026', title: 'Batas Akhir Perkuliahan', detail: 'Semester Ganjil 2026/2027', status: 'Belum Mulai' },
    { date: '05 Jan 2027', title: 'Ujian Akhir Semester', detail: 'Jadwal mengikuti program studi', status: 'Belum Mulai' }
  ],
  announcements: [
    { category: 'Akademik', date: '08 Des 2026', audience: 'Seluruh Mahasiswa', title: 'Jatuh Tempo Uang Kuliah Bulan Desember 2026', desc: 'Perhatikan batas waktu pembayaran uang kuliah sesuai ketentuan yang berlaku.' },
    { category: 'Ujian', date: '07 Des 2026', audience: 'Mahasiswa terkait', title: '[Susulan Ujian] UTS Semester Ganjil TA 2026/2027', desc: 'Informasi pelaksanaan ujian susulan untuk mahasiswa yang memenuhi persyaratan.' },
    { category: 'Informasi', date: '04 Des 2026', audience: 'Mahasiswa FEB', title: 'Daftar Dosen Pembimbing Magang', desc: 'Daftar dosen pembimbing magang tahun akademik 2026/2027.' }
  ],
  materials: [
    { course: 'Basis Data', title: 'Materi Pertemuan 10 — Normalisasi', type: 'PDF', date: '08 Des 2026' },
    { course: 'Interaksi Manusia dan Komputer', title: 'Prinsip Desain Antarmuka', type: 'PDF', date: '06 Des 2026' },
    { course: 'Pemrograman Berorientasi Objek', title: 'Inheritance dan Polymorphism', type: 'PPT', date: '02 Des 2026' }
  ],
  exams: [
    { title: 'Ujian Akhir Semester', course: 'Basis Data', date: '05 Jan 2027', status: 'Jadwal sementara' },
    { title: 'Ujian Akhir Semester', course: 'Interaksi Manusia dan Komputer', date: '07 Jan 2027', status: 'Jadwal sementara' }
  ],
  attendance: [
    { lecturer: 'Nofia Angela', nidn: '—', course: 'Bahasa Indonesia · SI25A', time: '08.00 — 09.40', room: 'R.205', status: 'Belum Absen' },
    { lecturer: 'Nadya Safitri', nidn: '—', course: 'IMK · SI25A', time: '13.00 — 15.30', room: 'R.404', status: 'Hadir' }
  ]
};
const nav = [
  { id: 'overview', label: 'Ringkasan', icon: Home },
  { id: 'schedule', label: 'Jadwal Kuliah', icon: CalendarDays },
  { id: 'tasks', label: 'Daftar Tugas', icon: ClipboardList },
  { id: 'materials', label: 'Materi', icon: BookOpen },
  { id: 'exams', label: 'Ujian', icon: FileText },
  { id: 'calendar', label: 'Kalender Akademik', icon: CalendarDays },
  { id: 'announcements', label: 'Pengumuman', icon: Bell },
  { id: 'attendance', label: 'Kehadiran Dosen', icon: Users }
];
const pageTitles = { overview: 'Ringkasan Akademik', schedule: 'Jadwal Kuliah', tasks: 'Daftar Tugas', materials: 'Materi Perkuliahan', exams: 'Jadwal Ujian', calendar: 'Kalender Akademik', announcements: 'Papan Pengumuman', attendance: 'Kehadiran Dosen' };

function App() {
  const [logged, setLogged] = useState(false);
  const [student, setStudent] = useState(demo.student);
  const [page, setPage] = useState('overview');
  const [nim, setNim] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState('Belum ada sinkronisasi');
  const [query, setQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => { if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {}); }, []);
  const filteredTasks = useMemo(() => demo.tasks.filter(x => `${x.title} ${x.course} ${x.status}`.toLowerCase().includes(query.toLowerCase())), [query]);

  async function login(e) {
    e.preventDefault();
    setError('Login eCampus belum diaktifkan. Untuk saat ini, gunakan dashboard contoh. Jangan masukkan password eCampus sampai integrasi login server selesai diuji.');
  }
  function demoLogin() { setStudent(demo.student); setLogged(true); setPage('overview'); setError(''); }
  async function syncData() {
    setNotice('Sinkronisasi belum aktif. Dashboard ini masih menggunakan data contoh, belum terhubung ke akun eCampus.');
  }
  const selectPage = id => { setPage(id); setMobileOpen(false); setQuery(''); };

  if (!logged) return <Login nim={nim} setNim={setNim} password={password} setPassword={setPassword} showPassword={showPassword} setShowPassword={setShowPassword} loading={loading} error={error} login={login} demoLogin={demoLogin} />;

  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
      <div className="brand"><div className="brand-mark">B</div><div><strong>biu<span>.</span>campus</strong><small>STUDENT DASHBOARD</small></div><button className="icon-btn close-menu" onClick={() => setMobileOpen(false)}><X size={18}/></button></div>
      <div className="side-label">MENU UTAMA</div>
      <nav>{nav.map(item => <button key={item.id} className={`nav-item ${page === item.id ? 'active' : ''}`} onClick={() => selectPage(item.id)}><item.icon size={18}/><span>{item.label}</span>{item.id === 'tasks' && <i className="nav-count">2</i>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="sync-card"><div className="sync-icon"><ShieldCheck size={17}/></div><div><b>Mode preview</b><small>Data ilustrasi, bukan data asli</small></div></div><button className="profile-mini" onClick={() => setNotice('Pengaturan akun akan tersedia setelah autentikasi backend aktif.')}><div className="avatar">{student.name.slice(0,1).toUpperCase()}</div><div className="profile-copy"><b>{student.name}</b><small>{student.nim}</small></div><ChevronDown size={16}/></button></div>
    </aside>
    {mobileOpen && <div className="scrim" onClick={() => setMobileOpen(false)} />}
    <main className="main-area">
      <header className="topbar"><div className="top-left"><button className="icon-btn menu-btn" onClick={() => setMobileOpen(true)}><Menu size={20}/></button><div className="breadcrumbs">Workspace <span>/</span> <b>{pageTitles[page]}</b></div></div><div className="top-actions"><div className="connection"><span className="dot"/> Data Contoh</div><button className="icon-btn" onClick={() => setNotice('Belum ada notifikasi baru.')} aria-label="Notifikasi"><Bell size={18}/></button><div className="top-avatar">{student.name.slice(0,1).toUpperCase()}</div></div></header>
      <div className="content-wrap">
        <div className="page-heading"><div><div className="eyebrow">STUDENT PORTAL <span>•</span> 2026/2027</div><h1>{pageTitles[page]}</h1><p>Satu tempat untuk memantau aktivitas akademikmu.</p></div><button className="sync-button" onClick={syncData} disabled={syncing}><RefreshCw size={16} className={syncing ? 'spin' : ''}/>{syncing ? 'Menyinkronkan' : 'Sinkronkan data'}</button></div>
        {notice && <div className="notice"><span>{notice}</span><button onClick={() => setNotice('')}><X size={15}/></button></div>}
        {page === 'overview' && <Overview student={student} setPage={selectPage} lastSync={lastSync}/>}
        {page === 'schedule' && <Schedule/>}
        {page === 'tasks' && <Tasks query={query} setQuery={setQuery} tasks={filteredTasks}/>}
        {page === 'materials' && <Materials/>}
        {page === 'exams' && <Exams/>}
        {page === 'calendar' && <Calendar/>}
        {page === 'announcements' && <Announcements/>}
        {page === 'attendance' && <Attendance/>}
        <footer className="footer"><span>BIU Campus <b>·</b> Bina Insani University</span><span>Terakhir diperbarui: {lastSync}</span></footer>
      </div>
    </main>
  </div>;
}

function Login({ nim, setNim, password, setPassword, showPassword, setShowPassword, loading, error, login, demoLogin }) {
  return <div className="login-page"><div className="login-glow glow-one"/><div className="login-glow glow-two"/><div className="login-brand"><div className="brand-mark">B</div><div><strong>biu<span>.</span>campus</strong><small>STUDENT DASHBOARD</small></div></div><div className="login-layout"><div className="login-copy"><div className="pill"><Sparkles size={14}/> YOUR CAMPUS, SIMPLIFIED</div><h1>Everything academic.<br/><em>One clear view.</em></h1><p>Temukan jadwal, tugas, materi, dan informasi kampus dalam satu dashboard yang lebih sederhana.</p><div className="login-features"><div><CalendarDays/><span>Jadwal & kalender akademik</span></div><div><ClipboardList/><span>Pantau tugas dan status upload</span></div><div><Bell/><span>Pengumuman kampus terpusat</span></div></div></div><div className="login-card"><div className="login-card-head"><div className="login-icon"><GraduationCap size={23}/></div><div><h2>Selamat datang</h2><p>Masuk menggunakan akun eCampus kamu.</p></div></div><form onSubmit={login}><label htmlFor="nim">NIM</label><div className="field"><UserRound size={17}/><input id="nim" value={nim} onChange={e => setNim(e.target.value)} placeholder="Belum tersedia" autoComplete="off" disabled/></div><label htmlFor="password">Password eCampus</label><div className="field"><ShieldCheck size={17}/><input id="password" type="password" value="" placeholder="Belum tersedia" autoComplete="off" disabled/></div>{error && <div className="error-text">{error}</div>}<button className="login-submit" type="button" disabled title="Integrasi login belum aktif">Login eCampus belum aktif</button></form><div className="login-divider"><span>atau</span></div><button className="demo-button" onClick={demoLogin}>Jelajahi dashboard contoh <ArrowRight size={15}/></button><div className="secure-note"><ShieldCheck size={14}/> Kolom login dinonaktifkan. Gunakan dashboard contoh sampai integrasi server selesai diuji.</div></div></div><div className="login-bottom"><span>© 2026 BIU Campus</span><span>Unofficial student companion · Not affiliated with eCampus</span></div></div>;
}
function SectionHead({ title, sub, action }) { return <div className="section-head"><div><h2>{title}</h2>{sub && <p>{sub}</p>}</div>{action}</div>; }
function Overview({ student, setPage, lastSync }) {
  return <>
    <section className="welcome-card"><div className="welcome-orb orb-a"/><div className="welcome-orb orb-b"/><div className="welcome-content"><div className="welcome-tag"><Sparkles size={13}/> BIU STUDENT SPACE</div><h2>Halo, {student.name.split(' ')[0]}.</h2><p>Siap menjalani hari produktif? Ini ringkasan aktivitas akademikmu.</p><div className="welcome-meta"><span><GraduationCap size={15}/> {student.program}</span><i/><span>{student.semester}</span></div></div><div className="welcome-art"><div className="art-circle"><BookOpen size={39}/></div><div className="art-float float-one"><Check size={15}/></div><div className="art-float float-two"><CalendarDays size={17}/></div></div></section>
    <div className="stat-grid"><Stat icon={ClipboardList} label="Tugas aktif" value="2" note="Perlu diperhatikan" tone="mint"/><Stat icon={CalendarDays} label="Jadwal hari ini" value="2" note="2 sesi perkuliahan" tone="blue"/><Stat icon={BookMarked} label="Materi tersedia" value="3" note="Materi terbaru" tone="orange"/><Stat icon={Activity} label="Kehadiran dosen" value="1/2" note="Berdasarkan preview" tone="purple"/></div>
    <div className="dashboard-grid"><div className="panel"><SectionHead title="Jadwal hari ini" sub="Rabu, 09 Desember 2026" action={<button className="text-action" onClick={() => setPage('schedule')}>Lihat semua <ArrowRight size={14}/></button>}/><div className="schedule-list">{demo.schedule.map((s,i)=><div className="schedule-row" key={i}><div className="time-col">{s.time.split(' — ')[0]}<small>{s.time.split(' — ')[1]}</small></div><div className={`schedule-marker marker-${i}`}/><div className="schedule-info"><b>{s.course}</b><small>{s.lecturer} · {s.room}</small></div><span className="class-tag">KULIAH</span></div>)}</div></div>
    <div className="panel"><SectionHead title="Tugas mendatang" sub="Pantau tenggat pengumpulan" action={<button className="text-action" onClick={() => setPage('tasks')}>Semua tugas <ArrowRight size={14}/></button>}/>{demo.tasks.slice(0,2).map(t=><div className="task-mini" key={t.id}><div className="task-file"><FileText size={18}/></div><div className="task-mini-copy"><b>{t.title}</b><small>{t.course}</small><span className={`status ${t.tone}`}>{t.status}</span></div><div className="task-due"><small>TENGGAT</small><b>{t.due}</b></div></div>)}</div>
    <div className="panel announcement-panel"><SectionHead title="Pengumuman terbaru" sub="Informasi dari kampus" action={<button className="text-action" onClick={() => setPage('announcements')}>Lihat semua <ArrowRight size={14}/></button>}/>{demo.announcements.slice(0,2).map((a,i)=><div className="announcement-row" key={i}><div className="announcement-date"><b>{a.date.split(' ')[0]}</b><small>{a.date.split(' ')[1].slice(0,3)}</small></div><div><span className="category-label">{a.category}</span><b>{a.title}</b><small>{a.desc}</small></div><ChevronRight size={16}/></div>)}</div>
    <div className="panel quick-panel"><SectionHead title="Akses cepat" sub="Menu yang sering digunakan"/><div className="quick-grid">{nav.slice(1,5).map(n=><button key={n.id} onClick={() => setPage(n.id)}><span><n.icon size={19}/></span><b>{n.label}</b><ArrowDownRight size={15}/></button>)}</div><div className="sync-foot"><CloudDownload size={15}/> Sinkronisasi terakhir: {lastSync}</div></div></div>
  </>;
}
function Stat({ icon: Icon, label, value, note, tone }) { return <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={19}/></div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-note">{note}</div></div>; }
function Table({ headers, rows }) { return <div className="table-wrap"><table><thead><tr>{headers.map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{rows}</tbody></table></div>; }
function Schedule() { return <div className="panel page-panel"><SectionHead title="Jadwal perkuliahan" sub="Jadwal contoh untuk tampilan awal."/><div className="day-switch"><button className="day-active">Rabu, 09 Des</button><button>Kamis, 10 Des</button><button>Jumat, 11 Des</button></div><div className="schedule-list large">{demo.schedule.map((s,i)=><div className="schedule-row" key={i}><div className="time-col">{s.time.split(' — ')[0]}<small>{s.time.split(' — ')[1]}</small></div><div className={`schedule-marker marker-${i}`}/><div className="schedule-info"><b>{s.course}</b><small>{s.lecturer}</small><small><span className="inline-icon"><Home size={12}/>{s.room}</span></small></div><span className="class-tag">SI25A</span></div>)}</div><div className="info-note">Jadwal di atas merupakan data preview, belum diambil langsung dari akun eCampus.</div></div>; }
function Tasks({ query, setQuery, tasks }) { return <div className="panel page-panel"><SectionHead title="Daftar tugas" sub="Pantau status pengumpulan dan tenggat tugas."/><div className="toolbar"><div className="search-box"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Cari tugas atau mata kuliah..."/></div><span className="result-count">{tasks.length} tugas</span></div><Table headers={['TUGAS','MATA KULIAH','TENGGAT','STATUS']} rows={tasks.map(t=><tr key={t.id}><td><b>{t.title}</b></td><td>{t.course}</td><td>{t.due}</td><td><span className={`status ${t.tone}`}>{t.status}</span></td></tr>)}/><div className="info-note">Status upload harus diverifikasi melalui hasil scraping eCampus. Jangan gunakan data preview sebagai status tugas sebenarnya.</div></div>; }
function Materials() { return <div className="panel page-panel"><SectionHead title="Materi perkuliahan" sub="Kumpulan materi yang dibagikan dosen."/><div className="material-grid">{demo.materials.map((m,i)=><div className="material-card" key={i}><div className="material-icon"><BookOpen size={21}/></div><span className="file-type">{m.type}</span><h3>{m.title}</h3><p>{m.course}</p><div className="material-foot"><span>{m.date}</span><button onClick={()=>alert('Link file akan tersedia setelah scraper materi terhubung.')}>Detail <ArrowRight size={14}/></button></div></div>)}</div><div className="info-note">Link unduhan dan file asli akan ditampilkan setelah struktur halaman materi berhasil dipetakan.</div></div>; }
function Exams() { return <div className="panel page-panel"><SectionHead title="Jadwal ujian" sub="Informasi ujian tengah dan akhir semester."/><div className="exam-list">{demo.exams.map((e,i)=><div className="exam-row" key={i}><div className="exam-date"><CalendarDays size={19}/><b>{e.date}</b></div><div className="exam-copy"><b>{e.title}</b><small>{e.course}</small></div><span className="status neutral">{e.status}</span></div>)}</div><div className="info-note">Jadwal ujian ini hanya contoh tampilan, bukan jadwal resmi.</div></div>; }
function Calendar() { return <div className="panel page-panel"><SectionHead title="Kalender akademik" sub="Daftar kegiatan akademik dan status pelaksanaannya."/><div className="calendar-list">{demo.calendar.map((c,i)=><div className="calendar-row" key={i}><div className="calendar-date"><CalendarDays size={17}/><b>{c.date}</b></div><div className="calendar-copy"><b>{c.title}</b><small>{c.detail}</small></div><span className={`status ${c.status==='Berlangsung'?'info':c.status==='Belum Mulai'?'warning':'success'}`}>{c.status}</span></div>)}</div><div className="info-note">Implementasi scraper akan membaca seluruh halaman kalender akademik, bukan hanya halaman pertama.</div></div>; }
function Announcements() { return <div className="announcement-stack">{demo.announcements.map((a,i)=><article className="panel announcement-card" key={i}><div className="announcement-meta"><span className="category-label">{a.category}</span><span>{a.date}</span><span>{a.audience}</span></div><h3>{a.title}</h3><p>{a.desc}</p><button className="text-action" onClick={()=>alert('Konten lengkap akan tersedia setelah detail pengumuman berhasil di-scrape.')}>Baca pengumuman <ArrowRight size={14}/></button></article>)}<div className="info-note">Scraper final perlu membuka detail setiap pengumuman dan menelusuri pagination sampai selesai.</div></div>; }
function Attendance() { return <div className="panel page-panel"><SectionHead title="Kehadiran dosen" sub="Informasi kehadiran dosen berdasarkan jadwal harian."/><div className="attendance-summary"><div><span>Total kelas</span><b>2</b></div><div><span>Sudah hadir</span><b>1</b></div><div><span>Belum absen</span><b>1</b></div></div><div className="attendance-list">{demo.attendance.map((a,i)=><div className="attendance-row" key={i}><div className="lecturer-avatar">{a.lecturer.split(' ').map(x=>x[0]).join('').slice(0,2)}</div><div className="attendance-copy"><b>{a.lecturer}</b><small>{a.course}</small><small>{a.time} · {a.room}</small></div><span className={`status ${a.status==='Hadir'?'success':'warning'}`}>{a.status}</span></div>)}</div><div className="info-note">Tampilan mengikuti elemen kehadiran dosen yang sudah dipetakan dari HTML. Data di sini masih contoh.</div></div>; }

createRoot(document.getElementById('root')).render(<App/>);
