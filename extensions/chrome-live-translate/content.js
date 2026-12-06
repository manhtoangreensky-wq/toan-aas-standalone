/**
 * Content Script for TOAN AAS Live Translate & Dub.
 * Injects a modern floating draggable widget into any webpage (Facebook, YouTube, etc.).
 * Governed by owner-governed-codex, locked-focus-engineering.
 */

(function () {
  if (window.__TOAN_AAS_LIVE_WIDGET_LOADED__) return;
  window.__TOAN_AAS_LIVE_WIDGET_LOADED__ = true;

  let isExpanded = true;
  let isDragging = false;
  let dragOffsetX = 0;
  let dragOffsetY = 0;
  let fontSize = 16;
  let isDubbingEnabled = true;
  let backgroundOpacity = 0.82;
  let isCaptionOnly = false;
  let sessionGeneration = 0;

  // Create Widget Root Container
  const container = document.createElement("div");
  container.id = "toan-aas-live-widget-root";
  container.innerHTML = `
    <!-- Collapsed Pill -->
    <button type="button" id="toan-aas-pill" class="toan-aas-pill" style="display: none;" aria-label="Mở bảng phụ đề TOAN AAS">
      <span class="toan-aas-pill-icon">TA</span>
      <span class="toan-aas-pill-text">TOAN AAS Live</span>
      <span id="toan-aas-pill-dot" class="toan-aas-live-dot active"></span>
    </button>

    <!-- Expanded Floating Widget Window -->
    <div id="toan-aas-window" class="toan-aas-window">
      <div id="toan-aas-header" class="toan-aas-header">
        <div class="toan-aas-title-group">
          <span class="toan-aas-badge" aria-label="TOAN AAS">TA</span>
          <span class="toan-aas-title">TOAN AAS Live Dub</span>
          <span id="toan-aas-status-dot" class="toan-aas-live-dot active"></span>
        </div>
        <div class="toan-aas-actions">
          <button id="toan-aas-btn-min" class="toan-aas-icon-btn" title="Thu nhỏ" aria-label="Thu nhỏ">−</button>
          <button id="toan-aas-btn-close" class="toan-aas-icon-btn" title="Dừng và đóng" aria-label="Dừng và đóng">×</button>
        </div>
      </div>

      <!-- Subtitle Display Area -->
      <div class="toan-aas-body">
        <div class="toan-aas-subtitle-box">
          <div id="toan-aas-trans-text" class="toan-aas-trans-text" style="font-size: ${fontSize}px;">
            Chờ âm thanh phát…
          </div>
          <div id="toan-aas-orig-text" class="toan-aas-orig-text" style="font-size: ${fontSize - 2}px;" hidden>
            Waiting for audio stream…
          </div>
        </div>
      </div>

      <!-- Controls Toolbar -->
      <div class="toan-aas-footer">
        <button id="toan-aas-btn-dub" class="toan-aas-btn active" title="Bật/Tắt lồng tiếng" aria-pressed="true">
          <span id="toan-aas-dub-icon" aria-hidden="true">◖</span> Lồng tiếng
        </button>
        <button id="toan-aas-btn-volume" class="toan-aas-btn-small" title="Âm lượng" aria-expanded="false" aria-controls="toan-aas-volume-panel">
          <svg class="toan-aas-icon-svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M11 5 6 9H3v6h3l5 4V5Z"></path>
            <path d="M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"></path>
          </svg>
          <span>Âm lượng</span>
        </button>
        <div class="toan-aas-btn-group">
          <button id="toan-aas-font-dec" class="toan-aas-btn-small" title="Giảm cỡ chữ">A-</button>
          <button id="toan-aas-font-inc" class="toan-aas-btn-small" title="Tăng cỡ chữ">A+</button>
        </div>
        <button id="toan-aas-btn-export" class="toan-aas-btn-small" title="Tải phụ đề SRT">SRT</button>
      </div>
      <div id="toan-aas-volume-panel" class="toan-aas-volume-panel" hidden>
        <label for="toan-aas-original-volume">Gốc <output id="toan-aas-original-volume-value">100%</output></label>
        <input id="toan-aas-original-volume" type="range" min="0" max="100" value="100" aria-label="Âm lượng gốc">
        <label for="toan-aas-dub-volume">Lồng tiếng <output id="toan-aas-dub-volume-value">100%</output></label>
        <input id="toan-aas-dub-volume" type="range" min="0" max="100" value="100" aria-label="Âm lượng lồng tiếng">
        <label for="toan-aas-bg-opacity">Độ đậm nền <output id="toan-aas-bg-opacity-value">82%</output></label>
        <input id="toan-aas-bg-opacity" type="range" min="35" max="100" value="82" aria-label="Độ đậm nền">
        <label class="toan-aas-checkbox-row" for="toan-aas-show-original">
          <input id="toan-aas-show-original" type="checkbox">
          <span>Hiện chữ gốc</span>
        </label>
      </div>
    </div>
  `;

  document.body.appendChild(container);
  container.style.display = "none";

  // Element Selectors
  const pill = container.querySelector("#toan-aas-pill");
  const win = container.querySelector("#toan-aas-window");
  const header = container.querySelector("#toan-aas-header");
  const btnMin = container.querySelector("#toan-aas-btn-min");
  const btnClose = container.querySelector("#toan-aas-btn-close");
  const origText = container.querySelector("#toan-aas-orig-text");
  const transText = container.querySelector("#toan-aas-trans-text");
  const btnDub = container.querySelector("#toan-aas-btn-dub");
  const dubIcon = container.querySelector("#toan-aas-dub-icon");
  const btnVolume = container.querySelector("#toan-aas-btn-volume");
  const volumePanel = container.querySelector("#toan-aas-volume-panel");
  const originalVolume = container.querySelector("#toan-aas-original-volume");
  const dubVolume = container.querySelector("#toan-aas-dub-volume");
  const opacitySlider = container.querySelector("#toan-aas-bg-opacity");
  const showOriginalCheckbox = container.querySelector("#toan-aas-show-original");
  const originalVolumeValue = container.querySelector("#toan-aas-original-volume-value");
  const dubVolumeValue = container.querySelector("#toan-aas-dub-volume-value");
  const opacityValue = container.querySelector("#toan-aas-bg-opacity-value");
  const fontDec = container.querySelector("#toan-aas-font-dec");
  const fontInc = container.querySelector("#toan-aas-font-inc");
  const btnExport = container.querySelector("#toan-aas-btn-export");

  // Subtitle history for export
  const historySegments = [];

  // Toggle Collapse / Expand
  btnMin.addEventListener("click", () => {
    isExpanded = false;
    win.style.display = "none";
    pill.style.display = "flex";
  });

  pill.addEventListener("click", () => {
    isExpanded = true;
    win.style.display = "flex";
    pill.style.display = "none";
  });

  function sendRuntimeControl(payload) {
    try {
      const res = chrome.runtime.sendMessage(payload);
      if (res && typeof res.catch === "function") {
        res.catch(() => {});
      }
    } catch (_) {}
  }

  btnClose.addEventListener("click", async () => {
    if (btnClose.disabled) return;
    const closingGeneration = sessionGeneration;
    btnClose.disabled = true;
    try {
      const result = await chrome.runtime.sendMessage({ type: "STOP_CAPTURE" });
      if (closingGeneration !== sessionGeneration) return;
      if (result && result.ok === true) {
        container.style.display = "none";
      } else {
        isExpanded = true;
        container.style.display = "block";
        win.style.display = "flex";
        pill.style.display = "none";
        transText.textContent = "Chưa xác nhận dừng phiên. Hãy thử lại.";
      }
    } catch (_) {
      if (closingGeneration !== sessionGeneration) return;
      isExpanded = true;
      container.style.display = "block";
      win.style.display = "flex";
      pill.style.display = "none";
      transText.textContent = "Chưa xác nhận dừng phiên. Hãy thử lại.";
    } finally {
      if (closingGeneration === sessionGeneration) {
        btnClose.disabled = false;
      }
    }
  });

  // Toggle Dubbing
  btnDub.addEventListener("click", () => {
    isDubbingEnabled = !isDubbingEnabled;
    if (isDubbingEnabled) {
      btnDub.classList.add("active");
      dubIcon.textContent = "◖";
    } else {
      btnDub.classList.remove("active");
      dubIcon.textContent = "—";
    }
    try {
      chrome.runtime.sendMessage({ type: "SET_DUB_MUTED", muted: !isDubbingEnabled });
      btnDub.setAttribute("aria-pressed", String(isDubbingEnabled));
    } catch (_) {}
  });

  btnVolume.addEventListener("click", () => {
    const open = volumePanel.hidden;
    volumePanel.hidden = !open;
    btnVolume.setAttribute("aria-expanded", String(open));
  });

  originalVolume.addEventListener("input", () => {
    const value = Number(originalVolume.value) / 100;
    originalVolumeValue.value = `${originalVolume.value}%`;
    sendRuntimeControl({ type: "SET_ORIGINAL_VOLUME", volume: value });
  });

  dubVolume.addEventListener("input", () => {
    const value = Number(dubVolume.value) / 100;
    dubVolumeValue.value = `${dubVolume.value}%`;
    sendRuntimeControl({ type: "SET_DUB_VOLUME", volume: value });
  });

  opacitySlider.addEventListener("input", () => {
    backgroundOpacity = Number(opacitySlider.value) / 100;
    opacityValue.value = `${opacitySlider.value}%`;
    win.style.setProperty("--toan-aas-bg-opacity", backgroundOpacity);
  });

  showOriginalCheckbox.addEventListener("change", () => {
    origText.hidden = !showOriginalCheckbox.checked;
  });

  // Font Size Controls
  fontInc.addEventListener("click", () => {
    if (fontSize < 28) {
      fontSize += 2;
      transText.style.fontSize = fontSize + "px";
      origText.style.fontSize = fontSize - 2 + "px";
    }
  });

  fontDec.addEventListener("click", () => {
    if (fontSize > 12) {
      fontSize -= 2;
      transText.style.fontSize = fontSize + "px";
      origText.style.fontSize = fontSize - 2 + "px";
    }
  });

  // Export SRT
  btnExport.addEventListener("click", () => {
    if (historySegments.length === 0) {
      alert("Chưa có phụ đề trong phiên này.");
      return;
    }
    let srtContent = "";
    historySegments.forEach((seg, idx) => {
      const start = formatSrtTime(seg.start_ms || idx * 3000);
      const end = formatSrtTime(seg.end_ms || (idx + 1) * 3000);
      srtContent += `${idx + 1}\n${start} --> ${end}\n${seg.translated_text || seg.text}\n\n`;
    });

    const blob = new Blob([srtContent], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `TOAN_AAS_Subtitle_${Date.now()}.srt`;
    a.click();
    URL.revokeObjectURL(url);
  });

  function formatSrtTime(ms) {
    const totalSec = Math.floor(ms / 1000);
    const msec = ms % 1000;
    const s = totalSec % 60;
    const m = Math.floor(totalSec / 60) % 60;
    const h = Math.floor(totalSec / 3600);
    return `${pad(h)}:${pad(m)}:${pad(s)},${pad(msec, 3)}`;
  }

  function pad(num, size = 2) {
    let s = "000" + num;
    return s.substr(s.length - size);
  }

  // Draggable Mechanics
  header.addEventListener("mousedown", (e) => {
    if (e.target.tagName === "BUTTON") return;
    isDragging = true;
    const rect = win.getBoundingClientRect();
    win.style.left = rect.left + "px";
    win.style.top = rect.top + "px";
    win.style.right = "auto";
    win.style.bottom = "auto";
    win.style.transform = "none";
    dragOffsetX = e.clientX - rect.left;
    dragOffsetY = e.clientY - rect.top;
    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
  });

  function onMouseMove(e) {
    if (!isDragging) return;
    const x = Math.max(10, Math.min(window.innerWidth - win.offsetWidth - 10, e.clientX - dragOffsetX));
    const y = Math.max(10, Math.min(window.innerHeight - win.offsetHeight - 10, e.clientY - dragOffsetY));
    win.style.left = x + "px";
    win.style.top = y + "px";
    win.style.right = "auto";
    win.style.bottom = "auto";
    win.style.transform = "none";
  }

  function onMouseUp() {
    isDragging = false;
    document.removeEventListener("mousemove", onMouseMove);
    document.removeEventListener("mouseup", onMouseUp);
  }

  // Message Listener from Background
  chrome.runtime.onMessage.addListener((message) => {
    if (message.type === "SESSION_STARTED") {
      sessionGeneration += 1;
      btnClose.disabled = false;
      isExpanded = true;
      isCaptionOnly = message.config?.mode === "CAPTION_ONLY";
      container.style.display = "block";
      win.style.display = "flex";
      pill.style.display = "none";
      transText.textContent = "Đang kết nối luồng âm thanh…";
      origText.textContent = "Audio stream active…";
      origText.hidden = !showOriginalCheckbox.checked;
      sendRuntimeControl({ type: "SET_ORIGINAL_VOLUME", volume: Number(originalVolume.value) / 100 });
      sendRuntimeControl({ type: "SET_DUB_VOLUME", volume: Number(dubVolume.value) / 100 });
      sendRuntimeControl({ type: "SET_DUB_MUTED", muted: !isDubbingEnabled });
    }

    if (message.type === "SESSION_STOPPED") {
      transText.textContent = "Phiên dịch đã kết thúc.";
      origText.textContent = "Session ended.";
    }

    if (message.type === "SESSION_FAILED") {
      transText.textContent = `❌ ${message.error || "Phiên dịch bị gián đoạn do lỗi"}`;
      origText.textContent = "CAPTURE_STOPPED: UI_STATE=FAILED";
    }

    if (message.type === "SERVER_EVENT" && message.data) {
      const data = message.data;

      if (data.type === "stt.final" && (data.source_text || data.text)) {
        origText.textContent = data.source_text || data.text;
        if (isCaptionOnly) {
          transText.textContent = data.source_text || data.text;
        }
      }

      if (data.type === "translation.final" && data.translated_text) {
        transText.textContent = data.translated_text;
        historySegments.push(data);
      }

      if (data.type === "tts.audio" && !data.audio_b64 && !data.audio_base64 && data.error) {
        origText.textContent = `⚠ Lỗi tạo giọng lồng tiếng: ${data.error}`;
        origText.hidden = false;
      }

      if ((data.type === "error" || data.type === "session.error") && data.message) {
        transText.textContent = `⚠ ${data.message}`;
      }
    }
  });
})();
