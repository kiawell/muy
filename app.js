const STORAGE_KEY = "kenangan_pencak_silat_v1";
const VISITOR_NAME_KEY = "arsip_silat_visitor_name";

const DEFAULT_MEMORIES = [
  {
    id: "m1",
    title: "Tendangan Sabit Penentu di Detik Terakhir",
    athlete: "Riki Alfiansyah",
    category: "Tanding",
    className: "Kelas D Putra (60–65 kg)",
    medal: "Emas",
    round: "Final",
    date: "2025-12-14",
    authorName: "Admin Kontingen",
    story:
      "Babak ketiga berjalan sangat ketat dengan skor imbang. Di 10 detik terakhir, instruksi pelatih dari sudut merah terdengar jelas: tahan jarak dan masuk dengan sabit kanan. Eksekusi bersih menghasilkan poin penentu sekaligus mengunci medali emas pertama kontingen.",
    photoDataUrl: "",
  },
  {
    id: "m2",
    title: "Ketepatan Jurus Tunggal Baku Tanpa Cela",
    athlete: "Nadia Azzahra",
    category: "Tunggal",
    className: "Tunggal Putri Dewasa",
    medal: "Emas",
    round: "Final",
    date: "2025-12-13",
    authorName: "Admin Kontingen",
    story:
      "Tampil tepat di waktu 3 menit 00 detik dengan kemantapan gerak tangan kosong, golok, dan toya. Sorak dukungan teman-teman kontingen dari tribun membuat suasana gelanggang terasa bergetar.",
    photoDataUrl: "",
  },
  {
    id: "m3",
    title: "Kekompakan Serang Bela Jurus Ganda",
    athlete: "Dimas & Fajar",
    category: "Ganda",
    className: "Ganda Putra Remaja",
    medal: "Perak",
    round: "Final",
    date: "2025-12-13",
    authorName: "Admin Kontingen",
    story:
      "Latihan intensif selama tiga bulan terbayar lunas di matras utama. Meski selisih tipis di penilaian akhir, pelukan seusai salam penutup menjadi salah satu momen paling membanggakan sepanjang kejuaraan.",
    photoDataUrl: "",
  },
  {
    id: "m4",
    title: "Irama Serempak Tiga Pesilat Regu Putri",
    athlete: "Siti, Ayu & Tari",
    category: "Regu",
    className: "Regu Putri",
    medal: "Perunggu",
    round: "Semifinal",
    date: "2025-12-12",
    authorName: "Admin Kontingen",
    story:
      "Berdiri sejajar dengan kuda-kuda kokoh dan gerakan serempak sejak jurus pertama. Medali perunggu ini adalah pembuktian bahwa kerja tim mengalahkan rasa gugup tampil di kejuaraan besar.",
    photoDataUrl: "",
  },
  {
    id: "m5",
    title: "Malam Evaluasi & Doa Bersama Sebelum Final",
    athlete: "Seluruh Kontingen & Pelatih",
    category: "Momen Kontingen",
    className: "Kebersamaan Tim",
    medal: "Tanpa Medali",
    round: "Persiapan",
    date: "2025-12-13",
    authorName: "Admin Kontingen",
    story:
      "Duduk melingkar di penginapan, membalut pergelangan kaki yang pegal sambil bercanda dan mendengarkan pesan pelatih: 'Menang atau kalah, jaga adab pesilat dan tetap rendah hati.'",
    photoDataUrl: "",
  },
  {
    id: "m6",
    title: "Bangkit Setelah Tertinggal di Babak Pertama",
    athlete: "Bagus Setiawan",
    category: "Tanding",
    className: "Kelas C Putra (55–60 kg)",
    medal: "Perunggu",
    round: "Semifinal",
    date: "2025-12-13",
    authorName: "Admin Kontingen",
    story:
      "Sempat tertinggal poin karena jatuh di babak awal, tetapi mampu membalikkan keadaan lewat bantingan bersih dan pukulan beruntun hingga melaju ke semifinal.",
    photoDataUrl: "",
  },
];

const config = window.APP_CONFIG || {};
const SUPABASE_URL = (config.SUPABASE_URL || "")
  .trim()
  .replace(/\/+$/, "")
  .replace(/\/rest\/v1$/i, "");
const SUPABASE_ANON_KEY = (config.SUPABASE_ANON_KEY || "").trim();
const isCloudEnabled = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

let memories = [];
let activeCategory = "Semua";
let activeModalId = null;
let visitorName = loadVisitorName();

function loadVisitorName() {
  try {
    return (localStorage.getItem(VISITOR_NAME_KEY) || "").trim();
  } catch {
    return "";
  }
}

function saveVisitorName(name) {
  visitorName = name.trim();
  try {
    localStorage.setItem(VISITOR_NAME_KEY, visitorName);
  } catch {
    // Abaikan jika storage diblokir
  }
}

function renderVisitorInfo() {
  const greeting = document.getElementById("visitor-greeting");
  const activeNameEl = document.getElementById("active-visitor-name");
  const authorInput = document.getElementById("input-author");

  if (visitorName) {
    greeting.textContent = `Selamat Datang, ${visitorName}!`;
    activeNameEl.textContent = visitorName;
    if (authorInput && !authorInput.value.trim()) {
      authorInput.value = visitorName;
    }
  } else {
    greeting.textContent = "Selamat Datang!";
    activeNameEl.textContent = "-";
  }
}

function openWelcomeModal(allowClose = false) {
  const modal = document.getElementById("welcome-modal");
  const closeBtn = document.getElementById("welcome-close");
  const input = document.getElementById("welcome-name-input");

  closeBtn.classList.toggle("hidden", !allowClose);
  input.value = visitorName;
  modal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
  setTimeout(() => input.focus(), 50);
}

function closeWelcomeModal() {
  document.getElementById("welcome-modal").classList.add("hidden");
  if (!activeModalId) {
    document.body.style.overflow = "";
  }
}

function setSyncBadge(mode, text) {
  const badge = document.getElementById("sync-status-badge");
  if (!badge) return;
  badge.className = `badge-live ${mode}`.trim();
  badge.textContent = text;
}

function supabaseHeaders(extra = {}) {
  const headers = {
    apikey: SUPABASE_ANON_KEY,
    "Content-Type": "application/json",
    ...extra,
  };
  if (SUPABASE_ANON_KEY && !SUPABASE_ANON_KEY.startsWith("sb_publishable_")) {
    headers.Authorization = `Bearer ${SUPABASE_ANON_KEY}`;
  }
  return headers;
}

function fromDbRow(row) {
  return {
    id: row.id,
    title: row.title,
    athlete: row.athlete,
    category: row.category,
    className: row.class_name || "Kelas Umum",
    medal: row.medal || "Tanpa Medali",
    round: row.round || "Kejuaraan",
    date: row.event_date || "",
    story: row.story || "",
    photoDataUrl: row.photo_data_url || "",
    authorName: row.author_name || "",
    createdAt: row.created_at || "",
  };
}

function toDbRow(item) {
  return {
    id: item.id,
    title: item.title,
    athlete: item.athlete,
    category: item.category,
    class_name: item.className || "Kelas Umum",
    medal: item.medal || "Tanpa Medali",
    round: item.round || "Kejuaraan",
    event_date: item.date || "",
    story: item.story,
    photo_data_url: item.photoDataUrl || "",
    author_name: item.authorName || "",
  };
}

function loadLocalMemories() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [...DEFAULT_MEMORIES];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...DEFAULT_MEMORIES];
  } catch {
    return [...DEFAULT_MEMORIES];
  }
}

function saveLocalMemories() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(memories));
    return true;
  } catch {
    return false;
  }
}

async function fetchMemoriesFromCloud() {
  const endpoint = `${SUPABASE_URL}/rest/v1/memories?select=*&order=created_at.desc`;
  const response = await fetch(endpoint, { headers: supabaseHeaders() });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  const rows = await response.json();
  return Array.isArray(rows) ? rows.map(fromDbRow) : [];
}

async function loadMemories() {
  if (!isCloudEnabled) {
    memories = loadLocalMemories();
    setSyncBadge("local", "Mode Lokal");
    renderAll();
    return;
  }

  setSyncBadge("", "Menyinkronkan...");
  try {
    memories = await fetchMemoriesFromCloud();
    saveLocalMemories();
    setSyncBadge("", "Online • Semua Perangkat");
  } catch (error) {
    console.error("Gagal memuat dari Supabase:", error);
    memories = loadLocalMemories();
    setSyncBadge("error", "Gagal Sinkron (Cache Lokal)");
  }
  renderAll();
}

async function createMemory(newMemory) {
  if (!isCloudEnabled) {
    memories.unshift(newMemory);
    const saved = saveLocalMemories();
    renderAll();
    return {
      ok: true,
      cloud: false,
      message: saved
        ? "Tersimpan di browser perangkat ini (isi config.js agar terlihat di perangkat lain)."
        : "Ditambahkan di sesi ini (ukuran foto terlalu besar untuk localStorage).",
    };
  }

  const response = await fetch(`${SUPABASE_URL}/rest/v1/memories`, {
    method: "POST",
    headers: supabaseHeaders({ Prefer: "return=representation" }),
    body: JSON.stringify(toDbRow(newMemory)),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(errText || `HTTP ${response.status}`);
  }

  const inserted = await response.json();
  const savedItem = Array.isArray(inserted) && inserted[0] ? fromDbRow(inserted[0]) : newMemory;
  memories.unshift(savedItem);
  saveLocalMemories();
  setSyncBadge("", "Online • Semua Perangkat");
  renderAll();

  return {
    ok: true,
    cloud: true,
    item: savedItem,
    message: "Tersimpan online! Sekarang bisa dilihat dari perangkat lain.",
  };
}

async function deleteMemory(id) {
  if (isCloudEnabled) {
    const response = await fetch(
      `${SUPABASE_URL}/rest/v1/memories?id=eq.${encodeURIComponent(id)}`,
      {
        method: "DELETE",
        headers: supabaseHeaders(),
      }
    );
    if (!response.ok) {
      alert("Gagal menghapus kenangan dari server. Coba lagi.");
      return false;
    }
  }

  memories = memories.filter((m) => m.id !== id);
  saveLocalMemories();
  if (activeModalId === id) closeModal();
  renderAll();
  return true;
}

function formatDate(dateStr) {
  if (!dateStr) return "Tanggal tidak dicatat";
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parsed);
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text ?? "";
  return div.innerHTML;
}

function createCategorySvg(category, medal) {
  const palette = {
    Tanding: { bg1: "#450a0a", bg2: "#991b1b", accent: "#f59e0b", label: "GELANGGANG TANDING" },
    Tunggal: { bg1: "#1e1b4b", bg2: "#3730a3", accent: "#fbbf24", label: "JURUS TUNGGAL" },
    Ganda: { bg1: "#0f2922", bg2: "#115e59", accent: "#fcd34d", label: "SENI GANDA" },
    Regu: { bg1: "#271a0c", bg2: "#92400e", accent: "#fde68a", label: "SENI REGU" },
    "Momen Kontingen": { bg1: "#1f2937", bg2: "#374151", accent: "#f87171", label: "KONTINGEN" },
  };
  const theme = palette[category] || palette["Momen Kontingen"];
  const medalBadge = medal && medal !== "Tanpa Medali" ? `MEDALI ${medal.toUpperCase()}` : "KENANGAN TIM";
  const gradId = `g-${category.replace(/\s+/g, "-")}`;

  return `
    <svg viewBox="0 0 600 320" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeHtml(category)}">
      <defs>
        <linearGradient id="${escapeHtml(gradId)}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${theme.bg1}" />
          <stop offset="100%" stop-color="${theme.bg2}" />
        </linearGradient>
      </defs>
      <rect width="600" height="320" fill="url(#${escapeHtml(gradId)})" />
      <circle cx="485" cy="80" r="95" fill="${theme.accent}" fill-opacity="0.14" />
      <circle cx="110" cy="260" r="120" fill="#ffffff" fill-opacity="0.06" />
      <polygon points="300,72 355,165 300,258 245,165" fill="none" stroke="${theme.accent}" stroke-opacity="0.45" stroke-width="3" />
      <circle cx="300" cy="145" r="22" fill="${theme.accent}" fill-opacity="0.88" />
      <path d="M262 215 Q300 172 338 215" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round" />
      <path d="M242 182 L285 162 M358 182 L315 162" stroke="#ffffff" stroke-width="6" stroke-linecap="round" />
      <text x="28" y="286" fill="#ffffff" fill-opacity="0.85" font-family="Segoe UI, sans-serif" font-size="16" font-weight="700" letter-spacing="2">
        ${escapeHtml(theme.label)} • ${escapeHtml(medalBadge)}
      </text>
    </svg>
  `;
}

function renderVisual(item) {
  if (item.photoDataUrl) {
    return `<img src="${escapeHtml(item.photoDataUrl)}" alt="${escapeHtml(item.title)}" />`;
  }
  return createCategorySvg(item.category, item.medal);
}

function renderStats() {
  const gold = memories.filter((m) => m.medal === "Emas").length;
  const silver = memories.filter((m) => m.medal === "Perak").length;
  const bronze = memories.filter((m) => m.medal === "Perunggu").length;

  document.getElementById("count-gold").textContent = gold;
  document.getElementById("count-silver").textContent = silver;
  document.getElementById("count-bronze").textContent = bronze;
  document.getElementById("count-memories").textContent = `${memories.length} Kenangan`;
}

function renderMemories() {
  const grid = document.getElementById("memory-grid");
  const emptyState = document.getElementById("empty-state");
  const keyword = document.getElementById("search-input").value.trim().toLowerCase();

  const filtered = memories.filter((item) => {
    const matchesCategory = activeCategory === "Semua" || item.category === activeCategory;
    const haystack = `${item.title} ${item.athlete} ${item.className} ${item.authorName} ${item.story}`.toLowerCase();
    const matchesQuery = !keyword || haystack.includes(keyword);
    return matchesCategory && matchesQuery;
  });

  if (!filtered.length) {
    grid.innerHTML = "";
    emptyState.classList.remove("hidden");
    return;
  }

  emptyState.classList.add("hidden");
  grid.innerHTML = filtered
    .map((item) => {
      const medalTag =
        item.medal && item.medal !== "Tanpa Medali"
          ? `<span class="tag tag-${escapeHtml(item.medal)}">🏅 ${escapeHtml(item.medal)}</span>`
          : `<span class="tag">✨ Momen</span>`;
      const authorLine = item.authorName
        ? `<div class="memory-author">Ditambahkan oleh: ${escapeHtml(item.authorName)}</div>`
        : "";

      return `
        <article class="memory-card" data-id="${escapeHtml(item.id)}" tabindex="0" role="button">
          <div class="memory-cover">
            ${renderVisual(item)}
            <div class="memory-pill-group">
              <span class="tag">${escapeHtml(item.category)}</span>
              ${medalTag}
            </div>
          </div>
          <div class="memory-content">
            <h3>${escapeHtml(item.title)}</h3>
            <div class="memory-athlete">${escapeHtml(item.athlete)} • ${escapeHtml(item.className || "Kontingen")}</div>
            ${authorLine}
            <p class="memory-excerpt">${escapeHtml(item.story)}</p>
            <div class="memory-meta-foot">
              <span>${escapeHtml(formatDate(item.date))}</span>
              <div class="card-actions">
                <button
                  class="card-delete-btn"
                  type="button"
                  data-delete-id="${escapeHtml(item.id)}"
                  aria-label="Hapus kenangan ${escapeHtml(item.title)}"
                >
                  Hapus
                </button>
                <span class="card-read-more">Detail →</span>
              </div>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderMedalTable() {
  const tbody = document.getElementById("medal-table-body");
  const filterValue = document.getElementById("medal-select").value;

  const medalRows = memories.filter((m) => {
    const hasMedal = ["Emas", "Perak", "Perunggu"].includes(m.medal);
    if (!hasMedal) return false;
    return filterValue === "Semua" || m.medal === filterValue;
  });

  if (!medalRows.length) {
    tbody.innerHTML = `<tr><td colspan="5">Belum ada data peraih medali pada filter ini.</td></tr>`;
    return;
  }

  const iconMap = { Emas: "🥇", Perak: "🥈", Perunggu: "🥉" };

  tbody.innerHTML = medalRows
    .map(
      (row) => `
      <tr>
        <td><strong>${escapeHtml(row.athlete)}</strong></td>
        <td>${escapeHtml(row.category)}</td>
        <td>${escapeHtml(row.className || "-")}</td>
        <td>${escapeHtml(row.round || "Kejuaraan")}</td>
        <td>${iconMap[row.medal] || ""} ${escapeHtml(row.medal)}</td>
      </tr>
    `
    )
    .join("");
}

function openModal(id) {
  const item = memories.find((m) => m.id === id);
  if (!item) return;

  activeModalId = id;
  document.getElementById("modal-visual").innerHTML = renderVisual(item);

  const tags = [
    `<span class="tag">${escapeHtml(item.category)}</span>`,
    item.medal && item.medal !== "Tanpa Medali"
      ? `<span class="tag tag-${escapeHtml(item.medal)}">Medali ${escapeHtml(item.medal)}</span>`
      : `<span class="tag">Momen Kebersamaan</span>`,
  ];
  document.getElementById("modal-tags").innerHTML = tags.join("");
  document.getElementById("modal-title").textContent = item.title;
  const senderSuffix = item.authorName ? ` • Pengirim: ${item.authorName}` : "";
  document.getElementById("modal-subtitle").textContent =
    `${item.athlete} — ${item.className || "Kontingen"}${senderSuffix}`;
  document.getElementById("modal-story").textContent = item.story;
  document.getElementById("modal-date").textContent = formatDate(item.date);

  document.getElementById("memory-modal").classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

function closeModal() {
  activeModalId = null;
  document.getElementById("memory-modal").classList.add("hidden");
  document.body.style.overflow = "";
}

function readAndCompressPhoto(file, maxWidth = 900, quality = 0.75) {
  return new Promise((resolve) => {
    if (!file) {
      resolve("");
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => resolve("");
    reader.onload = () => {
      const rawDataUrl = typeof reader.result === "string" ? reader.result : "";
      if (!rawDataUrl) {
        resolve("");
        return;
      }

      const img = new Image();
      img.onerror = () => resolve(rawDataUrl);
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(rawDataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        try {
          resolve(canvas.toDataURL("image/jpeg", quality));
        } catch {
          resolve(rawDataUrl);
        }
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  });
}

function bindEvents() {
  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeCategory = btn.dataset.category;
      renderMemories();
    });
  });

  document.getElementById("search-input").addEventListener("input", renderMemories);
  document.getElementById("medal-select").addEventListener("change", renderMedalTable);

  document.getElementById("refresh-btn").addEventListener("click", async () => {
    const btn = document.getElementById("refresh-btn");
    btn.disabled = true;
    btn.textContent = "Memuat...";
    await loadMemories();
    btn.disabled = false;
    btn.textContent = "↻ Muat Ulang";
  });

  const grid = document.getElementById("memory-grid");
  grid.addEventListener("click", async (event) => {
    const deleteBtn = event.target.closest("[data-delete-id]");
    if (deleteBtn) {
      event.stopPropagation();
      if (deleteBtn.dataset.confirm === "true") {
        deleteBtn.disabled = true;
        deleteBtn.textContent = "Menghapus...";
        await deleteMemory(deleteBtn.dataset.deleteId);
      } else {
        deleteBtn.dataset.confirm = "true";
        deleteBtn.textContent = "Yakin Hapus?";
        deleteBtn.classList.add("confirming");
        setTimeout(() => {
          if (deleteBtn.isConnected) {
            delete deleteBtn.dataset.confirm;
            deleteBtn.textContent = "Hapus";
            deleteBtn.classList.remove("confirming");
          }
        }, 3000);
      }
      return;
    }

    const card = event.target.closest(".memory-card");
    if (card) openModal(card.dataset.id);
  });

  grid.addEventListener("keydown", (event) => {
    if (event.target.closest("[data-delete-id]")) return;
    if (event.key === "Enter" || event.key === " ") {
      const card = event.target.closest(".memory-card");
      if (card) {
        event.preventDefault();
        openModal(card.dataset.id);
      }
    }
  });

  document.getElementById("change-name-btn").addEventListener("click", () => {
    openWelcomeModal(true);
  });

  document.getElementById("welcome-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const enteredName = document.getElementById("welcome-name-input").value.trim();
    if (!enteredName) return;
    saveVisitorName(enteredName);
    renderVisitorInfo();
    document.getElementById("input-author").value = visitorName;
    closeWelcomeModal();
  });

  document.getElementById("welcome-close").addEventListener("click", () => {
    if (visitorName) closeWelcomeModal();
  });

  document.getElementById("welcome-backdrop").addEventListener("click", () => {
    if (visitorName) closeWelcomeModal();
  });

  document.getElementById("modal-close").addEventListener("click", closeModal);
  document.getElementById("modal-backdrop").addEventListener("click", closeModal);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (activeModalId) closeModal();
      else if (visitorName && !document.getElementById("welcome-modal").classList.contains("hidden")) {
        closeWelcomeModal();
      }
    }
  });

  document.getElementById("modal-delete").addEventListener("click", async () => {
    if (!activeModalId) return;
    const btn = document.getElementById("modal-delete");
    btn.disabled = true;
    btn.textContent = "Menghapus...";
    await deleteMemory(activeModalId);
    btn.disabled = false;
    btn.textContent = "Hapus Kenangan";
  });

  document.getElementById("memory-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    const feedback = document.getElementById("form-feedback");

    submitBtn.disabled = true;
    submitBtn.textContent = "Menyimpan...";
    feedback.textContent = "";

    try {
      const photoFile = document.getElementById("input-photo").files[0];
      const photoDataUrl = await readAndCompressPhoto(photoFile);

      const newMemory = {
        id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: document.getElementById("input-title").value.trim(),
        athlete: document.getElementById("input-athlete").value.trim(),
        category: document.getElementById("input-category").value,
        className: document.getElementById("input-class").value.trim() || "Kelas Umum",
        medal: document.getElementById("input-medal").value,
        round: "Kejuaraan",
        date: document.getElementById("input-date").value || new Date().toISOString().slice(0, 10),
        authorName: document.getElementById("input-author").value.trim(),
        story: document.getElementById("input-story").value.trim(),
        photoDataUrl,
      };

      const result = await createMemory(newMemory);
      form.reset();
      if (visitorName) {
        document.getElementById("input-author").value = visitorName;
      }

      const targetId = result.item ? result.item.id : newMemory.id;
      feedback.innerHTML = `
        <span class="feedback-row">
          <span>${escapeHtml(result.message)}</span>
          <button type="button" class="btn-inline-delete" id="undo-added-btn">Hapus kenangan ini</button>
        </span>
      `;
      document.getElementById("undo-added-btn").addEventListener("click", async () => {
        const ok = await deleteMemory(targetId);
        if (ok) {
          feedback.textContent = "Kenangan yang baru ditambahkan sudah dihapus. Kenangan sebelumnya tetap aman.";
        }
      });
    } catch (error) {
      console.error("Gagal menyimpan kenangan:", error);
      feedback.textContent = "Gagal menyimpan ke server online. Periksa koneksi internet atau pengaturan Supabase di config.js.";
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Simpan Kenangan";
    }
  });

  if (isCloudEnabled) {
    window.addEventListener("focus", () => {
      loadMemories();
    });
    setInterval(() => {
      if (document.visibilityState === "visible") {
        loadMemories();
      }
    }, 20000);
  }
}

function renderAll() {
  renderStats();
  renderMemories();
  renderMedalTable();
}

renderVisitorInfo();
bindEvents();
loadMemories();
if (!visitorName) {
  openWelcomeModal(false);
}
