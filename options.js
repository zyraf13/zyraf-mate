const DEFAULTS = { baseUrl: "http://127.0.0.1:8642", apiKey: "", model: "hermes-agent" };
const $ = (id) => document.getElementById(id);

(async () => {
  const cfg = { ...DEFAULTS, ...(await chrome.storage.local.get(DEFAULTS)) };
  $("url").value = String(cfg.baseUrl || "").replace(/\/+v1\/?$/, "");
  $("key").value = cfg.apiKey || "";
  $("model").value = cfg.model || "hermes-agent";
})();

$("save").onclick = async () => {
  let baseUrl = $("url").value.trim().replace(/\/+$/, "") || DEFAULTS.baseUrl;
  if (!/\/v1$/.test(baseUrl)) baseUrl += "/v1";
  await chrome.storage.local.set({
    baseUrl,
    apiKey: $("key").value.trim(),
    model: $("model").value.trim() || DEFAULTS.model,
  });
  $("ok").textContent = "tersimpan ✓";
  setTimeout(() => ($("ok").textContent = ""), 2000);
};
