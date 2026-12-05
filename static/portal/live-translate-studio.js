(function () {
  "use strict";

  const STATE = {
    deferredPrompt: null,
    account: null,
    csrfToken: "",
    balanceXu: null,
    isAdmin: false,
    walletLinked: false,
    sessionId: null,
    streamToken: null,
    wsUrl: null,
    ws: null,
    mediaStream: null,
    audioCtx: null,
    playbackCtx: null,
    nextPlaybackTime: 0,
    playbackQueue: [],
    activePlaybackItem: null,
    playbackGeneration: 0,
    playbackBackend: null,
    timing: null,
    seqCounter: 0,
    pipWindow: null,
    active: false,
    dubMuted: false,
    accountLoaded: false,
    authCheckUnavailable: false,
    accountPromise: null,
    startPromise: null,
    startAttempt: null,
    pendingAdmission: null,
    stopPromise: null,
    captureHealth: null,
    captureTimer: null,
    voiceProfiles: [],
    lastStatus: "",
    lastOrig: "Sẵn sàng nhận lời thoại từ Tab Chrome...",
    lastTrans: "Chọn Tab video (nhớ tích 'Chia sẻ âm thanh thẻ') để dịch & lồng tiếng trực tiếp.",
    spentXu: 0,
  };

  // RT_TIMING_COLLECTOR_BEGIN — optional numeric-only observation, no audio authority.
  const MAX_EVENT_ROWS = 128;
  const MAX_ELAPSED_MS = 180000;
  const MAX_SEQ_STAMPS = 512;
  const MAX_SEQUENCE = 10000000;
  const MAX_PCM_SAMPLES = 32000;
  const PCM_SAMPLE_RATE = 16000;
  const MIN_SAMPLE_RATE = 8000;
  const MAX_SAMPLE_RATE = 192000;
  const MAX_BUFFERED_BYTES = 2147483647;
  const ALLOWED_EVENT_KINDS = new Set([
    'stt.final',
    'translation.final',
    'tts.audio',
    'ack',
  ]);
  function isPositiveInt(value, max) {
    return (
      typeof value === 'number' &&
      Number.isInteger(value) &&
      value >= 1 &&
      value <= max
    );
  }
  function isNonNegativeFinite(value) {
    return typeof value === 'number' && Number.isFinite(value) && value >= 0;
  }
  function normalizeReason(reason) {
    if (reason === 'stop' || reason === 'cap') {
      return reason;
    }
    return 'unknown';
  }
  function readClockSafe(clock) {
    try {
      if (typeof clock !== 'function') {
        return null;
      }
      const value = clock();
      return typeof value === 'number' && Number.isFinite(value) ? value : null;
    } catch {
      return null;
    }
  }
  function createBoundedRealtimeTiming(enabled, clock, publish) {
    if (enabled !== true) {
      return null;
    }
    let startMs = readClockSafe(clock);
    let lastElapsedMs = 0;
    let terminated = false;
    const seqStamps = new Map();
    let events = [];
    let rawSampleCount = 0;
    let captureCallbackCount = 0;
    let captureAudioMs = 0;
    let firstAudioCurrentTime = null;
    let lastAudioCurrentTime = null;
    let prevCaptureMs = null;
    let maxCallbackGapMs = 0;
    let sentFrames = 0;
    let sentPcmMs = 0;
    let maxBufferedBytes = 0;
    function readElapsed() {
      const now = readClockSafe(clock);
      if (now === null) {
        return null;
      }
      if (startMs === null) {
        startMs = now;
      }
      const raw = now - startMs;
      if (!Number.isFinite(raw)) {
        return null;
      }
      const elapsed = raw > 0 ? raw : 0;
      lastElapsedMs = elapsed;
      return elapsed;
    }
    function finalize(reason, elapsedMs) {
      if (terminated) {
        return;
      }
      terminated = true;
      seqStamps.clear();
      const finalEvents = events;
      events = [];
      const safeElapsed = isNonNegativeFinite(elapsedMs)
        ? elapsedMs
        : lastElapsedMs;
      const summary = {
        schemaVersion: 1,
        elapsedMs: safeElapsed,
        reason,
        capture: {
          rawSampleCount,
          captureCallbackCount,
          captureAudioMs,
          firstAudioCurrentTime,
          lastAudioCurrentTime,
          maxCallbackGapMs,
        },
        send: {
          sentFrames,
          sentPcmMs,
          maxBufferedBytes,
        },
        events: finalEvents,
      };
      try {
        if (typeof publish === 'function') {
          publish(summary);
        }
      } catch {
        // Best-effort sink: never throw to caller.
      }
    }
    function checkActiveAndElapsed() {
      if (terminated) {
        return null;
      }
      const elapsed = readElapsed();
      if (elapsed === null) {
        return null;
      }
      if (elapsed >= MAX_ELAPSED_MS) {
        finalize('cap', elapsed);
        return null;
      }
      return elapsed;
    }
    function capture(sampleCount, sampleRate, audioCurrentTime) {
      try {
        const elapsed = checkActiveAndElapsed();
        if (elapsed === null) {
          return;
        }
        if (
          !isPositiveInt(sampleCount, Number.MAX_SAFE_INTEGER) ||
          typeof sampleRate !== 'number' ||
          !Number.isInteger(sampleRate) ||
          sampleRate < MIN_SAMPLE_RATE ||
          sampleRate > MAX_SAMPLE_RATE
        ) {
          return;
        }
        rawSampleCount += sampleCount;
        captureCallbackCount += 1;
        captureAudioMs += (sampleCount / sampleRate) * 1000;
        if (isNonNegativeFinite(audioCurrentTime)) {
          if (firstAudioCurrentTime === null) {
            firstAudioCurrentTime = audioCurrentTime;
          }
          lastAudioCurrentTime = audioCurrentTime;
        }
        if (prevCaptureMs !== null) {
          const gap = elapsed - prevCaptureMs;
          if (gap > maxCallbackGapMs) {
            maxCallbackGapMs = gap;
          }
        }
        prevCaptureMs = elapsed;
      } catch {
        // Best-effort: never throw to caller.
      }
    }
    function sent(sequence, pcmSamples, bufferedAmount) {
      try {
        const elapsed = checkActiveAndElapsed();
        if (elapsed === null) {
          return;
        }
        if (
          !isPositiveInt(sequence, MAX_SEQUENCE) ||
          !isPositiveInt(pcmSamples, MAX_PCM_SAMPLES)
        ) {
          return;
        }
        sentFrames += 1;
        sentPcmMs += (pcmSamples / PCM_SAMPLE_RATE) * 1000;
        if (
          typeof bufferedAmount === 'number' &&
          Number.isInteger(bufferedAmount) &&
          bufferedAmount >= 0
        ) {
          const capped =
            bufferedAmount > MAX_BUFFERED_BYTES
              ? MAX_BUFFERED_BYTES
              : bufferedAmount;
          if (capped > maxBufferedBytes) {
            maxBufferedBytes = capped;
          }
        }
        if (seqStamps.has(sequence)) {
          seqStamps.delete(sequence);
        }
        seqStamps.set(sequence, elapsed);
        while (seqStamps.size > MAX_SEQ_STAMPS) {
          const oldestKey = seqStamps.keys().next().value;
          seqStamps.delete(oldestKey);
        }
      } catch {
        // Best-effort: never throw to caller.
      }
    }
    function event(kind, sequence) {
      try {
        const elapsed = checkActiveAndElapsed();
        if (elapsed === null) {
          return null;
        }
        if (typeof kind !== 'string' || !ALLOWED_EVENT_KINDS.has(kind)) {
          return null;
        }
        const validSeq = isPositiveInt(sequence, MAX_SEQUENCE) ? sequence : null;
        let sinceFrameSentMs = null;
        if (validSeq !== null && seqStamps.has(validSeq)) {
          const diff = elapsed - seqStamps.get(validSeq);
          sinceFrameSentMs = diff > 0 ? diff : 0;
        }
        events.push({
          kind,
          sequence: validSeq,
          receivedMs: elapsed,
          sinceFrameSentMs,
        });
        const receipt =
          kind === 'tts.audio'
            ? { receivedMs: elapsed, sequence: validSeq }
            : null;
        if (events.length >= MAX_EVENT_ROWS) {
          finalize('cap', elapsed);
        }
        return receipt;
      } catch {
        return null;
      }
    }
    function decoded(receipt, contextNow, scheduledStart, durationSeconds) {
      try {
        const elapsed = checkActiveAndElapsed();
        if (elapsed === null) {
          return;
        }
        if (receipt === null || typeof receipt !== 'object') {
          return;
        }
        const receiptReceivedMs = receipt.receivedMs;
        const receiptSequence = receipt.sequence;
        if (!isNonNegativeFinite(receiptReceivedMs)) {
          return;
        }
        if (
          !isNonNegativeFinite(contextNow) ||
          typeof scheduledStart !== 'number' ||
          !Number.isFinite(scheduledStart) ||
          scheduledStart < contextNow ||
          !isNonNegativeFinite(durationSeconds)
        ) {
          return;
        }
        const validSeq = isPositiveInt(receiptSequence, MAX_SEQUENCE)
          ? receiptSequence
          : null;
        const rawDecode = elapsed - receiptReceivedMs;
        const decodeMs = rawDecode > 0 ? rawDecode : 0;
        const queueWaitMs = (scheduledStart - contextNow) * 1000;
        const durationMs = durationSeconds * 1000;
        if (!Number.isFinite(queueWaitMs) || !Number.isFinite(durationMs)) {
          return;
        }
        events.push({
          kind: 'playback.scheduled',
          sequence: validSeq,
          decodedMs: elapsed,
          decodeMs,
          queueWaitMs,
          durationMs,
        });
        if (events.length >= MAX_EVENT_ROWS) {
          finalize('cap', elapsed);
        }
      } catch {
        // Best-effort: never throw to caller.
      }
    }
    function playing(receipt, enqueueToPlayingMs, playbackRate, durationSeconds) {
      try {
        const elapsed = checkActiveAndElapsed();
        if (elapsed === null || !isNonNegativeFinite(enqueueToPlayingMs) ||
            typeof playbackRate !== 'number' || !Number.isFinite(playbackRate) || playbackRate <= 0) {
          return;
        }
        const sequence = receipt && typeof receipt === 'object' ? receipt.sequence : null;
        let durationMs = null;
        // Original content duration, independent of playback rate; unknown metadata stays null.
        if (typeof durationSeconds === 'number' && Number.isFinite(durationSeconds) && durationSeconds > 0) {
          const scaled = durationSeconds * 1000;
          if (Number.isFinite(scaled) && scaled > 0) durationMs = scaled;
        }
        events.push({
          kind: 'playback.playing',
          sequence: isPositiveInt(sequence, MAX_SEQUENCE) ? sequence : null,
          playingMs: elapsed,
          enqueueToPlayingMs,
          playbackRate,
          durationMs,
        });
        if (events.length >= MAX_EVENT_ROWS) finalize('cap', elapsed);
      } catch {
        // Best-effort: never throw to caller.
      }
    }
    function finish(reason) {
      try {
        if (terminated) {
          return;
        }
        const elapsed = readElapsed();
        finalize(normalizeReason(reason), elapsed !== null ? elapsed : lastElapsedMs);
      } catch {
        // Best-effort: never throw to caller.
      }
    }
    return {
      capture,
      sent,
      event,
      decoded,
      playing,
      finish,
    };
  }
  // RT_TIMING_COLLECTOR_END

  window.addEventListener("beforeinstallprompt", function (event) {
    event.preventDefault();
    STATE.deferredPrompt = event;
    updateInstallButtons();
  });

  window.addEventListener("appinstalled", function () {
    STATE.deferredPrompt = null;
    updateInstallButtons();
  });

  function isSubdubRoute() {
    const clean = (window.location.pathname || "/").replace(/\/+$/, "") || "/";
    return clean === "/subdub";
  }

  function isFocusLiveMode() {
    try {
      return isSubdubRoute() && new URLSearchParams(window.location.search).get("focus") === "live";
    } catch (_) {
      return false;
    }
  }

  function syncFocusModeClass() {
    if (typeof document === "undefined" || !document.documentElement) return;
    document.documentElement.classList.toggle("portal-lt-focus-mode", isFocusLiveMode());
  }

  function isStandaloneChromeApp() {
    return (
      window.matchMedia("(display-mode: standalone)").matches ||
      Boolean(window.navigator.standalone)
    );
  }

  function updateInstallButtons() {
    document.querySelectorAll("[data-lt-install-chrome]").forEach((btn) => {
      if (isStandaloneChromeApp()) {
        btn.textContent = "Đã mở trong ứng dụng Chrome";
        btn.disabled = true;
      } else if (STATE.deferredPrompt) {
        btn.textContent = "Thêm ứng dụng TOAN AAS vào Chrome";
        btn.disabled = false;
      } else {
        btn.textContent = "Mở qua ứng dụng Chrome";
        btn.disabled = false;
      }
    });
  }

  async function triggerChromeAppInstall(statusEl) {
    if (STATE.deferredPrompt) {
      const promptEvent = STATE.deferredPrompt;
      STATE.deferredPrompt = null;
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      updateInstallButtons();
      if (statusEl) {
        statusEl.textContent =
          choice && choice.outcome === "accepted"
            ? "Đã thêm ứng dụng TOAN AAS vào Chrome."
            : "Bạn đã hủy cài đặt ứng dụng Chrome.";
      }
      return;
    }
    if (statusEl) {
      statusEl.textContent = isStandaloneChromeApp()
        ? "Bạn đang sử dụng ứng dụng TOAN AAS độc lập trên Chrome."
        : "Bấm biểu tượng cài đặt ở góc phải thanh địa chỉ Chrome → Cài đặt TOAN AAS, hoặc bấm 'Mở cửa sổ CHỈ Phụ đề & Lồng tiếng'.";
    }
  }

  function applyAccountStateToStudio(studioEl) {
    const acctBadge = studioEl.querySelector("[data-lt-account-pill]");
    const balBadge = studioEl.querySelector("[data-lt-balance-pill]");
    const startBtn = studioEl.querySelector("[data-lt-start]");
    const noticeEl = studioEl.querySelector("[data-lt-auth-notice]");
    const voiceSelect = studioEl.querySelector("[data-lt-voice]");

    if (STATE.authCheckUnavailable) {
      if (acctBadge) { acctBadge.textContent = "Chưa kiểm tra được tài khoản"; acctBadge.classList.toggle("portal-lt-pill--ok", false); }
      if (balBadge) { balBadge.textContent = "Số dư: Chưa kiểm tra được"; balBadge.classList.toggle("portal-lt-pill--ok", false); }
      if (noticeEl) { noticeEl.hidden = false; noticeEl.textContent = "Chưa thể kiểm tra phiên đăng nhập. Vui lòng thử lại kết nối."; }
      if (startBtn) startBtn.disabled = false;
      return;
    }
    if (!STATE.account) {
      if (acctBadge) acctBadge.textContent = "Chưa đăng nhập";
      if (balBadge) balBadge.textContent = "Số dư: — Xu";
      if (noticeEl) {
        const nextPath = encodeURIComponent(isFocusLiveMode() ? "/subdub?focus=live" : "/subdub");
        noticeEl.hidden = false;
        noticeEl.innerHTML =
          `Cần đăng nhập tài khoản <strong>app.toanaas.vn</strong> để liên kết Xu và dịch trực tiếp. <a href="/login?next=${nextPath}">Đăng nhập ngay</a>`;
      }
      if (startBtn) startBtn.disabled = false;
      return;
    }

    const acct = STATE.account;
    const label = acct.display_name || acct.email || "Tài khoản TOAN AAS";
    if (acctBadge) {
      acctBadge.textContent = `Tài khoản: ${label}`;
      acctBadge.classList.add("portal-lt-pill--ok");
    }

    const balanceXu = Number.isFinite(STATE.balanceXu) ? STATE.balanceXu : null;
    if (balBadge) {
      balBadge.textContent = balanceXu === null
        ? "Số dư: Chưa kiểm tra được"
        : `Số dư: ${balanceXu.toLocaleString("vi-VN")} Xu`;
      balBadge.classList.toggle("portal-lt-pill--ok", balanceXu !== null && (balanceXu > 0 || STATE.isAdmin));
      balBadge.classList.toggle("portal-lt-pill--warn", balanceXu === null || (balanceXu <= 0 && !STATE.isAdmin));
    }

    if (noticeEl) {
      if (balanceXu === null) {
        noticeEl.hidden = false;
        noticeEl.textContent = "Chưa thể kiểm tra số dư. Bấm bắt đầu để thử lại kết nối.";
      } else if (balanceXu <= 0 && !STATE.isAdmin) {
        noticeEl.hidden = false;
        noticeEl.innerHTML =
          'Tài khoản cần nạp Xu (&gt; 0 Xu) để bật Dịch trực tiếp (giá bằng <strong>2x SubDub thông thường</strong>). <a href="/wallet/topup">Nạp Xu ngay</a>';
      } else {
        noticeEl.hidden = true;
      }
    }

    if (voiceSelect && Array.isArray(STATE.voiceProfiles)) {
      STATE.voiceProfiles.forEach((p) => {
        const val = `vault:${p.id}`;
        const exists = Array.from(voiceSelect.options).some((o) => o.value === val);
        if (!exists) {
          const opt = document.createElement("option");
          opt.value = val;
          opt.textContent = `Giọng riêng: ${p.name || p.id}`;
          voiceSelect.appendChild(opt);
        }
      });
    }
  }

  async function loadAccountAndWalletOnce() {
    STATE.authCheckUnavailable = true;
    STATE.balanceXu = null;
    STATE.voiceProfiles = [];
    try {
      const portalCtx = window.__TOAN_AAS_PORTAL__;
      if (portalCtx && portalCtx.session && portalCtx.session.authenticated === false) {
        STATE.authCheckUnavailable = false;
        STATE.account = null;
        STATE.csrfToken = "";
        STATE.balanceXu = null;
        STATE.accountLoaded = true;
        return;
      }

      const authRes = await fetch("/api/v1/auth/me", { credentials: "include" });
      if (!authRes.ok) {
        STATE.authCheckUnavailable = authRes.status !== 401 && authRes.status !== 403;
        STATE.account = null;
        STATE.csrfToken = "";
        STATE.balanceXu = null;
        STATE.accountLoaded = true;
        return;
      }

      const authJson = await authRes.json();
      const data = authJson.data || {};
      const acct = data.account || {};
      if (typeof acct !== "object" || Array.isArray(acct) || Object.keys(acct).length === 0) return;
      STATE.authCheckUnavailable = false;
      STATE.account = acct;
      STATE.csrfToken = data.csrf_token || "";
      STATE.isAdmin = String(acct.role || acct.role_cache || "").trim().toLowerCase() === "admin";
      STATE.walletLinked = Boolean(acct.telegram_linked || acct.canonical_user_id);

      let balanceXu = null;
      let walletOk = false;
      let hasWalletBalance = false;
      if (STATE.walletLinked) {
        let bridgeReady = null;
        const portalBridge = portalCtx && portalCtx.bridge;
        if (portalBridge && typeof portalBridge.bridge_configured === "boolean") {
          bridgeReady = portalBridge.bridge_configured;
        } else {
          try {
            const csRes = await fetch("/api/v1/core/status", { credentials: "include" });
            if (csRes.ok) {
              const csJson = await csRes.json();
              bridgeReady = Boolean(csJson && csJson.data && csJson.data.bridge_configured);
            }
          } catch (_) {}
        }

        if (bridgeReady !== false) {
          const wRes = await fetch("/api/v1/wallet", { credentials: "include" });
          if (wRes.ok) {
            const wJson = await wRes.json();
            const wData = wJson.data || {};
            walletOk = wJson.ok === true;
            const readableBalance = walletOk || (STATE.isAdmin && wJson.error_code === "WALLET_LEDGER_UNRECONCILED");
            if (readableBalance && Number.isFinite(wData.balance_xu)) {
              balanceXu = wData.balance_xu;
              hasWalletBalance = true;
            } else if (readableBalance && Number.isFinite(wData.balance)) {
              balanceXu = wData.balance;
              hasWalletBalance = true;
            }
            if (!wJson.ok && wJson.error_code === "ACCOUNT_TELEGRAM_UNLINKED") {
              STATE.walletLinked = false;
            }
          }
        }
      }
      STATE.balanceXu = balanceXu;

      if (STATE.walletLinked && (walletOk || (STATE.isAdmin && hasWalletBalance))) {
        try {
          const vpRes = await fetch("/api/v1/voice/profiles", { credentials: "include" });
          if (vpRes.ok) {
            const vpJson = await vpRes.json();
            const items = (vpJson.data && vpJson.data.items) || [];
            STATE.voiceProfiles = items.filter(
              (p) => String(p.status || "").toLowerCase() === "ready" && p.id
            );
          }
        } catch (_) {}
      }
    } catch (_) {
    } finally {
      STATE.accountLoaded = true;
      STATE.accountPromise = null;
    }
  }

  async function refreshAccountAndWallet(studioEl, attempt) {
    if (STATE.accountLoaded) {
      if (attempt && STATE.startAttempt !== attempt) return;
      if (!attempt && (STATE.startAttempt || STATE.pendingAdmission)) return;
      applyAccountStateToStudio(studioEl);
      return;
    }
    if (!STATE.accountPromise) {
      STATE.accountPromise = loadAccountAndWalletOnce();
    }
    await STATE.accountPromise;
    if (attempt && STATE.startAttempt !== attempt) return;
    if (!attempt && (STATE.startAttempt || STATE.pendingAdmission)) return;
    applyAccountStateToStudio(studioEl);
  }

  function updateStage(studioEl) {
    const origEl = studioEl.querySelector("[data-lt-orig]");
    const transEl = studioEl.querySelector("[data-lt-trans]");
    const statEl = studioEl.querySelector("[data-lt-status]");
    const feeEl = studioEl.querySelector("[data-lt-fee]");
    if (origEl) origEl.textContent = STATE.lastOrig;
    if (transEl) transEl.textContent = STATE.lastTrans;
    if (statEl && STATE.lastStatus) statEl.textContent = STATE.lastStatus;
    if (feeEl) feeEl.textContent = `Đã khấu trừ phiên này: ${STATE.spentXu} Xu`;

    if (STATE.pipWindow && !STATE.pipWindow.closed) {
      const pOrig = STATE.pipWindow.document.getElementById("pip-orig");
      const pTrans = STATE.pipWindow.document.getElementById("pip-trans");
      if (pOrig) pOrig.textContent = STATE.lastOrig;
      if (pTrans) pTrans.textContent = STATE.lastTrans;
    }
  }

  const PITCH_PRESERVE_PROPS = ["preservesPitch", "mozPreservesPitch", "webkitPreservesPitch"];
  const CATCHUP_BACKLOG_THRESHOLD_SEC = 0.75;
  const CATCHUP_PLAYBACK_RATE = 1.5;
  const PLAYBACK_ERROR_STATUS = "Không phát được âm thanh lồng tiếng. Phiên đã dừng; vui lòng thử lại.";

  function getMediaAudioCtor() {
    if (typeof Audio === "function") return Audio;
    if (typeof window !== "undefined" && typeof window.Audio === "function") return window.Audio;
    return null;
  }

  function findPitchPreserveProp(el, AudioCtor) {
    for (let i = 0; i < PITCH_PRESERVE_PROPS.length; i += 1) {
      const prop = PITCH_PRESERVE_PROPS[i];
      if ((el && prop in el) || (AudioCtor && AudioCtor.prototype && prop in AudioCtor.prototype)) {
        return prop;
      }
    }
    return null;
  }

  function canUseMediaBlobUrl() {
    return (
      typeof Blob === "function" &&
      typeof URL !== "undefined" &&
      typeof URL.createObjectURL === "function" &&
      typeof URL.revokeObjectURL === "function"
    );
  }

  function releaseMediaItem(item) {
    if (!item || item.released) return;
    item.released = true;
    try {
      item.el.onplaying = null;
      item.el.onended = null;
      item.el.onerror = null;
    } catch (_) {}
    try {
      if (typeof item.el.pause === "function") item.el.pause();
    } catch (_) {}
    try {
      item.el.src = "";
    } catch (_) {}
    try {
      if (item.url) URL.revokeObjectURL(item.url);
    } catch (_) {}
    item.url = null;
  }

  function clearPlaybackQueue() {
    STATE.playbackGeneration += 1;
    STATE.nextPlaybackTime = 0;
    const active = STATE.activePlaybackItem;
    STATE.activePlaybackItem = null;
    if (active) releaseMediaItem(active);
    const queued = STATE.playbackQueue;
    STATE.playbackQueue = [];
    for (let i = 0; i < queued.length; i += 1) {
      releaseMediaItem(queued[i]);
    }
  }

  function onMediaItemDone(item) {
    if (!item || item.released) return;
    releaseMediaItem(item);
    if (item.generation !== STATE.playbackGeneration) return;
    if (STATE.activePlaybackItem === item) {
      STATE.activePlaybackItem = null;
    }
    if (!STATE.active || STATE.dubMuted) {
      clearPlaybackQueue();
      return;
    }
    pumpPlaybackQueue();
  }

  async function handlePlaybackFailure(studioEl, ownedWs, ownedSessionId) {
    if (!STATE.active || STATE.ws !== ownedWs || STATE.sessionId !== ownedSessionId) return;
    const stopping = stopStudioSession(studioEl, { userInitiated: false });
    const stopGeneration = STATE.playbackGeneration;
    STATE.lastStatus = PLAYBACK_ERROR_STATUS;
    updateStage(studioEl);
    try { await stopping; } catch (_) {}
    if (STATE.active || STATE.ws !== ownedWs || STATE.sessionId !== ownedSessionId ||
        STATE.playbackGeneration !== stopGeneration || STATE.startAttempt) return;
    STATE.lastStatus = PLAYBACK_ERROR_STATUS;
    updateStage(studioEl);
  }

  function onMediaItemError(item) {
    if (!item || item.released) return;
    releaseMediaItem(item);
    if (item.generation !== STATE.playbackGeneration) return;
    const onFailure = item.onFailure;
    clearPlaybackQueue();
    if (STATE.active && !STATE.dubMuted && typeof onFailure === "function") onFailure();
  }

  function onMediaItemPlaying(item) {
    if (!item || item.released || item.playingRecorded) return;
    if (item.generation !== STATE.playbackGeneration || STATE.activePlaybackItem !== item) {
      releaseMediaItem(item);
      return;
    }
    if (!STATE.active || STATE.dubMuted) {
      clearPlaybackQueue();
      return;
    }
    item.playingRecorded = true;
    if (item.timing && STATE.timing === item.timing) {
      item.timing.playing(item.timingReceipt, Math.max(0, captureClock() - item.enqueuedAtMs),
        item.el.playbackRate, item.el.duration);
    }
  }

  function pumpPlaybackQueue() {
    if (STATE.activePlaybackItem || STATE.playbackQueue.length === 0) return;
    if (!STATE.active || STATE.dubMuted) {
      clearPlaybackQueue();
      return;
    }
    const item = STATE.playbackQueue.shift();
    if (!item || item.released || item.generation !== STATE.playbackGeneration) {
      if (item) releaseMediaItem(item);
      pumpPlaybackQueue();
      return;
    }
    const nowSec = captureClock() / 1000;
    const waitSec = Math.max(0, nowSec - item.enqueuedAt);
    let queuedDurationSec = 0;
    for (let i = 0; i < STATE.playbackQueue.length; i += 1) {
      const queued = STATE.playbackQueue[i];
      if (queued && queued.el && Number.isFinite(queued.el.duration) && queued.el.duration > 0) {
        queuedDurationSec += queued.el.duration;
      }
    }
    const backlogSec = waitSec + queuedDurationSec;
    const rate = backlogSec >= CATCHUP_BACKLOG_THRESHOLD_SEC ? CATCHUP_PLAYBACK_RATE : 1;
    item.el.onplaying = function () { onMediaItemPlaying(item); };
    item.el.onended = function () { onMediaItemDone(item); };
    item.el.onerror = function () { onMediaItemError(item); };
    STATE.activePlaybackItem = item;
    let playPromise;
    try {
      item.el[item.pitchProp] = true;
      item.el.playbackRate = rate;
      playPromise = item.el.play();
    } catch (_) {
      onMediaItemError(item);
      return;
    }
    if (playPromise && typeof playPromise.then === "function") {
      playPromise.then(
        function () {
          if (item.released) {
            // A late play fulfillment can resume an element already released by Stop/mute.
            try { item.el.pause(); } catch (_) {}
            return;
          }
          if (item.generation !== STATE.playbackGeneration) {
            releaseMediaItem(item);
            return;
          }
          if (!STATE.active || STATE.dubMuted) clearPlaybackQueue();
        },
        function () {
          onMediaItemError(item);
        }
      );
    }
  }

  function enqueueMediaPlayback(bytes, timingReceipt, timing, onFailure) {
    if (STATE.playbackBackend === "buffer") return false;
    const AudioCtor = getMediaAudioCtor();
    const enqueuedAtMs = captureClock();
    const item = {
      el: null, url: null, pitchProp: null,
      generation: STATE.playbackGeneration,
      enqueuedAt: enqueuedAtMs / 1000, enqueuedAtMs,
      timingReceipt, timing, onFailure,
      playingRecorded: false, released: false,
    };
    if (!AudioCtor || !canUseMediaBlobUrl()) {
      if (STATE.playbackBackend === "media") {
        onMediaItemError(item);
        return true;
      }
      STATE.playbackBackend = "buffer";
      return false;
    }
    try {
      item.el = new AudioCtor();
      item.pitchProp = findPitchPreserveProp(item.el, AudioCtor);
      if (!item.pitchProp) {
        if (STATE.playbackBackend === "media") throw new Error("Native pitch preservation unavailable");
        releaseMediaItem(item);
        STATE.playbackBackend = "buffer";
        return false;
      }
      STATE.playbackBackend = "media";
      item.url = URL.createObjectURL(new Blob([bytes]));
      item.el.src = item.url;
    } catch (_) {
      STATE.playbackBackend = "media";
      onMediaItemError(item);
      return true;
    }
    STATE.playbackQueue.push(item);
    if (!STATE.activePlaybackItem) pumpPlaybackQueue();
    return true;
  }

  function playTtsBase64(b64, timingReceipt, onFailure) {
    if (!b64 || !STATE.active || STATE.dubMuted) return;
    const timing = STATE.timing;
    try {
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i += 1) {
        bytes[i] = bin.charCodeAt(i);
      }
      if (enqueueMediaPlayback(bytes, timingReceipt, timing, onFailure)) {
        return;
      }
      if (!STATE.playbackCtx || STATE.playbackCtx.state === "closed") {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        STATE.playbackCtx = new AudioCtx();
        STATE.nextPlaybackTime = 0;
      }
      if (STATE.playbackCtx.state === "suspended") {
        STATE.playbackCtx.resume().catch(() => {});
      }
      const playbackCtx = STATE.playbackCtx;
      playbackCtx.decodeAudioData(bytes.buffer.slice(0), function (decoded) {
        if (!STATE.active || STATE.dubMuted || STATE.playbackCtx !== playbackCtx ||
            playbackCtx.state === "closed") return;
        const src = playbackCtx.createBufferSource();
        src.buffer = decoded;
        src.connect(playbackCtx.destination);
        const now = playbackCtx.currentTime;
        const startAt = Math.max(now + 0.02, STATE.nextPlaybackTime || now);
        src.start(startAt);
        STATE.nextPlaybackTime = startAt + decoded.duration;
        if (timing) timing.decoded(timingReceipt, now, startAt, decoded.duration);
      });
    } catch (_) {}
  }

  function downsampleFloatTo16k(floatBuf, inputSampleRate) {
    const targetRate = 16000;
    const ratio = inputSampleRate / targetRate;
    const outLen = Math.max(1, Math.floor(floatBuf.length / ratio));
    const pcm = new Int16Array(outLen);
    for (let i = 0; i < outLen; i += 1) {
      const srcIdx = Math.min(floatBuf.length - 1, Math.floor(i * ratio));
      const s = Math.max(-1, Math.min(1, floatBuf[srcIdx]));
      pcm[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
    }
    return pcm;
  }

  function measureCaptureSignal(samples) {
    if (!ArrayBuffer.isView(samples) ||
        Object.prototype.toString.call(samples) !== "[object Int16Array]") {
      return { valid: false, samples: 0, nonzero: 0, rms: 0, peak: 0 };
    }
    const length = samples.length;
    if (length === 0) return { valid: true, samples: 0, nonzero: 0, rms: 0, peak: 0 };
    let nonzero = 0, sumSquares = 0, peak = 0;
    for (let i = 0; i < length; i += 1) {
      const value = samples[i];
      if (value !== 0) nonzero += 1;
      const abs = value < 0 ? -value : value;
      if (abs > peak) peak = abs;
      sumSquares += value * value;
    }
    return { valid: true, samples: length, nonzero, rms: Math.sqrt(sumSquares / length), peak };
  }

  function captureClock() {
    return typeof performance !== "undefined" ? performance.now() : Date.now();
  }

  function renderCaptureHealth(studioEl, ctx, ws, track, health) {
    if (!STATE.active || STATE.audioCtx !== ctx || STATE.ws !== ws ||
        STATE.captureHealth !== health) return;
    try {
      let text = "Chưa đo được tín hiệu thu";
      if (health.valid && health.samples > 0) {
        text = `Tín hiệu PCM: RMS ${health.rms.toFixed(1)} · đỉnh ${health.peak} · khác 0: ${health.nonzero}/${health.samples}`;
        if (captureClock() - health.at > 1500) text += " · chưa có mẫu mới";
      }
      const contextState = ["running", "suspended", "closed", "interrupted"].includes(ctx.state)
        ? ctx.state : "unknown";
      const trackState = track.readyState === "ended" ? "đã kết thúc"
        : track.enabled === false ? "bị vô hiệu"
        : track.muted === true ? "bị tắt tiếng"
        : track.readyState === "live" ? "đang mở" : "chưa rõ";
      const el = studioEl.querySelector("[data-lt-capture-health]");
      if (el) el.textContent = `${text} · AudioContext: ${contextState} · đầu thu: ${trackState}`;
    } catch (_) {} // Optional local diagnostics must not alter capture/transport.
  }

  function ensurePlaybackCtxUnlocked() {
    try {
      if (!STATE.playbackCtx || STATE.playbackCtx.state === "closed") {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          STATE.playbackCtx = new AudioCtx();
          STATE.nextPlaybackTime = 0;
        }
      }
      if (STATE.playbackCtx && STATE.playbackCtx.state === "suspended") {
        STATE.playbackCtx.resume().catch(() => {});
      }
    } catch (_) {}
  }

  function syncMuteUi(studioEl) {
    const muteBtn = studioEl.querySelector("[data-lt-mute]");
    if (muteBtn) {
      muteBtn.textContent = STATE.dubMuted
        ? "🔇 Âm thanh lồng tiếng: Tắt"
        : "🔊 Âm thanh lồng tiếng: Bật";
    }
    if (STATE.pipWindow && !STATE.pipWindow.closed) {
      const pipMute = STATE.pipWindow.document.getElementById("pip-mute");
      if (pipMute) {
        pipMute.textContent = STATE.dubMuted ? "🔇 Tắt dub" : "🔊 Lồng tiếng";
      }
    }
  }

  async function openPipOverlay(studioEl) {
    if (!("documentPictureInPicture" in window)) {
      STATE.lastStatus = "Trình duyệt không hỗ trợ Document Picture-in-Picture; xem phụ đề trực tiếp bên dưới.";
      updateStage(studioEl);
      return;
    }
    try {
      const pipWin = await window.documentPictureInPicture.requestWindow({ width: 460, height: 225 });
      STATE.pipWindow = pipWin;
      const doc = pipWin.document;
      doc.body.style.cssText =
        "margin:0;padding:12px 14px;background:rgba(9,13,22,0.96);color:#f8fafc;font-family:system-ui,sans-serif;display:flex;flex-direction:column;gap:6px;";
      const hdrRow = doc.createElement("div");
      hdrRow.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:8px;";
      const hdr = doc.createElement("div");
      hdr.style.cssText = "font-size:12px;font-weight:700;color:#51d5bc;";
      hdr.textContent = "TOAN AAS · Phụ đề & Lồng tiếng (2x SubDub)";
      const pipControls = doc.createElement("div");
      pipControls.style.cssText = "display:flex;gap:6px;";
      const pipMute = doc.createElement("button");
      pipMute.id = "pip-mute";
      pipMute.type = "button";
      pipMute.style.cssText =
        "padding:4px 8px;border-radius:6px;border:1px solid #1e4e57;background:#0f2e36;color:#f0fdfa;font-size:11px;cursor:pointer;";
      pipMute.textContent = STATE.dubMuted ? "🔇 Tắt dub" : "🔊 Lồng tiếng";
      pipMute.addEventListener("click", () => {
        STATE.dubMuted = !STATE.dubMuted;
        if (STATE.dubMuted) clearPlaybackQueue();
        syncMuteUi(studioEl);
      });
      const pipStop = doc.createElement("button");
      pipStop.id = "pip-stop";
      pipStop.type = "button";
      pipStop.style.cssText =
        "padding:4px 8px;border-radius:6px;border:1px solid #991b1b;background:#dc2626;color:#fff;font-size:11px;cursor:pointer;";
      pipStop.textContent = "⏹ Dừng";
      pipStop.addEventListener("click", () => {
        stopStudioSession(studioEl, { userInitiated: true });
      });
      pipControls.append(pipMute, pipStop);
      hdrRow.append(hdr, pipControls);

      const orig = doc.createElement("div");
      orig.id = "pip-orig";
      orig.style.cssText = "font-size:13px;color:#cbd5e1;line-height:1.4;";
      orig.textContent = STATE.lastOrig;
      const trans = doc.createElement("div");
      trans.id = "pip-trans";
      trans.style.cssText = "font-size:17px;font-weight:700;color:#ffffff;line-height:1.4;";
      trans.textContent = STATE.lastTrans;
      doc.body.append(hdrRow, orig, trans);
    } catch (_) {}
  }

  function releasePendingCapture(attempt) {
    const stream = attempt.stream;
    attempt.stream = null;
    if (stream) stream.getTracks().forEach((track) => {
      try { track.stop(); } catch (_) {}
    });
  }

  function renderPendingAdmission(studioEl) {
    const pending = STATE.pendingAdmission;
    if (!pending || !pending.cancelled) return false;
    STATE.lastStatus = pending.outcomeUnknown
      ? "Đã dừng thu âm. Kết quả tạo phiên chưa xác định; cần xác minh trước khi mở phiên mới."
      : pending.cleanupFailed
      ? "Chưa xác nhận kết thúc yêu cầu đã hủy. Bấm Dừng để thử xác nhận lại; chưa mở phiên mới."
      : "Đã hủy thao tác. Đang chờ xác nhận yêu cầu trên máy chủ; chưa mở phiên mới.";
    const startBtn = studioEl.querySelector("[data-lt-start]");
    const stopBtn = studioEl.querySelector("[data-lt-stop]");
    if (startBtn) { startBtn.hidden = false; startBtn.disabled = true; }
    if (stopBtn) { stopBtn.hidden = !pending.sessionId; stopBtn.textContent = "■ Thử dừng lại"; }
    updateStage(studioEl);
    return true;
  }

  function finishCanceledAdmission(attempt, studioEl, message) {
    if (STATE.pendingAdmission !== attempt) return;
    STATE.pendingAdmission = null;
    STATE.lastStatus = message;
    const startBtn = studioEl.querySelector("[data-lt-start]");
    const stopBtn = studioEl.querySelector("[data-lt-stop]");
    if (startBtn) startBtn.disabled = false;
    if (stopBtn) stopBtn.hidden = true;
    updateStage(studioEl);
  }

  function closeAbandonedAdmission(attempt, studioEl) {
    if (attempt.cleanupPromise) return attempt.cleanupPromise;
    if (!attempt.sessionId) {
      renderPendingAdmission(studioEl);
      return Promise.resolve();
    }
    attempt.cleanupPromise = (async () => {
      try {
        const response = await fetch(`/api/v1/live-translate/sessions/${encodeURIComponent(attempt.sessionId)}/stop`, {
          method: "POST", credentials: "include",
          headers: attempt.csrfToken ? { "X-CSRF-Token": attempt.csrfToken } : {},
        });
        const result = response.ok ? await response.json() : null;
        if (!result || result.ok !== true || result.state !== "ended") {
          throw new Error("Unconfirmed canceled admission");
        }
        finishCanceledAdmission(attempt, studioEl, "Đã hủy yêu cầu và xác nhận kết thúc phiên chưa bắt đầu.");
      } catch (_) {
        attempt.cleanupFailed = true;
        renderPendingAdmission(studioEl);
      }
    })().finally(() => { attempt.cleanupPromise = null; });
    return attempt.cleanupPromise;
  }

  function stopStudioSession(studioEl, { userInitiated = true } = {}) {
    if (STATE.stopPromise) return STATE.stopPromise;
    const attempt = STATE.startAttempt;
    if (attempt && !attempt.handedOff) {
      attempt.cancelled = true;
      STATE.startAttempt = null;
      STATE.startPromise = null;
      attempt.cancel();
      releasePendingCapture(attempt);
    }
    const pending = STATE.pendingAdmission;
    const operation = pending && pending.cancelled && pending.sessionId
      ? closeAbandonedAdmission(pending, studioEl)
      : performStudioStop(studioEl, userInitiated);
    STATE.stopPromise = operation.finally(() => {
      STATE.stopPromise = null;
    });
    return STATE.stopPromise;
  }

  async function performStudioStop(studioEl, userInitiated) {
    const startBtn = studioEl.querySelector("[data-lt-start]");
    const stopBtn = studioEl.querySelector("[data-lt-stop]");
    STATE.active = false;
    const timing = STATE.timing;
    STATE.timing = null;
    if (timing) timing.finish("stop");
    if (STATE.captureTimer !== null && typeof clearInterval === "function") {
      clearInterval(STATE.captureTimer);
    }
    STATE.captureTimer = null;
    STATE.captureHealth = null;
    try {
      const healthEl = studioEl.querySelector("[data-lt-capture-health]");
      if (healthEl) healthEl.textContent = "Đã dừng thu âm";
    } catch (_) {}
    clearPlaybackQueue();
    const playbackCtx = STATE.playbackCtx;
    STATE.playbackCtx = null;
    STATE.nextPlaybackTime = 0;
    if (playbackCtx && playbackCtx.state !== "closed") {
      try { await playbackCtx.close(); } catch (_) {}
    }

    if (STATE.mediaStream) {
      STATE.mediaStream.getTracks().forEach((t) => {
        try { t.stop(); } catch (_) {}
      });
      STATE.mediaStream = null;
    }
    if (STATE.audioCtx && STATE.audioCtx.state !== "closed") {
      try { await STATE.audioCtx.close(); } catch (_) {}
      STATE.audioCtx = null;
    }
    if (STATE.ws && STATE.ws.readyState === WebSocket.OPEN) {
      const stoppedSocket = STATE.ws;
      if (userInitiated) {
        try {
          STATE.ws.send(JSON.stringify({ type: "session.control", action: "stop" }));
        } catch (_) {}
      }
      setTimeout(() => {
        try { stoppedSocket.close(1000, "stopped"); } catch (_) {}
      }, 450);
    }
    if (STATE.sessionId) {
      try {
        await fetch(`/api/v1/live-translate/sessions/${encodeURIComponent(STATE.sessionId)}/stop`, {
          method: "POST",
          credentials: "include",
          headers: STATE.csrfToken ? { "X-CSRF-Token": STATE.csrfToken } : {},
        });
      } catch (_) {}
    }

    STATE.active = false;
    STATE.lastStatus = "Phiên dịch trực tiếp đã dừng.";
    if (startBtn) {
      startBtn.hidden = false;
      startBtn.disabled = false;
    }
    if (stopBtn) stopBtn.hidden = true;
    updateStage(studioEl);
    STATE.accountLoaded = false;
    refreshAccountAndWallet(studioEl);
    renderPendingAdmission(studioEl);
  }

  function startStudioSession(studioEl) {
    if (STATE.stopPromise) return STATE.stopPromise;
    if (STATE.startPromise || STATE.active) return STATE.startPromise;
    if (STATE.pendingAdmission) {
      renderPendingAdmission(studioEl);
      return Promise.resolve();
    }
    const startBtn = studioEl.querySelector("[data-lt-start]");
    const stopBtn = studioEl.querySelector("[data-lt-stop]");
    if (startBtn) startBtn.disabled = true;
    if (stopBtn) { stopBtn.hidden = false; stopBtn.textContent = "Hủy chờ bắt đầu"; }
    let cancel;
    const cancelledPromise = new Promise((resolve) => { cancel = resolve; });
    const attempt = { cancelled: false, cancel, stream: null, sessionId: null };
    STATE.startAttempt = attempt;
    const work = startStudioSessionAttempt(studioEl, attempt)
      .catch(() => {
        if (STATE.startAttempt !== attempt) {
          if (STATE.pendingAdmission === attempt) {
            attempt.outcomeUnknown = !attempt.sessionId;
            attempt.cleanupFailed = Boolean(attempt.sessionId);
            renderPendingAdmission(studioEl);
          }
          return;
        }
        if (STATE.pendingAdmission === attempt) STATE.pendingAdmission = null;
        STATE.lastStatus = "Kết nối bị gián đoạn. Vui lòng thử lại.";
        updateStage(studioEl);
      })
      .finally(() => { releasePendingCapture(attempt); });
    STATE.startPromise = Promise.race([work, cancelledPromise])
      .finally(() => {
        if (STATE.startAttempt !== attempt) return;
        STATE.startAttempt = null;
        STATE.startPromise = null;
        if (startBtn && !STATE.active) startBtn.disabled = false;
        if (stopBtn && !STATE.active) stopBtn.hidden = true;
      });
    return STATE.startPromise;
  }

  async function startStudioSessionAttempt(studioEl, attempt) {
    // Unlock audio context synchronously on user gesture so delayed TTS playback works smoothly
    ensurePlaybackCtxUnlocked();

    // A prior failed wallet read must be retryable without reloading the page.
    STATE.accountLoaded = false;
    await refreshAccountAndWallet(studioEl, attempt);
    if (STATE.startAttempt !== attempt) return;

    const mode = studioEl.querySelector("[data-lt-mode]")?.value || "LIVE_DUB_BILINGUAL";
    const sourceLang = studioEl.querySelector("[data-lt-source-lang]")?.value || "auto";
    const targetLang = studioEl.querySelector("[data-lt-lang]")?.value || "vi";
    const voiceRaw = studioEl.querySelector("[data-lt-voice]")?.value || "male";
    const voiceProfileId = voiceRaw.startsWith("vault:") ? voiceRaw.slice(6) : null;
    const genderPreference = voiceRaw.startsWith("vault:") ? "male" : voiceRaw;

    if (STATE.authCheckUnavailable) {
      STATE.lastStatus = "Chưa thể kiểm tra phiên đăng nhập. Vui lòng thử lại kết nối.";
      updateStage(studioEl);
      return;
    }
    if (!STATE.account) {
      const nextPath = encodeURIComponent(isFocusLiveMode() ? "/subdub?focus=live" : "/subdub");
      window.location.href = `/login?next=${nextPath}`;
      return;
    }

    if (!Number.isFinite(STATE.balanceXu)) {
      STATE.lastStatus = "Chưa thể kiểm tra số dư. Vui lòng thử lại trước khi bắt đầu dịch.";
      updateStage(studioEl);
      return;
    }

    const startBtn = studioEl.querySelector("[data-lt-start]");
    const stopBtn = studioEl.querySelector("[data-lt-stop]");
    const exportBtn = studioEl.querySelector("[data-lt-export]");

    STATE.spentXu = 0;
    STATE.lastStatus = "Chọn Tab video và bật 'Chia sẻ âm thanh thẻ' để bắt đầu.";
    updateStage(studioEl);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
      STATE.lastStatus = "Trình duyệt hiện tại không hỗ trợ bắt âm thanh Tab (hãy dùng Google Chrome trên máy tính).";
      updateStage(studioEl);
      return;
    }

    let stream;
    try {
      stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
        systemAudio: "include",
      });
    } catch (err) {
      if (STATE.startAttempt !== attempt) return;
      STATE.lastStatus = "Bạn đã đóng cửa sổ chọn Tab Chrome.";
      updateStage(studioEl);
      return;
    }

    attempt.stream = stream;
    if (STATE.startAttempt !== attempt) {
      releasePendingCapture(attempt);
      return;
    }
    const audioTracks = stream.getAudioTracks();
    if (!audioTracks || audioTracks.length === 0) {
      releasePendingCapture(attempt);
      STATE.lastStatus =
        "Chưa nhận được âm thanh Tab! Vui lòng bấm Bắt đầu lại và bật nút 'Chia sẻ âm thanh thẻ' (Share tab audio).";
      updateStage(studioEl);
      return;
    }

    // Native capture consent can take longer than the signed token's lifetime.
    // Admit only after valid audio is granted; release it on admission failure.
    let sess;
    try {
      STATE.lastStatus = "Đang khởi tạo phiên trên máy chủ...";
      updateStage(studioEl);
      const headers = { "Content-Type": "application/json" };
      if (STATE.csrfToken) headers["X-CSRF-Token"] = STATE.csrfToken;
      attempt.csrfToken = STATE.csrfToken;
      STATE.pendingAdmission = attempt;
      const createRes = await fetch("/api/v1/live-translate/sessions", {
        method: "POST",
        credentials: "include",
        headers,
        body: JSON.stringify({
          source_language: sourceLang,
          target_language: targetLang,
          mode,
          voice_profile_id: voiceProfileId,
          gender_preference: genderPreference,
          device_id: "web-tab-studio",
        }),
      });
      if (!createRes.ok) {
        let msg = "Không thể bắt đầu phiên dịch trực tiếp.";
        try {
          const errJson = await createRes.json();
          msg = errJson.message || errJson.detail || msg;
        } catch (_) {}
        if (STATE.startAttempt !== attempt) {
          // These endpoint refusals occur before session creation; 5xx may not.
          if ([401, 402, 403, 422].includes(createRes.status)) {
            finishCanceledAdmission(attempt, studioEl, "Đã hủy yêu cầu; máy chủ từ chối tạo phiên.");
          } else {
            attempt.outcomeUnknown = true;
            renderPendingAdmission(studioEl);
          }
          return;
        }
        if (STATE.pendingAdmission === attempt) STATE.pendingAdmission = null;
        STATE.lastStatus = `Bị từ chối (${createRes.status}): ${msg}`;
        updateStage(studioEl);
        return;
      }
      sess = await createRes.json();
      attempt.sessionId = sess && typeof sess.session_id === "string" && sess.session_id.trim()
        ? sess.session_id : null;
      if (STATE.startAttempt !== attempt) {
        releasePendingCapture(attempt);
        attempt.outcomeUnknown = !attempt.sessionId;
        await closeAbandonedAdmission(attempt, studioEl);
        return;
      }
      if (!attempt.sessionId) throw new Error("Missing admission identity");
      if (STATE.pendingAdmission === attempt) STATE.pendingAdmission = null;
    } finally {
      if (!sess) releasePendingCapture(attempt);
    }

    STATE.sessionId = sess.session_id;
    STATE.streamToken = sess.stream_token;
    STATE.mediaStream = stream;
    attempt.stream = null;
    attempt.handedOff = true;
    if (audioTracks[0].readyState === "ended") {
      await stopStudioSession(studioEl, { userInitiated: false });
      STATE.lastStatus = "Chia sẻ âm thanh đã kết thúc. Bấm Bắt đầu để chọn lại Tab.";
      updateStage(studioEl);
      return;
    }
    clearPlaybackQueue();
    STATE.playbackBackend = null;
    STATE.active = true;
    STATE.seqCounter = 0;
    try {
      STATE.timing = createBoundedRealtimeTiming(
        new URLSearchParams(window.location.search).get("lt_timing") === "1",
        captureClock, (summary) => console.info("[TOAN_AAS_RT_TIMING]", JSON.stringify(summary)));
    } catch (_) { STATE.timing = null; }
    let ackCount = 0;
    if (startBtn) startBtn.hidden = true;
    if (stopBtn) { stopBtn.hidden = false; stopBtn.textContent = "■ Dừng phiên dịch"; }
    if (exportBtn) exportBtn.hidden = false;

    audioTracks[0].onended = function () {
      if (STATE.mediaStream !== stream) return;
      stopStudioSession(studioEl, { userInitiated: true });
    };

    const wsProto = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${wsProto}//${window.location.host}${sess.websocket_url}`;
    const ws = new WebSocket(wsUrl);
    ws.binaryType = "arraybuffer";
    STATE.ws = ws;

    ws.onopen = function () {
      if (!STATE.active || STATE.ws !== ws) return;
      STATE.lastStatus = "Đang nghe âm thanh Tab Chrome & dịch trực tiếp...";
      updateStage(studioEl);

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      STATE.audioCtx = ctx;
      const source = ctx.createMediaStreamSource(new MediaStream([audioTracks[0]]));
      const processor = ctx.createScriptProcessor(4096, 1, 1);
      const silentGain = ctx.createGain();
      silentGain.gain.value = 0;

      let pcmStash = [];
      let stashSamples = 0;
      const FRAME_SAMPLES = 3200; // 200ms @ 16kHz
      const health = { valid: false, samples: 0, nonzero: 0, rms: 0, peak: 0, at: null };
      STATE.captureHealth = health;
      try {
        if (typeof setInterval === "function") STATE.captureTimer = setInterval(() => {
          renderCaptureHealth(studioEl, ctx, ws, audioTracks[0], health);
        }, 500);
        renderCaptureHealth(studioEl, ctx, ws, audioTracks[0], health);
      } catch (_) {}

      processor.onaudioprocess = function (ev) {
        if (!STATE.active || !STATE.ws || STATE.ws.readyState !== WebSocket.OPEN) return;
        const input = ev.inputBuffer.getChannelData(0);
        if (STATE.audioCtx === ctx && STATE.ws === ws && STATE.timing) {
          STATE.timing.capture(input.length, ctx.sampleRate, ctx.currentTime);
        }
        const pcm16 = downsampleFloatTo16k(input, ctx.sampleRate);
        pcmStash.push(pcm16);
        stashSamples += pcm16.length;

        while (stashSamples >= FRAME_SAMPLES) {
          const merged = new Int16Array(stashSamples);
          let off = 0;
          for (const chunk of pcmStash) {
            merged.set(chunk, off);
            off += chunk.length;
          }
          const slice = merged.subarray(0, FRAME_SAMPLES);
          if (STATE.audioCtx === ctx && STATE.ws === ws && STATE.captureHealth === health) {
            try { Object.assign(health, measureCaptureSignal(slice), { at: captureClock() }); } catch (_) {}
          }
          const rem = merged.subarray(FRAME_SAMPLES);
          pcmStash = rem.length > 0 ? [rem] : [];
          stashSamples = rem.length;

          STATE.seqCounter += 1;
          const pkt = new ArrayBuffer(4 + slice.byteLength);
          new DataView(pkt).setUint32(0, STATE.seqCounter, true);
          new Uint8Array(pkt, 4).set(new Uint8Array(slice.buffer, slice.byteOffset, slice.byteLength));
          try {
            STATE.ws.send(pkt);
            if (STATE.audioCtx === ctx && STATE.ws === ws && STATE.timing) {
              STATE.timing.sent(STATE.seqCounter, slice.length, ws.bufferedAmount);
            }
          } catch (_) {}
        }
      };

      source.connect(processor);
      processor.connect(silentGain);
      silentGain.connect(ctx.destination);
    };

    ws.onmessage = function (ev) {
      try {
        const msg = JSON.parse(ev.data);
        const timingReceipt = STATE.active && STATE.ws === ws && STATE.timing
          ? STATE.timing.event(msg.type, msg.sequence ?? msg.seq) : null;
        if (msg.type === "stt.final") {
          const txt = msg.source_text || msg.text || "";
          if (txt) {
            STATE.lastOrig = txt;
            STATE.lastStatus = "Đang dịch & tổng hợp giọng nói...";
          }
        } else if (msg.type === "translation.final") {
          if (msg.translated_text) {
            STATE.lastTrans = msg.translated_text;
            STATE.lastStatus = "Đang phát lồng tiếng & cập nhật phụ đề...";
          }
        } else if (msg.type === "tts.audio") {
          if (!STATE.active || STATE.ws !== ws) return;
          if (msg.audio_b64) {
            const ownedSessionId = STATE.sessionId;
            playTtsBase64(msg.audio_b64, timingReceipt, function () {
              handlePlaybackFailure(studioEl, ws, ownedSessionId);
            });
          } else if (msg.error) {
            STATE.lastStatus = `⚠ Lỗi tạo giọng đọc: ${msg.error}`;
          }
        } else if (msg.type === "ack") {
          ackCount += 1;
          STATE.lastStatus = `Đang hoạt động · đã nhận ${ackCount} đoạn âm thanh.`;
        } else if (msg.type === "settlement.updated" || msg.type === "usage.updated") {
          if (typeof msg.total_xu_consumed === "number") {
            STATE.spentXu = msg.total_xu_consumed;
          }
          if (typeof msg.balance_after === "number") {
            STATE.balanceXu = msg.balance_after;
            const balBadge = studioEl.querySelector("[data-lt-balance-pill]");
            if (balBadge) balBadge.textContent = `Số dư: ${msg.balance_after.toLocaleString("vi-VN")} Xu`;
          }
        } else if (msg.type === "session.error") {
          STATE.lastStatus = msg.message || msg.error_code || "Lỗi phiên dịch.";
          if (msg.error_code === "INSUFFICIENT_FUNDS") {
            stopStudioSession(studioEl, { userInitiated: false });
          }
        }
        updateStage(studioEl);
      } catch (_) {}
    };

    ws.onclose = async function (ev) {
      if (STATE.ws !== ws || !STATE.active) return;
      await stopStudioSession(studioEl, { userInitiated: false });
      if (STATE.ws !== ws || STATE.active) return;
      STATE.lastStatus = `Kết nối đã đóng (${ev.code}). Bấm Bắt đầu để kết nối lại.`;
      updateStage(studioEl);
    };
  }

  function mountStudioIfReady() {
    syncFocusModeClass();
    if (!isSubdubRoute()) return;
    const card = document.querySelector(".portal-subdub-extension-card");
    if (!card || card.querySelector("[data-lt-studio]")) return;

    const focusMode = isFocusLiveMode();
    const el = document.createElement("div");
    el.className = "portal-lt-studio";
    el.setAttribute("data-lt-studio", "true");
    el.innerHTML = `
      <div class="portal-lt-studio-head">
        <div class="portal-lt-studio-meta">
          <span class="portal-lt-pill" data-lt-account-pill>Đang kiểm tra tài khoản...</span>
          <span class="portal-lt-pill" data-lt-balance-pill>Số dư: — Xu</span>
          <span class="portal-lt-pill">Cước: 2x SubDub</span>
        </div>
        <div class="portal-lt-actions">
          ${
            focusMode
              ? '<a class="portal-lt-btn" href="/subdub">↩ Trang đầy đủ</a>'
              : '<button type="button" class="portal-lt-btn" data-lt-open-focus>🗗 Mở cửa sổ CHỈ Phụ đề &amp; Lồng tiếng</button>'
          }
        </div>
      </div>
      <div class="portal-lt-notice" data-lt-auth-notice hidden></div>
      <div class="portal-lt-controls">
        <div class="portal-lt-field">
          <label for="lt-mode-select">Chế độ</label>
          <select id="lt-mode-select" data-lt-mode>
            <option value="LIVE_DUB_BILINGUAL" selected>Lồng tiếng + Phụ đề song ngữ</option>
            <option value="CAPTION_TRANSLATE">Chỉ phụ đề dịch (Không lồng tiếng)</option>
            <option value="CAPTION_ONLY">Chỉ nhận diện phụ đề gốc</option>
          </select>
        </div>
        <div class="portal-lt-field">
          <label for="lt-source-lang-select">Ngôn ngữ video gốc</label>
          <select id="lt-source-lang-select" data-lt-source-lang>
            <option value="auto" selected>Tự động nhận diện</option>
            <option value="zh">Tiếng Trung (zh)</option>
            <option value="en">Tiếng Anh (en)</option>
            <option value="ja">Tiếng Nhật (ja)</option>
            <option value="ko">Tiếng Hàn (ko)</option>
          </select>
        </div>
        <div class="portal-lt-field">
          <label for="lt-lang-select">Dịch sang</label>
          <select id="lt-lang-select" data-lt-lang>
            <option value="vi" selected>Tiếng Việt (vi)</option>
            <option value="en">English (en)</option>
            <option value="zh">Tiếng Trung (zh)</option>
            <option value="ja">Tiếng Nhật (ja)</option>
          </select>
        </div>
        <div class="portal-lt-field">
          <label for="lt-voice-select">Giọng lồng tiếng</label>
          <select id="lt-voice-select" data-lt-voice>
            <option value="male" selected>Nam Minh (Giọng Nam)</option>
            <option value="female">Hoài My (Giọng Nữ)</option>
          </select>
        </div>
      </div>
      <div class="portal-lt-actions">
        <button type="button" class="portal-lt-btn portal-lt-btn--accent" data-lt-start>▶ Dịch &amp; Lồng tiếng Tab Chrome ngay</button>
        <button type="button" class="portal-lt-btn portal-lt-btn--danger" data-lt-stop hidden>⏹ Dừng phiên dịch</button>
        <button type="button" class="portal-lt-btn" data-lt-pip>❐ Phụ đề nổi (PiP)</button>
        <button type="button" class="portal-lt-btn" data-lt-mute>🔊 Âm thanh lồng tiếng: Bật</button>
        <button type="button" class="portal-lt-btn" data-lt-export hidden>⬇ Tải phụ đề (.srt)</button>
      </div>
      <div class="portal-lt-stage">
        <div class="portal-lt-caption-orig" data-lt-orig></div>
        <div class="portal-lt-caption-trans" data-lt-trans></div>
        <div class="portal-lt-status-row">
          <span data-lt-capture-health>Chưa đo được tín hiệu thu</span>
        </div>
        <div class="portal-lt-status-row">
          <span data-lt-status>Sẵn sàng chạy trực tiếp trên Tab Chrome.</span>
          <span data-lt-fee>Đã khấu trừ phiên này: 0 Xu</span>
        </div>
      </div>
      <details class="portal-lt-ext-details">
        <summary>Cài đặt Chrome Extension / Ứng dụng Chrome độc lập (Tùy chọn)</summary>
        <div class="portal-lt-ext-body">
          <p class="portal-lt-ext-note">
            Chrome không cho phép trang web tự nhét tiện ích chưa lên Chrome Web Store vào menu Tiện ích.
            Bạn có thể dùng ngay nút <strong>▶ Dịch &amp; Lồng tiếng Tab Chrome ngay</strong> ở trên, hoặc cài Extension thủ công 1 lần qua <code>chrome://extensions</code> (bật Developer mode → Load unpacked → chọn thư mục đã giải nén).
          </p>
          <div class="portal-lt-actions">
            <a class="portal-lt-btn" href="/api/v1/live-translate/extension-download" download="toan-aas-chrome-live-translate.zip">⬇ Tải Extension (.zip)</a>
            <button type="button" class="portal-lt-btn" data-lt-copy-ext-url>Copy chrome://extensions</button>
            <button type="button" class="portal-lt-btn" data-lt-install-chrome>Mở qua ứng dụng Chrome</button>
          </div>
        </div>
      </details>
    `;

    card.appendChild(el);
    updateInstallButtons();
    updateStage(el);
    refreshAccountAndWallet(el);

    const openFocusBtn = el.querySelector("[data-lt-open-focus]");
    if (openFocusBtn) {
      openFocusBtn.addEventListener("click", function () {
        const w = window.open(
          "/subdub?focus=live",
          "toanaas_live_subdub",
          "popup=yes,width=490,height=660,menubar=no,toolbar=no,location=no,status=no"
        );
        if (!w) {
          window.location.href = "/subdub?focus=live";
        }
      });
    }

    el.querySelector("[data-lt-install-chrome]").addEventListener("click", function () {
      triggerChromeAppInstall(el.querySelector("[data-lt-status]"));
    });

    el.querySelector("[data-lt-copy-ext-url]").addEventListener("click", async function (ev) {
      const btn = ev.currentTarget;
      try {
        await navigator.clipboard.writeText("chrome://extensions");
        btn.textContent = "Đã copy chrome://extensions!";
        const statusEl = el.querySelector("[data-lt-status]");
        if (statusEl) {
          statusEl.textContent = "Đã copy 'chrome://extensions' — mở tab mới, dán (Ctrl+V), bật Developer mode → Load unpacked → chọn thư mục đã giải nén.";
        }
        setTimeout(() => { btn.textContent = "Copy chrome://extensions"; }, 2500);
      } catch (_) {}
    });

    el.querySelector("[data-lt-start]").addEventListener("click", function () {
      startStudioSession(el);
    });

    el.querySelector("[data-lt-stop]").addEventListener("click", function () {
      stopStudioSession(el, { userInitiated: true });
    });

    el.querySelector("[data-lt-pip]").addEventListener("click", function () {
      openPipOverlay(el);
    });

    el.querySelector("[data-lt-mute]").addEventListener("click", function () {
      STATE.dubMuted = !STATE.dubMuted;
      if (STATE.dubMuted) clearPlaybackQueue();
      syncMuteUi(el);
    });

    el.querySelector("[data-lt-export]").addEventListener("click", async function () {
      if (!STATE.sessionId) return;
      const res = await fetch(
        `/api/v1/live-translate/sessions/${encodeURIComponent(STATE.sessionId)}/export?format=srt`,
        { credentials: "include" }
      );
      if (!res.ok) return;
      const data = await res.json();
      const blob = new Blob([data.content || ""], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `toanaas-live-${STATE.sessionId}.srt`;
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  const observer = new MutationObserver(function () {
    mountStudioIfReady();
  });

  function boot() {
    syncFocusModeClass();
    mountStudioIfReady();
    const root = document.getElementById("portal-main") || document.body;
    if (root) {
      observer.observe(root, { childList: true, subtree: true });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
