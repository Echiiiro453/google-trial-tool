(() => {
  if (window.__GAPT_HOOKED) return;
  window.__GAPT_HOOKED = true;

  const PREFIX = "subs:com.google.android.apps.subscriptions.red:";

  const PRESETS = {
    "12m": {
      label: "Pro 12m (subs_variant)",
      sku: "g1.2tb.ai.subs_variant",
      token: "AVbCH/cspB8VdqKJ+ax/uPxUFAVuYRPX4iSjtg4Fu0PG9zUeURSM7y//LlQva1dCd/rbKVM6EJmyiG/C9BoQ95pMl8yDCHuiwCvM5CuGJME="
    },
    "6m_ss": {
      label: "Pro 6m SS (subs_variant)",
      sku: "g1.2tb.ai.subs_variant",
      token: "AVbCH/cgl4zvPT2Lqw95Gn+RYAJIVwFwi783i6uVprX7u3MCa5J4CcTXH5RABa5WjBrUoQnwf8vI10TNV7ktd26myIdxqIwGmNoJ5ofYNqpQ10RKoSvHs75wsfA="
    },
    "6m": {
      label: "Pro 6m (subs_variant)",
      sku: "g1.2tb.ai.subs_variant",
      token: "AVbCH/fUON3w8hpfeutprA3BMQwrBwYIB6Y8CSWi1isDCDswKUUhGQ3dluj5WXsNKOvr8K5UULBGrRsf4KlW1rHLz0fF3SvxQhBFRbBOHCA="
    },
    "6m_2": {
      label: "Pro 6m #2 (subs_variant)",
      sku: "g1.2tb.ai.subs_variant",
      token: "AVbCH/cJ5SeHgkVRt+bdcrapx/aLSu2kbsBgMdI413zbllDNsNQoC/zVlG/Npbu55WlMzBwWPhUedIvZFDg7fw0CmCv/8DKj04IZ21pK7mrV/hh5"
    },
    "12m_alt": {
      label: "Pro 12m (12months_eft)",
      sku: "g1.2tb.ai.12months_eft",
      token: "AYrTWi7AgSxGCb0rgDHIXDzyFugnuOuJHAsHUxSNA9O/oJV/i7VR+Xump1N04LkEnFTgozLtwL/BfGx7U43OuECSKzMoQEOS3nOl"
    },
    "pro75": {
      label: "Pro 75% OFF 12m (ip_75p)",
      sku: "g1.2tb.ai.12months_ip_75p",
      token: "AYrTWi6m390S5L8/v/68ytX7FGefqs730Fb8RMphQ9nHXjRga2FTIto3+rL6WvPp4kNgYB2aQTdKr8S4mI6ehGhrLWAW4tti"
    }
  };

  let currentTest = null;
  let subId = null;

  function makeCfg(layer, customSku, customToken) {
    if (!layer || layer === "off") return null;
    if (layer === "custom") {
      if (!customSku || !customToken) return null;
      return {
        name: "gapt_custom",
        label: "Custom (" + customSku + ")",
        full_items: [[[PREFIX + customSku, 21], null, null, null, 1, [customToken]]],
        ear8: null
      };
    }
    const p = PRESETS[layer];
    if (!p) return null;
    return {
      name: "gapt_" + layer,
      label: p.label,
      full_items: [
        [[PREFIX + p.sku, 21], null, null, null, 1, [p.token]]
      ],
      ear8: null
    };
  }

  let badge = null;
  function showBadge(text, color) {
    try {
      if (!document.body) return;
      if (!badge) {
        badge = document.createElement("div");
        badge.style.cssText = "position:fixed;right:14px;bottom:14px;z-index:2147483647;" +
          "padding:8px 12px;border-radius:8px;font:12px/1.5 system-ui,-apple-system,sans-serif;" +
          "box-shadow:0 2px 10px rgba(0,0,0,.25);border:1px solid #30363d;background:#161b22;color:#e6edf3;max-width:280px;";
        document.body.appendChild(badge);
      }
      badge.textContent = text;
      badge.style.background = color || "#161b22";
    } catch (e) {}
  }

  function refreshBadge() {
    if (!currentTest) {
      showBadge("Offer Injector: desativado", "#161b22");
    } else {
      showBadge("Injector ativo: " + currentTest.label + (subId ? " (stack)" : ""), "#133a1f");
    }
  }

  function patchNode(node) {
    if (!Array.isArray(node) || !currentTest || !Array.isArray(currentTest.full_items)) return false;
    let patched = false;
    if (node.length > 12 && Array.isArray(node[12])) {
      if (Array.isArray(node[7]) && Array.isArray(node[7][5]) && node[7][5].length > 0) subId = node[7][5][0];
      node[12] = currentTest.full_items;
      const mode = (currentTest.ear8 && currentTest.ear8[1]) || 5;
      if (currentTest.ear8) node[7] = currentTest.ear8;
      else if (Array.isArray(node[7]) && Array.isArray(node[7][5]) && node[7][5].length > 0) node[7][1] = mode;
      else if (subId) node[7] = [null, mode, null, null, null, [subId]];
      patched = true;
    }
    if (node.length > 10 && Array.isArray(node[10]) && Array.isArray(node[10][0])) {
      node[10] = [currentTest.full_items];
      if (Array.isArray(node[2]) && Array.isArray(node[2][2]) && Array.isArray(node[2][2][8])) {
        node[2][2][8] = [currentTest.full_items];
      }
      if (currentTest.ear8) node[6] = currentTest.ear8;
      patched = true;
    }
    return patched;
  }

  function rewriteFreq(bodyStr) {
    if (typeof bodyStr !== "string" || !bodyStr.includes("f.req=") || !currentTest) return bodyStr;
    try {
      const parts = bodyStr.split("&");
      for (let i = 0; i < parts.length; i++) {
        if (parts[i].startsWith("f.req=")) {
          const raw = decodeURIComponent(parts[i].slice(6).replace(/\+/g, " "));
          const outer = JSON.parse(raw);
          let changed = false;
          if (Array.isArray(outer)) {
            for (const group of outer) {
              if (!Array.isArray(group)) continue;
              for (const call of group) {
                if (Array.isArray(call) && call[0] === "Ngbm" && typeof call[1] === "string") {
                  const payload = JSON.parse(call[1]);
                  if (Array.isArray(payload)) {
                    if (patchNode(payload[0])) changed = true;
                    if (patchNode(payload[1])) changed = true;
                  }
                  if (changed) call[1] = JSON.stringify(payload);
                }
              }
            }
          }
          if (changed) {
            parts[i] = "f.req=" + encodeURIComponent(JSON.stringify(outer));
            return parts.join("&");
          }
        }
      }
    } catch (e) {}
    return bodyStr;
  }

  const origSend = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.send = function (body) {
    try {
      if (typeof body === "string" && body.includes("Ngbm")) {
        const nextBody = rewriteFreq(body);
        if (nextBody !== body) {
          body = nextBody;
          showBadge("Injector: Ngbm reescrito (" + currentTest.label + ")", "#133a1f");
        }
      }
    } catch (e) {}
    return origSend.call(this, body);
  };

  if (typeof window.fetch === "function") {
    const origFetch = window.fetch;
    window.fetch = function (input, init) {
      try {
        if (init && typeof init.body === "string" && init.body.includes("Ngbm")) {
          const nextBody = rewriteFreq(init.body);
          if (nextBody !== init.body) {
            init = Object.assign({}, init, { body: nextBody });
            showBadge("Injector: fetch Ngbm reescrito (" + currentTest.label + ")", "#133a1f");
          }
        }
      } catch (e) {}
      return origFetch.call(this, input, init);
    };
  }

  function rewriteUrl(val) {
    const s = String(val || "");
    if (!s.includes("/eacquire/multiline") || !currentTest) return val;
    try {
      const u = new URL(s, location.origin);
      const earStr = u.searchParams.get("ear");
      if (!earStr) return val;
      const ear = JSON.parse(earStr);
      if (Array.isArray(ear[8]) && Array.isArray(ear[8][5]) && ear[8][5].length > 0) subId = ear[8][5][0];
      if (Array.isArray(ear[13]) && Array.isArray(currentTest.full_items)) ear[13][0] = currentTest.full_items;
      if (Array.isArray(ear[4]) && typeof ear[4][0] === "string" && Array.isArray(currentTest.full_items)) {
        try {
          const inner4 = JSON.parse(atob(ear[4][0]));
          if (Array.isArray(inner4) && inner4.length > 8) {
            inner4[8] = [currentTest.full_items];
            ear[4][0] = btoa(JSON.stringify(inner4));
          }
        } catch (e4) {}
      }
      const mode = (currentTest.ear8 && currentTest.ear8[1]) || 5;
      if (currentTest.ear8) ear[8] = currentTest.ear8;
      else if (Array.isArray(ear[8]) && Array.isArray(ear[8][5]) && ear[8][5].length > 0) ear[8][1] = mode;
      else if (subId) ear[8] = [null, mode, null, null, null, [subId]];
      ear[24] = null;
      u.searchParams.set("ear", JSON.stringify(ear));
      showBadge("Injector: checkout reescrito (" + currentTest.label + ")", "#133a1f");
      return u.toString();
    } catch (e) {
      return val;
    }
  }

  if (window.TrustedTypePolicy && TrustedTypePolicy.prototype.createScriptURL) {
    const origCreate = TrustedTypePolicy.prototype.createScriptURL;
    TrustedTypePolicy.prototype.createScriptURL = function (input, ...args) {
      return origCreate.call(this, rewriteUrl(input), ...args);
    };
  }

  const srcDesc = Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype, "src");
  if (srcDesc && srcDesc.set) {
    Object.defineProperty(HTMLIFrameElement.prototype, "src", {
      ...srcDesc,
      set(v) {
        if (typeof v === "string") v = rewriteUrl(v);
        return srcDesc.set.call(this, v);
      }
    });
  }

  const origSetAttr = Element.prototype.setAttribute;
  Element.prototype.setAttribute = function (name, val) {
    if (this instanceof HTMLIFrameElement && String(name).toLowerCase() === "src") val = rewriteUrl(String(val));
    return origSetAttr.call(this, name, val);
  };

  function applyCfg(layer, customSku, customToken) {
    const cfg = makeCfg(layer, customSku, customToken);
    currentTest = cfg ? Object.assign({ layer: layer }, cfg) : null;
    window.__GAPT_READY = true;
    window.__GAPT_STATE = { layer: layer || "off", mounted: !!currentTest };
    refreshBadge();
    try {
      window.postMessage({ __gapt: 1, type: "state", state: window.__GAPT_STATE }, "*");
    } catch (e) {}
  }

  window.addEventListener("message", (ev) => {
    const d = ev.data;
    if (!d || d.__gapt !== 1) return;
    if (d.type === "cfg") applyCfg(d.layer, d.customSku, d.customToken);
    if (d.type === "ping") {
      try {
        window.postMessage({ __gapt: 1, type: "state", state: window.__GAPT_STATE || { layer: "off", mounted: false } }, "*");
      } catch (e) {}
    }
  });

  const attrCfg = document.documentElement.getAttribute("data-gapt-layer");
  applyCfg(attrCfg || "off", "", "");
  document.addEventListener("DOMContentLoaded", refreshBadge);
})();
