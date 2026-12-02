(() => {
  if (window.__GAPT_GUARD || window.top === window) return;
  window.__GAPT_GUARD = true;

  const FREE_WORDS = [
    "free trial", "start your free trial", "avaliação gratuita", "teste grátis",
    "grátis por", "r$ 0,00", "r$0,00", "us$0.00", "$0.00", "0,00",
    "won't be charged", "não será cobrado", "免费试用", "不会向您收费"
  ];
  const PAID_WORDS = [
    "/mo after", "/month after", "per month after", "pay now", "charged today",
    "pagar agora", "cobrado hoje", "立即付款", "今日扣款"
  ];

  let bar = null;
  function paint(kind, text) {
    if (!document.body) return;
    if (!bar) {
      bar = document.createElement("div");
      bar.style.cssText = "position:fixed;left:0;right:0;top:0;z-index:2147483647;padding:10px 14px;" +
        "font:13px/1.4 system-ui,-apple-system,sans-serif;text-align:center;font-weight:600;";
      document.body.appendChild(bar);
    }
    bar.style.background = kind === "ok" ? "#1a7f37" : (kind === "bad" ? "#c62828" : "#444c56");
    bar.style.color = "#fff";
    bar.textContent = text;
  }

  function judge() {
    let t = "";
    try {
      t = ((document.body && document.body.innerText) || "").toLowerCase();
    } catch (e) {
      return;
    }
    if (!t || t.length < 5) return;
    const free = FREE_WORDS.some((w) => t.includes(w.toLowerCase()));
    const paid = PAID_WORDS.some((w) => t.includes(w.toLowerCase()));

    if (free && !paid) {
      paint("ok", "TRIAL GRATUITO DETECTADO — confira o valor R$ 0,00 / $0.00 antes de assinar.");
    } else if (paid && !free) {
      paint("bad", "ATENÇÃO: COBRANÇA IMEDIATA DETECTADA — não confirme se esperava trial grátis.");
    }
  }

  const mo = new MutationObserver(judge);
  if (document.body) {
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
    judge();
  } else {
    document.addEventListener("DOMContentLoaded", () => {
      if (document.body) {
        mo.observe(document.body, { childList: true, subtree: true, characterData: true });
        judge();
      }
    });
  }
})();
