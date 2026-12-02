(() => {
  let lastState = { layer: "off", mounted: false };

  function push(cfg) {
    const layer = (cfg && cfg.layer) || "off";
    const customSku = (cfg && cfg.customSku) || "";
    const customToken = (cfg && cfg.customToken) || "";
    try {
      document.documentElement.setAttribute("data-gapt-layer", layer);
    } catch (e) {}
    window.postMessage({ __gapt: 1, type: "cfg", layer, customSku, customToken }, "*");
  }

  function loadAndPush() {
    try {
      chrome.storage.local.get(["gapt_layer", "gapt_custom_sku", "gapt_custom_token"], (r) => {
        push({
          layer: (r && r.gapt_layer) ? r.gapt_layer : "12m",
          customSku: (r && r.gapt_custom_sku) || "",
          customToken: (r && r.gapt_custom_token) || ""
        });
      });
    } catch (e) {
      push({ layer: "12m" });
    }
  }

  window.addEventListener("message", (ev) => {
    const d = ev.data;
    if (d && d.__gapt === 1 && d.type === "state" && d.state) lastState = d.state;
  });

  try {
    chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
      if (!msg) return;
      if (msg.type === "getState") {
        window.postMessage({ __gapt: 1, type: "ping" }, "*");
        setTimeout(() => sendResponse(lastState), 150);
        return true;
      }
      if (msg.type === "setCfg") {
        push(msg);
        setTimeout(() => sendResponse({ ok: true, state: lastState }), 150);
        return true;
      }
    });
    chrome.storage.onChanged.addListener(() => loadAndPush());
  } catch (e) {}

  loadAndPush();
  setTimeout(loadAndPush, 800);
  setTimeout(loadAndPush, 2500);
})();
