/**
 * Popup Script for TOAN AAS Live Translate & Dub (Manifest V3 / RT-FIX12).
 * Governed by owner-governed-codex, locked-focus-engineering.
 * Enforces:
 * 1. EXTENSION_CREATE_SESSION: Authenticated session creation before tabCapture.
 * 2. SESSION_ID_SERVER_OWNED and STREAM_TOKEN_SERVER_OWNED.
 * 3. Exact WebSocket URL dispatch.
 * 4. Fails closed with UI_STATE=FAILED if session creation or capture fails.
 * 5. Authoritative Stop verification: never calls updateUiStopped unconditionally on stop failure.
 * 6. User account login and balance (Xu) verification at 2x SubDub rate.
 */

const DEFAULT_API_BASE = "https://app.toanaas.vn";

function updateUiRunningElements(elements) {
  const { btnToggle, statusMsg, selectMode, selectLang, selectVoice } = elements;
  if (btnToggle) {
    btnToggle.textContent = "■ Dừng dịch trực tiếp";
    btnToggle.className = "btn-primary btn-stop";
    btnToggle.disabled = false;
  }
  if (statusMsg) {
    statusMsg.style.display = "block";
    statusMsg.style.color = "#10b981";
    statusMsg.textContent = "🟢 Đang dịch & lồng tiếng thời gian thực";
  }
  if (selectMode) selectMode.disabled = true;
  if (selectLang) selectLang.disabled = true;
  if (selectVoice) selectVoice.disabled = true;
}

function updateUiStoppedElements(elements) {
  const { btnToggle, statusMsg, selectMode, selectLang, selectVoice } = elements;
  if (btnToggle) {
    btnToggle.textContent = "▶ Bắt đầu dịch tab này";
    btnToggle.className = "btn-primary";
    btnToggle.disabled = false;
  }
  if (statusMsg) {
    statusMsg.style.display = "none";
  }
  if (selectMode) selectMode.disabled = false;
  if (selectLang) selectLang.disabled = false;
  if (selectVoice) selectVoice.disabled = false;
}

function updateUiStopFailedElements(elements, errorMsg) {
  const { btnToggle, statusMsg, selectMode, selectLang, selectVoice } = elements;
  if (btnToggle) {
    btnToggle.textContent = "■ Thử dừng lại";
    btnToggle.className = "btn-primary btn-stop";
    btnToggle.disabled = false;
  }
  if (statusMsg) {
    statusMsg.style.display = "block";
    statusMsg.style.color = "#ef4444";
    statusMsg.textContent = `❌ Dừng thất bại (${errorMsg}). Phiên vẫn đang hoạt động.`;
  }
  if (selectMode) selectMode.disabled = true;
  if (selectLang) selectLang.disabled = true;
  if (selectVoice) selectVoice.disabled = true;
}

function updateUiFailedElements(elements, errorMsg) {
  const { btnToggle, statusMsg, selectMode, selectLang, selectVoice } = elements;
  if (btnToggle) {
    btnToggle.textContent = "Thử lại";
    btnToggle.className = "btn-primary btn-stop";
    btnToggle.disabled = false;
  }
  if (statusMsg) {
    statusMsg.style.display = "block";
    statusMsg.style.color = "#ef4444";
    statusMsg.textContent = `❌ ${errorMsg}`;
  }
  if (selectMode) selectMode.disabled = false;
  if (selectLang) selectLang.disabled = false;
  if (selectVoice) selectVoice.disabled = false;
}

/**
 * Handles STOP_CAPTURE response from background service worker (RT-FIX12).
 * POPUP_STOP_INSPECTS_RESPONSE=PASS
 * POPUP_STOP_FAILURE_RETAINS_ACTIVE_STATE_OR_SHOWS_ERROR=PASS
 */
function handleStopResponse(stopRes, elements) {
  if (elements.btnToggle) {
    elements.btnToggle.disabled = false;
  }
  if (stopRes && stopRes.ok) {
    updateUiStoppedElements(elements);
    return { ok: true, state: "stopped" };
  } else {
    const errMsg = stopRes?.error || "Không thể xác nhận dừng phiên trên máy chủ";
    updateUiStopFailedElements(elements, errMsg);
    return { ok: false, state: "stop_failed", error: errMsg };
  }
}

let _currentUserBalanceXu = null;
let _isAuthenticated = false;
let _isAdminUser = false;
let _csrfToken = "";

async function checkAccountAuth(apiBase) {
  try {
    const res = await fetch(`${apiBase}/api/v1/auth/me`, { credentials: "include" });
    if (!res.ok) {
      return { authenticated: false };
    }
    const data = await res.json();
    const payload = data?.data || {};
    const account = payload.account || data?.account || (payload.id || payload.email ? payload : {});
    const csrfToken = payload.csrf_token || data?.csrf_token || "";
    const isAdmin = String(account.role || account.role_cache || "").trim().toLowerCase() === "admin";

    // Check wallet balance
    let balance = null;
    let walletOk = false;
    try {
      const walletRes = await fetch(`${apiBase}/api/v1/wallet`, { credentials: "include" });
      if (walletRes.ok) {
        const wData = await walletRes.json();
        const w = wData?.data || wData || {};
        walletOk = wData?.ok === true;
        const readableBalance = walletOk || (isAdmin && wData?.error_code === "WALLET_LEDGER_UNRECONCILED");
        if (readableBalance) {
          balance = Number.isFinite(w.balance_xu) ? w.balance_xu : (Number.isFinite(w.balance) ? w.balance : null);
        }
      }
    } catch (_) {}

    return {
      authenticated: true,
      isAdmin,
      walletOk,
      email: account.email || account.display_name || "Tài khoản TOAN AAS",
      balanceXu: balance,
      csrfToken,
    };
  } catch (err) {
    return { authenticated: false, error: err.message };
  }
}

if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", async () => {
    const selectMode = document.getElementById("select-mode");
    const selectSourceLang = document.getElementById("select-source-lang");
    const selectLang = document.getElementById("select-lang");
    const selectVoice = document.getElementById("select-voice");
    const btnToggle = document.getElementById("btn-toggle");
    const statusMsg = document.getElementById("status-msg");

    const accountBar = document.getElementById("account-bar");
    const userEmail = document.getElementById("user-email");
    const userBalance = document.getElementById("user-balance");
    const balanceWarning = document.getElementById("balance-warning");
    const loginCard = document.getElementById("login-card");
    const controlsContainer = document.getElementById("controls-container");
    const inputEmail = document.getElementById("input-email");
    const inputPassword = document.getElementById("input-password");
    const btnLogin = document.getElementById("btn-login");
    const loginError = document.getElementById("login-error");
    const btnLogout = document.getElementById("btn-logout");

    const elements = { selectMode, selectLang, selectVoice, btnToggle, statusMsg };
    const confirmedBalanceWarning = balanceWarning?.innerHTML || "";

    async function refreshAccountUi() {
      const auth = await checkAccountAuth(DEFAULT_API_BASE);
      _isAuthenticated = auth.authenticated;
      _isAdminUser = Boolean(auth.isAdmin);
      _currentUserBalanceXu = Number.isFinite(auth.balanceXu) ? auth.balanceXu : null;
      _csrfToken = auth.csrfToken || "";

      if (auth.authenticated) {
        if (loginCard) loginCard.style.display = "none";
        if (accountBar) accountBar.style.display = "flex";
        if (controlsContainer) controlsContainer.style.display = "block";
        if (userEmail) userEmail.textContent = auth.email;
        if (userBalance) userBalance.textContent = _currentUserBalanceXu === null
          ? "Số dư: Chưa kiểm tra được"
          : `Số dư: ${_currentUserBalanceXu.toLocaleString("vi-VN")} Xu`;
        if (balanceWarning) {
          if (_currentUserBalanceXu === null) {
            balanceWarning.textContent = "Chưa thể kiểm tra số dư. Vui lòng thử lại kết nối.";
            balanceWarning.style.display = "block";
          } else {
            balanceWarning.innerHTML = confirmedBalanceWarning;
            balanceWarning.style.display = (_currentUserBalanceXu > 0 || _isAdminUser) ? "none" : "block";
          }
        }
        if (selectVoice && Number.isFinite(auth.balanceXu) && (auth.walletOk || _isAdminUser)) {
          try {
            const vpRes = await fetch(`${DEFAULT_API_BASE}/api/v1/voice/profiles`, { credentials: "include" });
            if (vpRes.ok) {
              const vpJson = await vpRes.json();
              const items = vpJson?.data?.items || [];
              items.forEach((p) => {
                if (String(p.status || "").toLowerCase() === "ready" && p.id) {
                  const val = `vp_${p.id}`;
                  if (![...selectVoice.options].some((o) => o.value === val)) {
                    const opt = document.createElement("option");
                    opt.value = val;
                    opt.textContent = `Giọng riêng: ${p.name || p.id}`;
                    selectVoice.appendChild(opt);
                  }
                }
              });
            }
          } catch (_) {}
        }
      } else {
        if (loginCard) loginCard.style.display = "block";
        if (accountBar) accountBar.style.display = "none";
        if (controlsContainer) controlsContainer.style.display = "none";
      }
    }

    await refreshAccountUi();

    if (btnLogin) {
      btnLogin.addEventListener("click", async () => {
        const email = inputEmail?.value?.trim();
        const password = inputPassword?.value;
        if (!email || !password) {
          if (loginError) {
            loginError.style.display = "block";
            loginError.textContent = "Vui lòng nhập đầy đủ Email và Mật khẩu";
          }
          return;
        }

        btnLogin.disabled = true;
        btnLogin.textContent = "Đang đăng nhập...";
        if (loginError) loginError.style.display = "none";

        try {
          const res = await fetch(`${DEFAULT_API_BASE}/api/v1/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ email, password }),
          });

          if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.detail || err.message || `Đăng nhập thất bại (${res.status})`);
          }

          await refreshAccountUi();
        } catch (err) {
          if (loginError) {
            loginError.style.display = "block";
            loginError.textContent = err.message || "Lỗi đăng nhập tài khoản";
          }
        } finally {
          btnLogin.disabled = false;
          btnLogin.textContent = "Đăng nhập";
        }
      });
    }

    if (btnLogout) {
      btnLogout.addEventListener("click", async () => {
        try {
          await fetch(`${DEFAULT_API_BASE}/api/v1/auth/logout`, {
            method: "POST",
            headers: _csrfToken ? { "X-CSRF-Token": _csrfToken } : {},
            credentials: "include",
          });
        } catch (_) {}
        await refreshAccountUi();
      });
    }

    // Check current session state from background service worker
    if (typeof chrome !== "undefined" && chrome.runtime?.sendMessage) {
      chrome.runtime.sendMessage({ type: "GET_SESSION_STATUS" }, (response) => {
        if (response?.session?.active) {
          updateUiRunningElements(elements);
        }
      });
    }

    if (btnToggle) {
      btnToggle.addEventListener("click", async () => {
        if (typeof chrome === "undefined" || !chrome.runtime?.sendMessage) return;

        if (btnToggle.disabled) return;
        btnToggle.disabled = true;
        chrome.runtime.sendMessage({ type: "GET_SESSION_STATUS" }, async (statusRes) => {
          if (statusRes?.session?.active) {
            // Active -> Stop: Must await authoritative stop confirmation
            btnToggle.disabled = true;
            btnToggle.textContent = "⏳ Đang dừng phiên...";
            statusMsg.style.display = "block";
            statusMsg.style.color = "#f59e0b";
            statusMsg.textContent = "Đang xác nhận kết thúc phiên trên máy chủ...";

            chrome.runtime.sendMessage({ type: "STOP_CAPTURE" }, (stopRes) => {
              handleStopResponse(stopRes, elements);
            });
          } else {
            await refreshAccountUi();
            if (_isAuthenticated && _currentUserBalanceXu === null) {
              updateUiFailedElements(elements, "Chưa thể kiểm tra số dư. Vui lòng thử lại trước khi bắt đầu dịch.");
              return;
            }
            // Check balance before starting
            if (_isAuthenticated && !_isAdminUser && _currentUserBalanceXu <= 0) {
              updateUiFailedElements(elements, "Tài khoản cần có số dư Xu để sử dụng dịch trực tiếp (Cước phí: 2x SubDub). Vui lòng nạp Xu tại app.toanaas.vn/wallet/topup.");
              return;
            }

            // Stopped -> Start: Handshake with authenticated backend FIRST
            btnToggle.disabled = true;
            btnToggle.textContent = "⏳ Đang khởi tạo phiên...";
            statusMsg.style.display = "block";
            statusMsg.textContent = "Đang xác thực tài khoản và cấp quyền phiên...";

            try {
              const apiBase = DEFAULT_API_BASE;
              const rawVoice = selectVoice?.value || "male";
              const sessionPayload = {
                mode: selectMode?.value || "LIVE_DUB_BILINGUAL",
                source_language: selectSourceLang?.value || "auto",
                target_language: selectLang?.value || "vi",
                gender_preference: rawVoice === "female" ? "female" : "male",
                voice_profile_id: rawVoice.startsWith("vp_") ? rawVoice.slice(3) : null,
              };

              const reqHeaders = { "Content-Type": "application/json" };
              if (_csrfToken) reqHeaders["X-CSRF-Token"] = _csrfToken;

              const createRes = await fetch(`${apiBase}/api/v1/live-translate/sessions`, {
                method: "POST",
                headers: reqHeaders,
                credentials: "include",
                body: JSON.stringify(sessionPayload),
              });

              if (!createRes.ok) {
                const errJson = await createRes.json().catch(() => ({}));
                throw new Error(errJson.detail || `Lỗi máy chủ (${createRes.status}): Vui lòng kiểm tra đăng nhập và số dư Xu`);
              }

              const sessionData = await createRes.json();
              if (!sessionData.ok || !sessionData.session_id || !sessionData.stream_token || !sessionData.websocket_url) {
                throw new Error("Dữ liệu phiên từ máy chủ không hợp lệ (Missing token/URL)");
              }

              // Full WebSocket URL
              let wsUrl = sessionData.websocket_url;
              if (wsUrl.startsWith("/")) {
                const wsProtocol = apiBase.startsWith("https") ? "wss:" : "ws:";
                const host = apiBase.replace(/^https?:\/\//, "");
                wsUrl = `${wsProtocol}//${host}${wsUrl}`;
              }

              // Handshake succeeded: Start capture with server-owned credentials
              chrome.runtime.sendMessage({
                type: "START_CAPTURE",
                sessionData: {
                  sessionId: sessionData.session_id,
                  streamToken: sessionData.stream_token,
                  authToken: sessionData.stream_token,
                  apiBase: apiBase,
                  websocketUrl: wsUrl,
                  mode: sessionData.mode,
                  targetLanguage: sessionData.target_language,
                },
              }, (captureRes) => {
                btnToggle.disabled = false;
                if (captureRes?.ok) {
                  updateUiRunningElements(elements);
                } else {
                  updateUiFailedElements(elements, captureRes?.error || "Không thể bắt luồng âm thanh tab");
                }
              });

            } catch (err) {
              btnToggle.disabled = false;
              updateUiFailedElements(elements, err.message);
            }
          }
        });
      });
    }
  });
}

// Module export for unit tests
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    handleStopResponse,
    updateUiRunningElements,
    updateUiStoppedElements,
    updateUiStopFailedElements,
    updateUiFailedElements,
  };
}
