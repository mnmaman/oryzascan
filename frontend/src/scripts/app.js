import { API_BASE } from "./config.js";

document.addEventListener("DOMContentLoaded", () => {
  const statusBadge = document.getElementById("statusBadge");
  const statusText = document.getElementById("statusText");
  const dropZone = document.getElementById("dropZone");
  const fileInput = document.getElementById("fileInput");
  const dropPrompt = document.getElementById("dropPrompt");
  const previewImage = document.getElementById("previewImage");
  const analyzeBtn = document.getElementById("analyzeBtn");
  const clearBtn = document.getElementById("clearBtn");
  const errorMsg = document.getElementById("errorMsg");

  const emptyState = document.getElementById("emptyState");
  const loadingState = document.getElementById("loadingState");
  const resultContent = document.getElementById("resultContent");
  const topPredictionCard = document.querySelector(".top-prediction");
  const predictedClassEl = document.getElementById("predictedClass");
  const topConfidenceEl = document.getElementById("topConfidence");
  const top3ListEl = document.getElementById("top3List");

  if (!dropZone || !fileInput || !analyzeBtn || !clearBtn) return;

  let selectedFile = null;

  const formatLabel = (raw) => String(raw || "").replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

  const getBand = (pct) => {
    if (pct <= 10) return "band-0-10";
    if (pct <= 20) return "band-11-20";
    if (pct <= 30) return "band-21-30";
    if (pct <= 40) return "band-31-40";
    if (pct <= 50) return "band-41-50";
    if (pct <= 60) return "band-51-60";
    if (pct <= 70) return "band-61-70";
    if (pct <= 80) return "band-71-80";
    if (pct <= 90) return "band-81-90";
    return "band-91-100";
  };

  const applyTheme = (rawClass, confidence) => {
    if (!topPredictionCard) return;
    const isHealthy = String(rawClass || "").trim().toLowerCase() === "healthy";
    const pct = Number(confidence) * 100;
    topPredictionCard.classList.remove("is-healthy", "is-uncertain", "is-disease");
    if (isHealthy) {
      topPredictionCard.classList.add("is-healthy");
    } else if (!Number.isNaN(pct) && pct < 50) {
      topPredictionCard.classList.add("is-uncertain");
    } else {
      topPredictionCard.classList.add("is-disease");
    }
  };

  const showError = (msg) => {
    if (!errorMsg) return;
    errorMsg.textContent = msg;
    errorMsg.classList.remove("hidden");
  };

  const clearError = () => {
    if (!errorMsg) return;
    errorMsg.textContent = "";
    errorMsg.classList.add("hidden");
  };

  const checkHealth = async () => {
    try {
      const res = await fetch(`${API_BASE}/health`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      if (statusBadge) statusBadge.className = "status-badge status-online";
      if (statusText) statusText.textContent = `Ubuntu Backend Ready (${data.classes} classes)`;
    } catch {
      if (statusBadge) statusBadge.className = "status-badge status-offline";
      if (statusText) statusText.textContent = "Backend Offline (Start Port 8000)";
    }
  };

  const handleFile = (file) => {
    clearError();
    if (!file) return;
    if (!file.type || !file.type.startsWith("image/")) {
      showError("Please select a valid image file (JPG, PNG, or WebP).");
      return;
    }
    selectedFile = file;
    const reader = new FileReader();
    reader.onload = (e) => {
      if (previewImage) { previewImage.src = e.target.result; previewImage.classList.remove("hidden"); }
      if (dropPrompt) dropPrompt.classList.add("hidden");
    };
    reader.readAsDataURL(file);
    analyzeBtn.disabled = false;
    clearBtn.disabled = false;
  };

  dropZone.addEventListener("click", () => fileInput.click());
  fileInput.addEventListener("change", (e) => handleFile(e.target.files[0]));
  dropZone.addEventListener("dragover", (e) => { e.preventDefault(); dropZone.classList.add("dragover"); });
  dropZone.addEventListener("dragleave", () => dropZone.classList.remove("dragover"));
  dropZone.addEventListener("drop", (e) => { e.preventDefault(); dropZone.classList.remove("dragover"); handleFile(e.dataTransfer.files[0]); });

  clearBtn.addEventListener("click", () => {
    selectedFile = null;
    fileInput.value = "";
    if (previewImage) { previewImage.src = ""; previewImage.classList.add("hidden"); }
    if (dropPrompt) dropPrompt.classList.remove("hidden");
    analyzeBtn.disabled = true;
    clearBtn.disabled = true;
    clearError();
    if (topPredictionCard) topPredictionCard.classList.remove("is-healthy", "is-uncertain", "is-disease");
    if (resultContent) resultContent.classList.add("hidden");
    if (loadingState) loadingState.classList.add("hidden");
    if (emptyState) emptyState.classList.remove("hidden");
  });

  analyzeBtn.addEventListener("click", async () => {
    if (!selectedFile) return;
    clearError();
    if (emptyState) emptyState.classList.add("hidden");
    if (resultContent) resultContent.classList.add("hidden");
    if (loadingState) loadingState.classList.remove("hidden");
    analyzeBtn.disabled = true;

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const res = await fetch(`${API_BASE}/predict`, { method: "POST", body: formData });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || `Server error (${res.status})`);
      }
      const data = await res.json();
      if (predictedClassEl) predictedClassEl.textContent = formatLabel(data.predicted_class);
      if (topConfidenceEl) topConfidenceEl.textContent = `${(Number(data.confidence) * 100).toFixed(2)}%`;
      applyTheme(data.predicted_class, data.confidence);

      if (top3ListEl) {
        top3ListEl.innerHTML = "";
        (Array.isArray(data.top_3) ? data.top_3 : []).forEach((item) => {
          const pctNum = Math.max(0, Math.min(100, Number(item.confidence) * 100));
          const pct = pctNum.toFixed(2);
          const row = document.createElement("div");
          row.className = "prob-item";
          row.innerHTML = `<div class="prob-header"><span>${formatLabel(item.class_name)}</span><strong>${pct}%</strong></div><div class="prob-track"><div class="prob-fill ${getBand(pctNum)}" style="width:${pctNum}%"></div></div>`;
          top3ListEl.appendChild(row);
        });
      }
      if (loadingState) loadingState.classList.add("hidden");
      if (resultContent) resultContent.classList.remove("hidden");
    } catch (err) {
      if (loadingState) loadingState.classList.add("hidden");
      if (emptyState) emptyState.classList.remove("hidden");
      showError(`Prediction failed: ${err.message}. Make sure FastAPI is running on port 8000.`);
    } finally {
      analyzeBtn.disabled = !selectedFile;
    }
  });

  checkHealth();
});
