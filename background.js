// Service worker: buka side panel, context menu seleksi, teruskan ke panel.
const DEFAULTS = { baseUrl: "http://127.0.0.1:8642", apiKey: "", model: "hermes-agent" };

chrome.runtime.onInstalled.addListener(() => {
  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {});
  chrome.contextMenus.create({
    id: "ask-hermes",
    title: "Tanya Hermes tentang ini",
    contexts: ["selection"],
  });
});

// Panel bisa dibuka tanpa reload extension setelah install.
chrome.sidePanel?.setPanelBehavior?.({ openPanelOnActionClick: true }).catch(() => {});

async function openPanelWith(payload) {
  // Simpan payload; panel baca saat buka. setOptions butuh tabId → pakai tab aktif.
  await chrome.storage.session.set({ pending: payload });
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab?.id) await chrome.sidePanel.open({ tabId: tab.id });
}

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId !== "ask-hermes") return;
  openPanelWith({ kind: "selection", text: info.selectionText || "", url: tab?.url || "" });
});

chrome.commands.onCommand.addListener(async (cmd) => {
  if (cmd !== "toggle-panel") return;
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab?.id) chrome.sidePanel.open({ tabId: tab.id });
});

// Panel minta teks halaman (dipanggil dari sidepanel.js)
chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type === "readPage") {
    readPage().then(sendResponse, (e) => sendResponse({ error: String(e) }));
    return true; // async
  }
  if (msg?.type === "captureTab") {
    captureTab().then(sendResponse, (e) => sendResponse({ error: String(e) }));
    return true;
  }
  if (msg?.type === "openOptions") {
    chrome.runtime.openOptionsPage();
    sendResponse({ ok: true });
  }
});

// Screenshot viewport yang kelihatan. captureVisibleTab hanya boleh dari service worker.
async function captureTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) throw new Error("tidak ada tab aktif");
  if (/^(chrome|edge|about|chrome-extension):/i.test(tab.url || "")) {
    throw new Error("Chrome memblokir screenshot di halaman " + (tab.url || "").split(":")[0] + "://");
  }
  const dataUrl = await chrome.tabs.captureVisibleTab(tab.windowId, { format: "jpeg", quality: 88 });
  return { dataUrl, title: tab.title, url: tab.url };
}

async function readPage() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) throw new Error("tidak ada tab aktif");
  const [res] = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => {
      const sel = String(window.getSelection?.() || "").trim();
      const norm = (s) => String(s || "").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();

      // Kumpulkan teks: halaman utama + iframe same-origin (banyak platform ujian pakai iframe).
      const parts = [];
      const main = document.querySelector("article, main, [role=main]");
      parts.push(main ? main.innerText : document.body.innerText);
      for (const f of document.querySelectorAll("iframe")) {
        try {
          const d = f.contentDocument;
          if (d?.body) parts.push(d.body.innerText);
        } catch { /* cross-origin, lewati */ }
      }
      const text = norm(parts.filter(Boolean).join("\n\n"));

      return {
        title: document.title,
        url: location.href,
        selection: sel,
        text: text.slice(0, 12000),
      };
    },
  });
  return res?.result || {};
}

chrome.runtime.onMessage.addListener((msg) => {
  if (msg?.type === "getDefaults") {
    // no-op guard: sidepanel reads chrome.storage directly
  }
});

self.DEFAULTS = DEFAULTS;
