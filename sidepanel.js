// Zyraf Mate side panel — UI bundle v2 + logika asli: streaming, auto-context, screenshot.
const DEFAULTS = { baseUrl: "http://127.0.0.1:8642", apiKey: "", model: "hermes-agent" };

const state = {
  mode: "zyraf",         // zyraf | halaman | seleksi | ss
  attachment: null,      // { dataUrl, name, sizeText }
  cfg: { ...DEFAULTS },
  history: [],           // [{role, content}]
  busy: false,
  pageCtx: null,         // { title, url, text, selection }
};

const $ = (id) => document.getElementById(id);

document.addEventListener("DOMContentLoaded", () => {
  const welcomeScreen = $("welcomeScreen");
  const messagesList = $("messagesList");
  const chatViewport = $("chatViewport");
  const promptInput = $("promptInput");
  const btnSend = $("btnSend");
  const fileInput = $("fileInput");
  const attachmentCard = $("attachmentCard");
  const attachmentThumb = $("attachmentThumb");
  const attachmentName = $("attachmentName");
  const attachmentSize = $("attachmentSize");
  const apiModal = $("apiModal");
  const apiKeyInput = $("apiKeyInput");

  // ---------- config ----------
  async function loadCfg() {
    const got = await chrome.storage.local.get(DEFAULTS);
    state.cfg = { ...DEFAULTS, ...got };
    let b = String(state.cfg.baseUrl || "").replace(/\/+$/, "");
    if (!/\/v1$/.test(b)) b += "/v1";
    state.cfg.baseUrl = b;
    apiKeyInput.value = state.cfg.apiKey || "";
  }
  async function saveCfg() { await chrome.storage.local.set(state.cfg); }

  // ---------- status ----------
  function setConnectionStatus(ok, label) {
    ["headerStatusDot", "footerStatusDot"].forEach((id) => {
      const d = $(id);
      d.classList.toggle("connected", ok);
      d.classList.toggle("disconnected", !ok);
    });
    $("headerStatusText").textContent = ok ? "Connected" : "Disconnected";
    $("footerStatusText").textContent = label;
  }

  async function ping() {
    if (!state.cfg.apiKey) { setConnectionStatus(false, "API key kosong"); return; }
    if (!state.cfg.apiKey.startsWith("hs-")) {
      setConnectionStatus(false, "key salah format (harus hs-…)");
      return;
    }
    try {
      const r = await fetch(`${state.cfg.baseUrl}/models`, {
        headers: { Authorization: `Bearer ${state.cfg.apiKey}` },
      });
      setConnectionStatus(r.ok, r.ok ? "Tersambung" : `gateway ${r.status}`);
    } catch {
      setConnectionStatus(false, "gateway mati");
    }
  }

  // ---------- markdown mini ----------
  function renderMd(node, text) {
    node.textContent = "";
    String(text).split(/```/).forEach((part, i) => {
      if (i % 2) {
        const pre = document.createElement("pre");
        const code = document.createElement("code");
        code.textContent = part.replace(/^\w*\n/, "");
        pre.appendChild(code); node.appendChild(pre);
        return;
      }
      part.split(/(`[^`\n]+`)/).forEach((seg) => {
        if (/^`[^`\n]+`$/.test(seg)) {
          const c = document.createElement("code");
          c.textContent = seg.slice(1, -1); node.appendChild(c); return;
        }
        seg.split(/(\*\*[^*]+\*\*)/).forEach((s) => {
          if (/^\*\*[^*]+\*\*$/.test(s)) {
            const b = document.createElement("b");
            b.textContent = s.slice(2, -2); node.appendChild(b);
          } else if (s) node.appendChild(document.createTextNode(s));
        });
      });
    });
  }

  // ---------- bubbles ----------
  function appendMessage(role, text, imageUrl = null) {
    welcomeScreen.classList.add("hidden");
    messagesList.classList.remove("hidden");
    const bubble = document.createElement("div");
    bubble.className = `msg ${role}`;
    if (imageUrl) {
      const img = document.createElement("img");
      img.src = imageUrl; img.className = "msg-img";
      bubble.appendChild(img);
    }
    const t = document.createElement("div");
    t.className = "msg-text"; t.textContent = text;
    bubble.appendChild(t);
    messagesList.appendChild(bubble);
    chatViewport.scrollTop = chatViewport.scrollHeight;
    return bubble;
  }
  function updateMessage(bubbleEl, newText) {
    if (!bubbleEl) return;
    const t = bubbleEl.querySelector(".msg-text");
    (t || bubbleEl).textContent = newText;
    chatViewport.scrollTop = chatViewport.scrollHeight;
  }

  // ---------- page context ----------
  async function readPageQuiet() {
    try {
      const res = await chrome.runtime.sendMessage({ type: "readPage" });
      if (!res || res.error || !res.text) return null;
      state.pageCtx = res;
      return res;
    } catch { return null; }
  }
  function ctxBlock(res, text) {
    return `Konteks (halaman: ${res.title || res.url} — ${res.url}):\n"""\n${String(text).slice(0, 8000)}\n"""\n\n`;
  }

  // Gambar di pesan lama dibuang, konteks halaman lama dipangkas — cegah payload meledak.
  function slimHistory() {
    for (let i = 0; i < state.history.length - 1; i++) {
      const m = state.history[i];
      if (Array.isArray(m.content)) {
        if (!m.content.some((p) => p.type === "image_url")) continue;
        m.content = m.content.map((p) =>
          p.type === "image_url" ? { type: "text", text: "[screenshot sebelumnya]" } : p
        );
      } else if (typeof m.content === "string" && m.content.startsWith("Konteks (")) {
        const q = m.content.slice(m.content.lastIndexOf('"""') + 3).trim();
        m.content = "[konteks halaman sebelumnya]\n\n" + q;
      }
    }
    if (state.history.length > 12) state.history = state.history.slice(-12);
  }

  function persist() {
    const slim = state.history.slice(-20).map((m) => ({
      role: m.role,
      content: Array.isArray(m.content)
        ? m.content.filter((p) => p.type === "text").map((p) => p.text).join(" ") || "(gambar)"
        : m.content,
    }));
    chrome.storage.session.set({ history: slim }).catch(() => {});
  }
  async function restore() {
    const { history: h } = await chrome.storage.session.get({ history: [] });
    if (!Array.isArray(h) || !h.length) return;
    state.history = h;
    for (const m of h) {
      const text = Array.isArray(m.content)
        ? m.content.filter((p) => p.type === "text").map((p) => p.text).join(" ")
        : m.content;
      if (m.role === "user") appendMessage("user", text);
      else appendMessage("assistant", text);
    }
  }

  // ---------- attachment ----------
  function setAttachment(dataUrl, name, sizeText) {
    state.attachment = { dataUrl, name, sizeText };
    attachmentThumb.src = dataUrl;
    attachmentName.textContent = `Lampiran: ${name}`;
    attachmentSize.textContent = sizeText;
    attachmentCard.classList.remove("hidden");
  }
  function clearAttachment() {
    state.attachment = null;
    attachmentThumb.src = "";
    attachmentCard.classList.add("hidden");
  }
  async function captureCurrentTab() {
    try {
      const res = await chrome.runtime.sendMessage({ type: "captureTab" });
      if (!res || res.error) throw new Error(res?.error || "gagal screenshot");
      const kb = Math.round((res.dataUrl.length * 3) / 4 / 1024);
      setAttachment(res.dataUrl, "screenshot.jpg", `${kb} KB`);
      return true;
    } catch (e) {
      appendMessage("error", `Screenshot gagal: ${e.message}`);
      return false;
    }
  }

  // ---------- send + streaming ----------
  async function handleSend() {
    if (state.busy) return;
    let text = promptInput.value.trim();
    const shot = state.attachment?.dataUrl || null;
    if (!text && !shot) return;
    if (!state.cfg.apiKey) { appendMessage("error", "API key belum diisi. Klik ⚙ di kanan atas."); return; }

    state.busy = true;
    appendMessage("user", text || "(screenshot)", shot);
    promptInput.value = "";
    promptInput.style.height = "auto";
    clearAttachment();

    // Konteks halaman otomatis, seperti Ask Gemini. Lewati kalau sudah ada blok konteks.
    if (!text.startsWith("Konteks (")) {
      if (state.mode === "seleksi") {
        const res = await readPageQuiet();
        const sel = res?.selection || "";
        if (sel) text = ctxBlock(res, sel) + text;
        else appendMessage("error", "Tidak ada teks yang diseleksi di halaman ini.");
      } else if (!shot) {
        const res = await readPageQuiet();
        if (res?.text) text = ctxBlock(res, res.selection || res.text) + text;
      }
    }

    const content = shot
      ? [{ type: "text", text: text || "Baca gambar ini." },
         { type: "image_url", image_url: { url: shot, detail: "high" } }]
      : text;
    state.history.push({ role: "user", content });
    slimHistory();

    const bubble = appendMessage("assistant", "berpikir…");
    const body = bubble.querySelector(".msg-text");

    let acc = "";
    try {
      const r = await fetch(`${state.cfg.baseUrl}/chat/completions`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${state.cfg.apiKey}` },
        body: JSON.stringify({ model: state.cfg.model || "hermes-agent", messages: state.history, stream: true }),
      });

      if (!r.ok) {
        const t = await r.text();
        if (r.status === 401) {
          throw new Error("401 — API key salah. Ambil API_SERVER_KEY dari D:\\hermes-home\\.env (format hs-…, bukan sk-…). Buka ⚙ dan tempel ulang.");
        }
        throw new Error(`${r.status} ${t.slice(0, 300)}`);
      }

      const reader = r.body.getReader();
      const dec = new TextDecoder();
      let buf = "";
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop();
        for (const raw of lines) {
          const line = raw.trim();
          if (!line.startsWith("data:")) continue;
          const data = line.slice(5).trim();
          if (data === "[DONE]") continue;
          let ev; try { ev = JSON.parse(data); } catch { continue; }
          const tp = ev["hermes.tool.progress"] || (ev.type === "hermes.tool.progress" ? ev : null);
          if (tp) { setConnectionStatus(true, `→ ${tp.tool || tp.name || "tool"}…`); continue; }
          const d = ev.choices?.[0]?.delta;
          if (d?.content) {
            acc += d.content;
            body.textContent = acc;
            chatViewport.scrollTop = chatViewport.scrollHeight;
          }
        }
      }

      if (!acc.trim()) updateMessage(bubble, "(kosong — cek log gateway)");
      else renderMd(body, acc);
      state.history.push({ role: "assistant", content: acc });
      setConnectionStatus(true, "Tersambung");
    } catch (e) {
      bubble.remove();
      state.history.pop();
      appendMessage("error", `Error: ${e.message}`);
      setConnectionStatus(false, "gagal");
    } finally {
      state.busy = false;
      persist();
      chatViewport.scrollTop = chatViewport.scrollHeight;
    }
  }

  // ---------- events ----------
  promptInput.addEventListener("input", () => {
    promptInput.style.height = "auto";
    promptInput.style.height = Math.min(promptInput.scrollHeight, 110) + "px";
  });
  promptInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  });
  btnSend.addEventListener("click", handleSend);

  document.querySelectorAll(".mode-pill[data-mode]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      document.querySelectorAll(".mode-pill[data-mode]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.mode = btn.dataset.mode;
      if (state.mode === "ss") await captureCurrentTab();
      promptInput.focus();
    });
  });

  function setActiveMode(mode) {
    state.mode = mode;
    document.querySelectorAll(".mode-pill[data-mode]").forEach((b) =>
      b.classList.toggle("active", b.dataset.mode === mode)
    );
  }

  $("btnNewChat").addEventListener("click", () => {
    messagesList.innerHTML = "";
    messagesList.classList.add("hidden");
    welcomeScreen.classList.remove("hidden");
    clearAttachment();
    promptInput.value = "";
    state.history = []; state.pageCtx = null;
    chrome.storage.session.remove("history").catch(() => {});
    setConnectionStatus(Boolean(state.cfg.apiKey), "sesi baru");
  });

  document.querySelectorAll(".starter-card").forEach((card) => {
    card.addEventListener("click", async () => {
      const a = card.dataset.action;
      if (a === "ringkas-halaman") { setActiveMode("halaman"); promptInput.value = "Ringkas isi halaman web ini menjadi poin-poin utama:"; handleSend(); }
      else if (a === "jelaskan-seleksi") { setActiveMode("seleksi"); promptInput.value = "Jelaskan teks yang sedang saya seleksi di halaman ini:"; promptInput.focus(); }
      else if (a === "analisis-ss") { setActiveMode("ss"); if (await captureCurrentTab()) { promptInput.value = "Analisis tangkapan layar ini:"; promptInput.focus(); } }
      else if (a === "jawab-bahas") { promptInput.value = "Jawab HANYA soal yang sedang tampil, baca semua opsi A/B/C/D. Untuk tiap soal: (1) SOAL ringkas 1 baris (2) KUNCI (3) KENAPA sebut prinsip/kisi-kisi yang diuji (4) JEBAKAN kenapa tiap opsi lain salah dan kenapa orang tergoda (5) POLA aturan umum yang bisa dipakai lagi."; promptInput.focus(); }
    });
  });

  document.querySelectorAll(".chip-btn").forEach((chip) => {
    chip.addEventListener("click", () => {
      const prefix = chip.dataset.prompt;
      promptInput.value = promptInput.value ? `${prefix}\n${promptInput.value}` : `${prefix} `;
      promptInput.focus();
      promptInput.style.height = "auto";
      promptInput.style.height = Math.min(promptInput.scrollHeight, 110) + "px";
    });
  });

  $("btnAttach").addEventListener("click", () => fileInput.click());
  fileInput.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setAttachment(reader.result, file.name, `${Math.max(1, Math.round(file.size / 1024))} KB`);
    reader.readAsDataURL(file);
    fileInput.value = "";
  });
  $("btnRemoveAttachment").addEventListener("click", clearAttachment);

  // ---------- modal API key ----------
  const openModal = () => { apiKeyInput.value = state.cfg.apiKey || ""; apiModal.classList.remove("hidden"); };
  const closeModal = () => apiModal.classList.add("hidden");
  $("btnOpenApiModal").addEventListener("click", openModal);
  $("btnTopSettings").addEventListener("click", openModal);
  $("btnCloseModal").addEventListener("click", closeModal);
  $("btnCancelModal").addEventListener("click", closeModal);
  $("btnSaveApiKey").addEventListener("click", async () => {
    const k = apiKeyInput.value.trim();
    if (k && !k.startsWith("hs-")) {
      setConnectionStatus(false, "key harus diawali hs- (API_SERVER_KEY)");
      return;
    }
    state.cfg.apiKey = k;
    await saveCfg();
    closeModal();
    await ping();
  });

  $("btnClosePanel").addEventListener("click", () => window.close());
  $("btnPopout").addEventListener("click", () => {
    chrome.windows.create({ url: window.location.href, type: "popup", width: 420, height: 760 });
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") { loadCfg().then(ping); }
  });

  // ---------- init ----------
  (async () => {
    await loadCfg();
    await restore();
    await ping();
  })();
});
