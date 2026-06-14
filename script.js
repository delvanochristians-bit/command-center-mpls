// Registrasi PWA Service Worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./service-worker.js')
      .then(reg => console.log('Service Worker Registered.', reg.scope))
      .catch(err => console.log('Service Worker Failed.', err));
  });
}

// FORMAT PENULISAN FORMULA/TANGGAL SECARA MANUAL (Tanpa $)
const CURRENT_APP_TIME = new Date("2026-06-14T16:05:22+07:00"); 

// --- WRAPPER ENKAPSULASI INDEXEDDB (PROMISE BASED) ---
const DB_NAME = 'CommandCenterMPLS_DB';
const DB_VERSION = 1;
let db;

function initDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (e) => {
      db = e.target.result;
      if (!db.objectStoreNames.contains('divisi')) db.createObjectStore('divisi', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('gugus')) db.createObjectStore('gugus', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('tasks')) db.createObjectStore('tasks', { keyPath: 'id', autoIncrement: true });
      if (!db.objectStoreNames.contains('rundown')) db.createObjectStore('rundown', { keyPath: 'id', autoIncrement: true });
      if (!db.objectStoreNames.contains('ekskul')) db.createObjectStore('ekskul', { keyPath: 'id', autoIncrement: true });
      if (!db.objectStoreNames.contains('memo')) db.createObjectStore('memo', { keyPath: 'id', autoIncrement: true });
    };

    request.onsuccess = (e) => {
      db = e.target.result;
      resolve(db);
    };

    request.onerror = (e) => reject(e.target.error);
  });
}

// Fungsi CRUD Generic Objek Store
function getAllData(storeName) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function getDataById(storeName, id) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const request = store.get(id);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function saveData(storeName, data) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const request = store.put(data);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function deleteData(storeName, id) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const request = store.delete(id);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

// --- DATA BAWAAN AWAL (SEED DATA) ---
const SEED_DIVISI = [
  { id: 'konsumsi', name: 'Konsumsi', members: 'Andi, Siti, Rahmat, Bella', note: 'Menangani konsumsi pemateri dan peserta.' },
  { id: 'perlengkapan', name: 'Perlengkapan', members: 'Budi, Joko, Tono, Reza', note: 'Logistik dan perabotan ruang/lapangan.' },
  { id: 'upacara', name: 'Upacara', members: 'Hendra, Eka, Yudi', note: 'Pelaksanaan apel pagi dan pembukaan.' },
  { id: 'dokumentasi', name: 'Dokumentasi', members: 'Rian, Kiki, Amel', note: 'Pengambilan video, foto, dan publikasi feed.' },
  { id: 'acara', name: 'Acara', members: 'Kevin, Laura, Chelsea, Rey', note: 'Mastermind rundown dan koordinasi pemateri.' },
  { id: 'kesekretariatan', name: 'Kesekretariatan', members: 'Novi, Dinda, Fadel', note: 'Surat-menyurat, absensi, dan sertifikat.' },
  { id: 'kerohanian', name: 'Kerohanian', members: 'Ustad, Lukman, Sarah', note: 'Kesiapan tempat ibadah dan pembacaan doa.' },
  { id: 'timekeeper', name: 'Time Keeper', members: 'Devi, Dimas', note: 'Pengontrol ketat durasi sesi acara.' },
  { id: 'kakak_gugus', name: 'Kakak Gugus', members: 'Rani, Rio, Siska, Doni, Elsa, Fajar, Gani', note: 'Pendamping langsung lapangan peserta.' }
];

const SEED_GUGUS = [
  { id: 'gugus_peta', name: 'Peta', pj: 'Kak Rani', note: '', checklist: { 'Atribut Topi Kokoh': true, 'Yel-Yel Hafal': false, 'Buku Panduan Lengkap': true } },
  { id: 'gugus_jungle', name: 'Jungle', pj: 'Kak Rio', note: '', checklist: { 'Atribut Topi Kokoh': true, 'Yel-Yel Hafal': true, 'Buku Panduan Lengkap': true } },
  { id: 'gugus_emerald', name: 'Emerald', pj: 'Kak Siska', note: '', checklist: { 'Atribut Topi Kokoh': false, 'Yel-Yel Hafal': false, 'Buku Panduan Lengkap': true } },
  { id: 'gugus_ocean', name: 'Ocean', pj: 'Kak Doni', note: '', checklist: { 'Atribut Topi Kokoh': true, 'Yel-Yel Hafal': true, 'Buku Panduan Lengkap': false } },
  { id: 'gugus_compass', name: 'Compass', pj: 'Kak Elsa', note: '', checklist: { 'Atribut Topi Kokoh': true, 'Yel-Yel Hafal': false, 'Buku Panduan Lengkap': false } },
  { id: 'gugus_savana', name: 'Savana', pj: 'Kak Fajar', note: '', checklist: { 'Atribut Topi Kokoh': true, 'Yel-Yel Hafal': true, 'Buku Panduan Lengkap': true } },
  { id: 'gugus_kingdom', name: 'Kingdom', pj: 'Kak Gani', note: '', checklist: { 'Atribut Topi Kokoh': false, 'Yel-Yel Hafal': false, 'Buku Panduan Lengkap': false } }
];

const SEED_TASKS = [
  { name: 'Konfirmasi ketersediaan sound system lapangan', divisi: 'perlengkapan', deadline: '2026-06-14T07:00', priority: 'Tinggi', status: 'Belum Dimulai', note: 'Gunakan sound system besar masjid jika inventaris OSIS rusak.' },
  { name: 'Cetak Rundown Final untuk Seluruh Koordinator', divisi: 'kesekretariatan', deadline: '2026-06-14T21:00', priority: 'Sedang', status: 'Proses', note: 'Cetak 15 rangkap lapisi plastik bening.' },
  { name: 'Briefing internal Kamera & Baterai cadangan', divisi: 'dokumentasi', deadline: '2026-06-15T06:00', priority: 'Tinggi', status: 'Belum Dimulai', note: 'Pastikan memory card kosong min 64GB.' },
  { name: 'Pemesanan Nasi Kotak Pemateri & Guru', divisi: 'konsumsi', deadline: '2026-06-14T10:00', priority: 'Tinggi', status: 'Selesai', note: 'DP sudah dibayar 50%.' }
];

const SEED_RUNDOWN = [
  { day: 1, time: '07:00 - 08:00', activity: 'Apel Pembukaan & Penyematan Atribut', pj: 'Divisi Upacara', note: 'MC harus formal. Siapkan teks janji siswa.' },
  { day: 1, time: '08:00 - 09:30', activity: 'Orientasi Visi Misi Sekolah', pj: 'Divisi Acara', note: 'Pemateri Kepala Sekolah. Operator siap slide presentasi.' },
  { day: 2, time: '08:00 - 10:00', activity: 'Materi Wawasan Wiyata Mandala', pj: 'Divisi Acara', note: 'Tempat di Aula Utama.' }
];

const SEED_EKSKUL = [
  { name: 'Paskibra', day: 'Hari ke-4', time: '09:00 - 09:20', tools: 'Tiang bendera portabel, sound system lagu Indonesia Raya', note: 'Durasi maksimal tidak boleh molor lewat dari 20 menit.' },
  { name: 'PMR', day: 'Hari ke-4', time: '09:25 - 09:45', tools: 'Tandu 2 unit, kotak P3K besar, matras demo', note: 'Akan ada skenario simulasi pingsan massal.' }
];

async function seedDatabaseIfEmpty() {
  const checkDiv = await getAllData('divisi');
  if (checkDiv.length === 0) {
    for (let d of SEED_DIVISI) await saveData('divisi', d);
    for (let g of SEED_GUGUS) await saveData('gugus', g);
    for (let t of SEED_TASKS) await saveData('tasks', t);
    for (let r of SEED_RUNDOWN) await saveData('rundown', r);
    for (let e of SEED_EKSKUL) await saveData('ekskul', e);
    console.log("Database awal berhasil disuntikkan secara otomatis.");
  }
}

// --- CORE APP MANAGEMENT STATE ---
let currentActiveDayFilter = 1;

window.addEventListener('DOMContentLoaded', async () => {
  document.getElementById('header-date').innerText = formatIndonesianDate(CURRENT_APP_TIME);
  await initDB();
  await seedDatabaseIfEmpty();
  populateDivisiDropdown();
  renderAllComponents();
});

// --- ROUTING / VIEW SYSTEM ---
function switchView(viewId, element) {
  document.querySelectorAll('.view-section').forEach(sec => sec.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(btn => btn.classList.remove('active'));
  
  document.getElementById(`view-${viewId}`).classList.add('active');
  element.classList.add('active');
  
  renderAllComponents();
}

function switchSubTab(subtabId) {
  document.querySelectorAll('.subtab-content').forEach(sc => sc.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(tb => tb.classList.remove('active'));
  
  document.getElementById(`subtab-${subtabId}`).classList.add('active');
  event.target.classList.add('active');
}

// --- CONTROLLER RENDERING LENGKAP ---
async function renderAllComponents() {
  const tasks = await getAllData('tasks');
  const divisi = await getAllData('divisi');
  const gugus = await getAllData('gugus');
  const rundown = await getAllData('rundown');
  const ekskul = await getAllData('ekskul');
  const memos = await getAllData('memo');

  calculateStatistics(tasks);
  renderDashboard(tasks, rundown);
  renderSmartReminders(tasks);
  renderGlobalTasks(tasks, divisi);
  renderManagementDivisi(divisi, tasks);
  renderManagementGugus(gugus);
  renderManagementRundown(rundown);
  renderManagementEkskul(ekskul);
  renderManagementMemo(memos);
}

// --- STATISTIK & MATRIX DATA ---
function calculateStatistics(tasks) {
  let done = 0, pending = 0, high = 0, late = 0;
  
  tasks.forEach(t => {
    const isDone = t.status === 'Selesai';
    if (isDone) done++; else pending++;
    if (!isDone && t.priority === 'Tinggi') high++;
    
    const deadlineDate = new Date(t.deadline);
    if (!isDone && deadlineDate < CURRENT_APP_TIME) late++;
  });

  document.getElementById('stat-done').innerText = done;
  document.getElementById('stat-pending').innerText = pending;
  document.getElementById('stat-high').innerText = high;
  document.getElementById('stat-late').innerText = late;

  // Notifikasi Titik Merah Pintar di Navigasi Bawah
  const badgeDot = document.getElementById('badge-reminder');
  if (high > 0 || late > 0) {
    badgeDot.style.display = 'block';
  } else {
    badgeDot.style.display = 'none';
  }
}

// --- VIEW COMPONENT 1: DASHBOARD ---
function renderDashboard(tasks, rundown) {
  // Urgent: Belum selesai & prioritas Tinggi ATAU Terlambat
  const urgentTasksContainer = document.getElementById('dashboard-urgent-tasks');
  urgentTasksContainer.innerHTML = '';
  
  const urgentFiltered = tasks.filter(t => t.status !== 'Selesai' && (t.priority === 'Tinggi' || new Date(t.deadline) < CURRENT_APP_TIME));
  
  if (urgentFiltered.length === 0) {
    urgentTasksContainer.innerHTML = `<div class="item-card text-center text-secondary">Aman. Tidak ada urgensi kritis darurat saat ini.</div>`;
  } else {
    urgentFiltered.slice(0, 3).forEach(t => {
      const card = document.createElement('div');
      card.className = 'item-card';
      card.innerHTML = `
        <div class="item-card-header">
          <span class="item-title">${t.name}</span>
          <span class="badge badge-${t.priority.toLowerCase()}">${t.priority}</span>
        </div>
        <div class="item-meta">
          <span><i class="fa-solid fa-users"></i> ${t.divisi.toUpperCase()}</span>
          <span><i class="fa-solid fa-hourglass"></i> ${formatTimeLimit(t.deadline)}</span>
        </div>
      `;
      urgentTasksContainer.appendChild(card);
    });
  }

  // Rundown Hari Ini (Asumsi Hari ke-1 untuk kecocokan Demo data awal)
  const dbRundownContainer = document.getElementById('dashboard-rundown');
  dbRundownContainer.innerHTML = '';
  const day1Rundown = rundown.filter(r => r.day === 1);
  
  if (day1Rundown.length === 0) {
    dbRundownContainer.innerHTML = `<p class="text-secondary">Tidak ada agenda untuk hari ini.</p>`;
  } else {
    day1Rundown.forEach(r => {
      const div = document.createElement('div');
      div.className = 'timeline-node';
      div.innerHTML = `
        <div class="timeline-time">${r.time}</div>
        <div class="item-title">${r.activity}</div>
        <div class="item-meta" style="margin-top:4px;"><span><i class="fa-solid fa-user-shield"></i> PJ: ${r.pj}</span></div>
      `;
      dbRundownContainer.appendChild(div);
    });
  }
}

// --- VIEW COMPONENT 2: PENGINGAT PINTAR (SMART REMINDER) ---
function renderSmartReminders(tasks) {
  const divisiReminders = document.getElementById('smart-divisi-reminders');
  const deadlineTasks = document.getElementById('smart-deadline-tasks');
  
  divisiReminders.innerHTML = '';
  deadlineTasks.innerHTML = '';

  // 1. Logika Pengingat Pintar Divisi Macet
  const incompleteTasks = tasks.filter(t => t.status !== 'Selesai');
  const divMap = {};
  
  incompleteTasks.forEach(t => {
    if (!divMap[t.divisi]) divMap[t.divisi] = [];
    divMap[t.divisi].push(t.name);
  });

  const customPhrases = {
    perlengkapan: "Hubungi Perlengkapan untuk memastikan ketersediaan sarana fisik dan kesiapan aula.",
    dokumentasi: "Hubungi Dokumentasi untuk mengecek baterai kamera, kesiapan alat prapublikasi.",
    acara: "Hubungi Acara untuk mengunci kepastian kehadiran pemateri sesi berikutnya.",
    konsumsi: "Hubungi Konsumsi untuk verifikasi ketepatan jam distribusi makanan.",
    upacara: "Hubungi Divisi Upacara untuk sterilisasi atribut lapangan."
  };

  if (Object.keys(divMap).length === 0) {
    divisiReminders.innerHTML = `<div class="item-card text-center text-success">Semua divisi berjalan lancar tanpa hambatan!</div>`;
  } else {
    Object.keys(divMap).forEach(divKey => {
      const phrase = customPhrases[divKey] || `Hubungi Divisi ${divKey.toUpperCase()} untuk menyelesaikan target: "${divMap[divKey][0]}".`;
      const divCard = document.createElement('div');
      divCard.className = 'item-card';
      divCard.style.borderLeft = '4px solid var(--warning)';
      divCard.innerHTML = `
        <div style="font-weight:600; margin-bottom:4px;" class="text-warning"><i class="fa-solid fa-comment-medical"></i> Tindakan Ketua OSIS:</div>
        <p style="font-size:13px; line-height:1.4;">${phrase}</p>
        <div class="mt-2 text-secondary" style="font-size:11px;">Beban macet: ${divMap[divKey].length} tugas belum selesai.</div>
      `;
      divisiReminders.appendChild(divCard);
    });
  }

  // 2. Batas Deadline Dekat (< 24 Jam Dari Sekarang)
  const nearDeadlines = incompleteTasks.filter(t => {
    const diff = new Date(t.deadline) - CURRENT_APP_TIME;
    return diff > 0 && diff <= 24 * 60 * 60 * 1000; 
  });

  if (nearDeadlines.length === 0) {
    deadlineTasks.innerHTML = `<div class="item-card text-center text-secondary">Tidak ada tugas kritis yang kedaluwarsa dalam 24 jam ke depan.</div>`;
  } else {
    nearDeadlines.forEach(t => {
      const card = document.createElement('div');
      card.className = 'item-card';
      card.innerHTML = `
        <div class="item-card-header">
          <span class="item-title" class="text-danger">${t.name}</span>
          <span class="badge badge-high">Kritis 24 Jam</span>
        </div>
        <div class="item-meta">
          <span><i class="fa-solid fa-clock text-danger"></i> Batas: ${formatTimeLimit(t.deadline)}</span>
          <span><i class="fa-solid fa-users"></i> Pelaksana: ${t.divisi.toUpperCase()}</span>
        </div>
      `;
      deadlineTasks.appendChild(card);
    });
  }
}

// --- VIEW COMPONENT 3: MATRIX SEMUA TUGAS (GLOBAL) ---
function renderGlobalTasks(tasks, divisi) {
  const listContainer = document.getElementById('global-task-list');
  listContainer.innerHTML = '';

  if (tasks.length === 0) {
    listContainer.innerHTML = `<div class="item-card text-center text-secondary">Database tugas kosong.</div>`;
    return;
  }

  tasks.forEach(t => {
    const card = document.createElement('div');
    card.className = 'item-card';
    
    let statusBadgeColor = 'unstarted';
    if(t.status === 'Proses') statusBadgeColor = 'progress';
    if(t.status === 'Selesai') statusBadgeColor = 'done';

    card.innerHTML = `
      <div class="item-card-header">
        <div>
          <span class="item-title">${t.name}</span>
          <div class="mt-1">
            <span class="badge badge-${t.priority.toLowerCase()}">Prioritas: ${t.priority}</span>
            <span class="badge badge-status-${statusBadgeColor}">${t.status}</span>
          </div>
        </div>
      </div>
      <div class="item-meta">
        <span><i class="fa-solid fa-users"></i> Divisi: ${t.divisi.toUpperCase()}</span>
        <span><i class="fa-solid fa-calendar-day"></i> Limit: ${t.deadline.replace('T',' ')}</span>
      </div>
      ${t.note ? `<div class="item-note">${t.note}</div>` : ''}
      <div class="task-actions">
        <button class="btn btn-xs btn-secondary" onclick="updateTaskStatus(${t.id}, 'Belum Dimulai')">Belum Dimulai</button>
        <button class="btn btn-xs btn-primary" onclick="updateTaskStatus(${t.id}, 'Proses')">Proses</button>
        <button class="btn btn-xs btn-success" onclick="updateTaskStatus(${t.id}, 'Selesai')"><i class="fa-solid fa-check"></i> Selesai</button>
        <button class="btn btn-xs btn-danger" onclick="deleteTaskItem(${t.id})" style="margin-left:auto;"><i class="fa-solid fa-trash"></i></button>
      </div>
    `;
    listContainer.appendChild(card);
  });
}

async function updateTaskStatus(id, newStatus) {
  const task = await getDataById('tasks', id);
  task.status = newStatus;
  await saveData('tasks', task);
  renderAllComponents();
}

async function deleteTaskItem(id) {
  if (confirm("Hapus penugasan operasional ini dari sistem?")) {
    await deleteData('tasks', id);
    renderAllComponents();
  }
}

// --- SUBTAB COMPONENT: MANAJEMEN DIVISI ---
function renderManagementDivisi(divisi, tasks) {
  const container = document.getElementById('divisi-list');
  container.innerHTML = '';

  divisi.forEach(d => {
    const divTasks = tasks.filter(t => t.divisi === d.id);
    const uncompleted = divTasks.filter(t => t.status !== 'Selesai').length;

    const divCard = document.createElement('div');
    divCard.className = 'grid-card';
    divCard.onclick = () => openDivisiDetailModal(d.id);
    divCard.innerHTML = `
      <h4>${d.name}</h4>
      <p class="text-secondary">${uncompleted} Tugas Tertunda</p>
      <span class="badge ${uncompleted > 0 ? 'badge-high' : 'badge-status-done'}" style="margin-top:6px; display:inline-block;">
        ${uncompleted > 0 ? 'Butuh Cek' : 'Clear'}
      </span>
    `;
    container.appendChild(divCard);
  });
}

async function openDivisiDetailModal(divId) {
  const divData = await getDataById('divisi', divId);
  const allTasks = await getAllData('tasks');
  const divTasks = allTasks.filter(t => t.divisi === divId);

  document.getElementById('modal-divisi-title').innerText = `Divisi ${divData.name}`;
  document.getElementById('modal-divisi-members').innerText = divData.members;

  const taskListContainer = document.getElementById('modal-divisi-tasks');
  taskListContainer.innerHTML = '';

  if (divTasks.length === 0) {
    taskListContainer.innerHTML = `<p class="text-secondary">Belum ada tugas.</p>`;
  } else {
    divTasks.forEach(t => {
      const item = document.createElement('div');
      item.className = 'check-item';
      item.style.justifyContent = 'space-between';
      item.innerHTML = `
        <div>
          <span style="font-weight:600; font-size:12px; ${t.status==='Selesai'?'text-decoration:line-through;color:gray;':''}">${t.name}</span>
          <br><small class="text-secondary">Prioritas: ${t.priority} | Status: ${t.status}</small>
        </div>
      `;
      taskListContainer.appendChild(item);
    });
  }
  openModal('modal-divisi');
}

// --- SUBTAB COMPONENT: MANAJEMEN GUGUS ---
function renderManagementGugus(gugus) {
  const container = document.getElementById('gugus-list');
  container.innerHTML = '';

  gugus.forEach(g => {
    const keys = Object.keys(g.checklist);
    const completedCount = keys.filter(k => g.checklist[k] === true).length;
    
    const card = document.createElement('div');
    card.className = 'grid-card';
    card.onclick = () => openGugusDetailModal(g.id);
    card.innerHTML = `
      <h4>Gugus ${g.name}</h4>
      <p style="font-size:11px;">Pendamping: ${g.pj}</p>
      <div style="font-size:10px; color:var(--text-secondary); margin-top:4px;">Ready: ${completedCount}/${keys.length} Atribut</div>
    `;
    container.appendChild(card);
  });
}

async function openGugusDetailModal(gugusId) {
  const g = await getDataById('gugus', gugusId);
  document.getElementById('modal-gugus-title').innerText = `Gugus ${g.name}`;
  document.getElementById('modal-gugus-pj').innerText = g.pj;
  document.getElementById('modal-gugus-note').value = g.note || '';

  const chkContainer = document.getElementById('modal-gugus-checklist');
  chkContainer.innerHTML = '';

  Object.keys(g.checklist).forEach(key => {
    const item = document.createElement('div');
    item.className = 'check-item';
    item.innerHTML = `
      <input type="checkbox" id="chk-${key}" ${g.checklist[key] ? 'checked' : ''}>
      <label for="chk-${key}" style="color:white; font-size:13px;">${key}</label>
    `;
    chkContainer.appendChild(item);
  });

  document.getElementById('btn-save-gugus').onclick = async () => {
    const updatedChecklist = {};
    Object.keys(g.checklist).forEach(key => {
      updatedChecklist[key] = document.getElementById(`chk-${key}`).checked;
    });
    g.checklist = updatedChecklist;
    g.note = document.getElementById('modal-gugus-note').value;
    
    await saveData('gugus', g);
    closeModal('modal-gugus');
    renderAllComponents();
  };

  openModal('modal-gugus');
}

// --- SUBTAB COMPONENT: RUNDOWN SYSTEM ---
function renderManagementRundown(rundown) {
  const container = document.getElementById('master-rundown-list');
  container.innerHTML = '';

  const filtered = rundown.filter(r => r.day === currentActiveDayFilter);

  if (filtered.length === 0) {
    container.innerHTML = `<p class="text-secondary text-center py-3">Belum ada agenda terisi untuk Hari ke-${currentActiveDayFilter}.</p>`;
    return;
  }

  // Pengurutan berdasarkan teks jam secara alfabetis sederhana
  filtered.sort((a, b) => a.time.localeCompare(b.time));

  filtered.forEach(r => {
    const node = document.createElement('div');
    node.className = 'timeline-node';
    node.innerHTML = `
      <div class="item-card-header">
        <span class="timeline-time"><i class="fa-solid fa-clock"></i> ${r.time}</span>
        <button class="btn btn-xs btn-danger" onclick="deleteRundownItem(${r.id})"><i class="fa-solid fa-trash"></i></button>
      </div>
      <div class="item-title">${r.activity}</div>
      <div class="item-meta" style="margin: 4px 0;">
        <span><i class="fa-solid fa-user-tie"></i> PJ Sesi: <b>${r.pj}</b></span>
      </div>
      ${r.note ? `<div class="item-note" style="margin-bottom:0; font-size:11px;">${r.note}</div>` : ''}
    `;
    container.appendChild(node);
  });
}

function filterRundownDay(dayNum) {
  currentActiveDayFilter = dayNum;
  document.querySelectorAll('.day-btn').forEach((btn, idx) => {
    if(idx === (dayNum - 1)) btn.classList.add('active'); else btn.remove('active');
  });
  // Perbaiki handling kelas aktif manual
  const btns = document.getElementsByClassName('day-btn');
  for(let i=0; i<btns.length; i++){
    btns[i].classList.remove('active');
  }
  event.target.classList.add('active');

  getAllData('rundown').then(res => renderManagementRundown(res));
}

async function deleteRundownItem(id) {
  if (confirm("Hapus agenda rundown ini?")) {
    await deleteData('rundown', id);
    renderAllComponents();
  }
}

// --- SUBTAB COMPONENT: EKSKUL ---
function renderManagementEkskul(ekskul) {
  const container = document.getElementById('master-ekskul-list');
  container.innerHTML = '';

  if (ekskul.length === 0) {
    container.innerHTML = `<div class="item-card text-center text-secondary">Belum ada registrasi penampilan ekskul.</div>`;
    return;
  }

  ekskul.forEach(e => {
    const card = document.createElement('div');
    card.className = 'item-card';
    card.innerHTML = `
      <div class="item-card-header">
        <span class="item-title"><i class="fa-solid fa-guitar text-primary"></i> ${e.name}</span>
        <button class="btn btn-xs btn-danger" onclick="deleteEkskulItem(${e.id})"><i class="fa-solid fa-trash"></i></button>
      </div>
      <div class="item-meta">
        <span><i class="fa-solid fa-calendar"></i> ${e.day}</span>
        <span><i class="fa-solid fa-stopwatch"></i> Pukul: ${e.time}</span>
      </div>
      <div class="item-note" style="font-size:11px;">
        <strong>Kebutuhan Alat:</strong> ${e.tools || '-'}<br>
        <strong>Catatan:</strong> ${e.note || '-'}
      </div>
    `;
    container.appendChild(card);
  });
}

async function deleteEkskulItem(id) {
  if (confirm("Hapus data penampilan ekskul ini?")) {
    await deleteData('ekskul', id);
    renderAllComponents();
  }
}

// --- SUBTAB COMPONENT: MEMO CATATAN KETUA ---
function renderManagementMemo(memos) {
  const container = document.getElementById('master-memo-list');
  container.innerHTML = '';

  if (memos.length === 0) {
    container.innerHTML = `<div class="item-card text-center text-secondary">Belum ada memo pribadi ditulis.</div>`;
    return;
  }

  memos.forEach(m => {
    const card = document.createElement('div');
    card.className = 'item-card';
    card.innerHTML = `
      <p style="white-space: pre-wrap; font-size:13px; line-height:1.4; color:#f1f5f9;">${m.content}</p>
      <div class="mt-2 text-secondary" style="font-size:10px; display:flex; justify-content:space-between; align-items:center;">
        <span><i class="fa-solid fa-clock"></i> Log Internal</span>
        <div>
          <button class="btn btn-xs btn-primary" onclick="openEditMemoModal(${m.id})"><i class="fa-solid fa-pen"></i></button>
          <button class="btn btn-xs btn-danger" onclick="deleteMemoItem(${m.id})"><i class="fa-solid fa-trash"></i></button>
        </div>
      </div>
    `;
    container.appendChild(card);
  });
}

async function openEditMemoModal(id) {
  const m = await getDataById('memo', id);
  document.getElementById('memo-id').value = m.id;
  document.getElementById('memo-content').value = m.content;
  document.getElementById('memo-modal-title').innerText = "Edit Memo Strategis";
  openModal('modal-form-memo');
}

async function deleteMemoItem(id) {
  if (confirm("Hapus memo permanen ini?")) {
    await deleteData('memo', id);
    renderAllComponents();
  }
}

// --- LOGIKA FORM HANDLING SUBMISSION ---
async function populateDivisiDropdown() {
  const divs = await getAllData('divisi');
  const select = document.getElementById('task-divisi');
  select.innerHTML = '';
  divs.forEach(d => {
    select.innerHTML += `<option value="${d.id}">${d.name}</option>`;
  });
}

document.getElementById('form-task').onsubmit = async (e) => {
  e.preventDefault();
  const newTask = {
    name: document.getElementById('task-name').value,
    divisi: document.getElementById('task-divisi').value,
    deadline: document.getElementById('task-deadline').value,
    priority: document.getElementById('task-priority').value,
    note: document.getElementById('task-note').value,
    status: 'Belum Dimulai'
  };
  await saveData('tasks', newTask);
  closeModal('modal-form-task');
  document.getElementById('form-task').reset();
  renderAllComponents();
};

document.getElementById('form-rundown').onsubmit = async (e) => {
  e.preventDefault();
  const newRundown = {
    day: parseInt(document.getElementById('rundown-day').value),
    time: document.getElementById('rundown-time').value,
    activity: document.getElementById('rundown-activity').value,
    pj: document.getElementById('rundown-pj').value,
    note: document.getElementById('rundown-note').value
  };
  await saveData('rundown', newRundown);
  closeModal('modal-form-rundown');
  document.getElementById('form-rundown').reset();
  renderAllComponents();
};

document.getElementById('form-ekskul').onsubmit = async (e) => {
  e.preventDefault();
  const newEkskul = {
    name: document.getElementById('ekskul-name').value,
    day: document.getElementById('ekskul-day').value,
    time: document.getElementById('ekskul-time').value,
    tools: document.getElementById('ekskul-tools').value,
    note: document.getElementById('ekskul-note').value
  };
  await saveData('ekskul', newEkskul);
  closeModal('modal-form-ekskul');
  document.getElementById('form-ekskul').reset();
  renderAllComponents();
};

document.getElementById('form-memo').onsubmit = async (e) => {
  e.preventDefault();
  const idVal = document.getElementById('memo-id').value;
  const memoData = {
    content: document.getElementById('memo-content').value
  };
  if (idVal) memoData.id = parseInt(idVal);

  await saveData('memo', memoData);
  closeModal('modal-form-memo');
  document.getElementById('form-memo').reset();
  document.getElementById('memo-id').value = '';
  renderAllComponents();
};

// --- UTiLiTiES WINDOW DIALOG MODAL ---
function openModal(id) { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

function openAddTaskModal() { openModal('modal-form-task'); }
function openAddRundownModal() { openModal('modal-form-rundown'); }
function openAddEkskulModal() { openModal('modal-form-ekskul'); }
function openAddMemoModal() { 
  document.getElementById('memo-id').value = '';
  document.getElementById('form-memo').reset();
  document.getElementById('memo-modal-title').innerText = "Catat Ide/Temuan";
  openModal('modal-form-memo'); 
}

// --- FORMATTER HELPERS ---
function formatIndonesianDate(dateObj) {
  const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  return `${days[dateObj.getDay()]}, ${dateObj.getDate()} ${months[dateObj.getMonth()]} ${dateObj.getFullYear()}`;
}

function formatTimeLimit(isoString) {
  const d = new Date(isoString);
  const diffMs = d - CURRENT_APP_TIME;
  
  if (diffMs < 0) {
    return "Terlambat (" + Math.abs(Math.round(diffMs / (1000 * 60 * 60))) + " jam lalu)";
  }
  
  const diffHours = Math.round(diffMs / (1000 * 60 * 60));
  if (diffHours < 24) {
    return `${diffHours} jam lagi`;
  } else {
    return Math.round(diffHours / 24) + " hari lagi";
  }
}