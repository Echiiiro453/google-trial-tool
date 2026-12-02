const layerEl = document.getElementById("layer");
const customBox = document.getElementById("customBox");
const cSkuEl = document.getElementById("cSku");
const cTokEl = document.getElementById("cTok");
const statusEl = document.getElementById("status");

function toggleCustom() {
  customBox.classList.toggle("show", layerEl.value === "custom");
}

layerEl.addEventListener("change", toggleCustom);

chrome.storage.local.get(["gapt_layer", "gapt_custom_sku", "gapt_custom_token"], (r) => {
  layerEl.value = (r && r.gapt_layer) ? r.gapt_layer : "12m";
  cSkuEl.value = (r && r.gapt_custom_sku) || "";
  cTokEl.value = (r && r.gapt_custom_token) || "";
  toggleCustom();
});

document.getElementById("save").addEventListener("click", () => {
  const cfg = {
    gapt_layer: layerEl.value,
    gapt_custom_sku: cSkuEl.value.trim(),
    gapt_custom_token: cTokEl.value.trim()
  };
  chrome.storage.local.set(cfg, () => {
    statusEl.textContent = "Salvo! Recarregue ou clique em assinar em one.google.com.";
  });
});
