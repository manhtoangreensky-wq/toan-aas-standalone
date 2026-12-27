"""Pure fake-unit tests for owned-Chrome shutdown in public auth placeholder test."""
from __future__ import annotations

import asyncio, contextlib, io, json, subprocess, sys
from pathlib import Path
from types import SimpleNamespace
import pytest

TESTS_DIR = Path(__file__).resolve().parent
if str(TESTS_DIR) not in sys.path:
    sys.path.insert(0, str(TESTS_DIR))
import test_public_auth_placeholder_contrast as contrast_mod

PORT = 9222
VALID_URL = f"ws://127.0.0.1:{PORT}/devtools/browser/123e4567-e89b-12d3-a456-426614174000"
POST_SEND_CASES = [
    ("recv_timeout", None), ("recv_closed", None), ("event_flood", None), ("exit_error", None),
    ("ok", ['{"id": 1, "error": {"message": "denied"}}']), ("ok", ["{not-json"]), ("ok", ["[]"]),
]


class FakeProcess:
    def __init__(self, *, polls=None, wait_outcomes=None) -> None:
        self._polls = list(polls if polls is not None else [None])
        self._wait_outcomes = list(wait_outcomes if wait_outcomes is not None else [0])
        self.events: list[tuple] = []

    def poll(self):
        self.events.append(("poll",))
        return self._polls.pop(0) if len(self._polls) > 1 else self._polls[0]

    def wait(self, timeout=None):
        self.events.append(("wait", timeout))
        outcome = self._wait_outcomes.pop(0) if self._wait_outcomes else 0
        if isinstance(outcome, BaseException):
            raise outcome
        return outcome

    def terminate(self) -> None:
        self.events.append(("terminate",))

    def kill(self) -> None:
        self.events.append(("kill",))


class FakeWebSocket:
    def __init__(self, log, *, mode="ok", responses=None) -> None:
        self._log, self._mode = log, mode
        self._responses = list(responses if responses is not None else ['{"id": 1, "result": {}}'])
        self.sent: list[str] = []
        self.recv_count = 0

    async def __aenter__(self):
        self._log.append(("enter",))
        if self._mode == "enter_error":
            raise asyncio.TimeoutError("open timeout")
        return self

    async def __aexit__(self, exc_type, exc, tb):
        self._log.append(("exit", exc_type))
        if self._mode == "exit_error":
            raise OSError("close failed")
        return False

    async def send(self, payload: str) -> None:
        self.sent.append(payload)
        self._log.append(("send", payload))
        if self._mode == "send_error":
            raise RuntimeError("send failed")
        if self._mode == "send_timeout":
            raise asyncio.TimeoutError("send timeout")

    async def recv(self) -> str:
        self.recv_count += 1
        self._log.append(("recv", self.recv_count))
        if self._mode == "recv_timeout":
            raise asyncio.TimeoutError("recv timeout")
        if self._mode == "recv_closed":
            raise EOFError("connection closed")
        if self._mode == "event_flood":
            return '{"method": "Target.noise"}'
        return self._responses.pop(0) if self._responses else '{"method": "Target.noise"}'


class FakePath:
    def __init__(self, value: str, css: str = "") -> None:
        self.value, self._css = value, css

    def __truediv__(self, part: str) -> FakePath:
        return FakePath(f"{self.value}/{part}", self._css)

    def read_text(self, encoding: str = "utf-8") -> str:
        return self._css

    def open(self, mode: str = "rb"):
        return contextlib.nullcontext(io.BytesIO())


def _install_connect(monkeypatch, log, **ws_kwargs):
    calls, sockets = [], []
    def fake_connect(url: str, **kwargs):
        calls.append((url, kwargs))
        log.append(("connect", url))
        ws = FakeWebSocket(log, **ws_kwargs)
        sockets.append(ws)
        return ws
    monkeypatch.setattr(contrast_mod, "websockets", SimpleNamespace(connect=fake_connect))
    return calls, sockets


def _signal_events(proc: FakeProcess) -> list[tuple]:
    return [e for e in proc.events if e[0] in {"wait", "terminate", "kill"}]


def test_graceful_browser_close_waits_without_signals(monkeypatch) -> None:
    proc = FakeProcess()
    calls, sockets = _install_connect(
        monkeypatch, proc.events,
        responses=['{"method": "Target.targetDestroyed"}', '{"id": true, "result": {}}', '{"id": 1, "result": {}}'],
    )
    contrast_mod._stop_owned_chrome(proc, VALID_URL, PORT)
    assert calls == [(VALID_URL, {"open_timeout": 2, "close_timeout": 2, "max_size": 65536})]
    assert [json.loads(p) for p in sockets[0].sent] == [{"id": 1, "method": "Browser.close"}]
    assert [e[0] for e in proc.events] == ["poll", "connect", "enter", "send", "recv", "recv", "recv", "exit", "wait"]
    assert proc.events[-2:] == [("exit", None), ("wait", 8)]


def test_already_exited_process_never_connects_or_signals(monkeypatch) -> None:
    proc = FakeProcess(polls=[0])
    calls, _ = _install_connect(monkeypatch, proc.events)
    contrast_mod._stop_owned_chrome(proc, VALID_URL, PORT)
    assert calls == [] and proc.events == [("poll",)]


@pytest.mark.parametrize("ws_url,port", [
    (None, PORT), ("", PORT), (VALID_URL, str(PORT)),
    (f"wss://127.0.0.1:{PORT}/devtools/browser/abc", PORT), (f"http://127.0.0.1:{PORT}/devtools/browser/abc", PORT),
    (f"ws://localhost:{PORT}/devtools/browser/abc", PORT), (f"ws://127.0.0.2:{PORT}/devtools/browser/abc", PORT),
    (f"ws://[::1]:{PORT}/devtools/browser/abc", PORT), (f"ws://127.0.0.1:{PORT + 1}/devtools/browser/abc", PORT),
    (f"ws://127.0.0.1:{PORT}0/devtools/browser/abc", PORT), (f"ws://127.0.0.1:{PORT}@evil.example/devtools/browser/abc", PORT),
    (f"ws://127.0.0.1:{PORT}/devtools/page/abc", PORT), (f"ws://127.0.0.1:{PORT}/devtools/browser/", PORT),
    (f"ws://127.0.0.1:{PORT}/devtools/browser/abc/extra", PORT), (f"ws://127.0.0.1:{PORT}/devtools/browser/abc?x=1", PORT),
    (f"ws://127.0.0.1:{PORT}/devtools/browser/abc#frag", PORT), (f"ws://127.0.0.1:{PORT}/devtools/browser/..", PORT),
    (f"ws://127.0.0.1:{PORT}/devtools/browser/abc\\def", PORT), (f"ws://127.0.0.1:{PORT}/devtools/browser/abc\n", PORT),
    (f"ws://127.0.0.1:{PORT}/devtools/browser/\u00e9", PORT), (f"ws://127.0.0.1:{PORT}/devtools/browser/{'a' * 129}", PORT),
    ("ws://127.0.0.1:0/devtools/browser/abc", 0), ("ws://127.0.0.1:65536/devtools/browser/abc", 65536),
    ("ws://127.0.0.1:1/devtools/browser/abc", True),
])
def test_invalid_url_or_port_never_connects_and_uses_fallback(monkeypatch, ws_url, port) -> None:
    proc = FakeProcess()
    calls, _ = _install_connect(monkeypatch, proc.events)
    contrast_mod._stop_owned_chrome(proc, ws_url, port)
    assert calls == [] and proc.events == [("poll",), ("poll",), ("terminate",), ("wait", 8)]


@pytest.mark.parametrize("mode", ["enter_error", "send_error", "send_timeout"])
def test_pre_send_failures_fall_back_immediately_to_terminate(monkeypatch, mode) -> None:
    proc = FakeProcess()
    calls, sockets = _install_connect(monkeypatch, proc.events, mode=mode)
    contrast_mod._stop_owned_chrome(proc, VALID_URL, PORT)
    assert len(calls) == 1 and sockets[0].recv_count == 0
    assert _signal_events(proc) == [("terminate",), ("wait", 8)]
    if mode == "enter_error":
        assert all(e[0] != "exit" for e in proc.events)
    else:
        assert [json.loads(p) for p in sockets[0].sent] == [{"id": 1, "method": "Browser.close"}]


@pytest.mark.parametrize("mode,responses", POST_SEND_CASES)
def test_post_send_lost_ack_or_error_waits_and_skips_signals_if_exited(monkeypatch, mode, responses) -> None:
    proc = FakeProcess()
    calls, sockets = _install_connect(monkeypatch, proc.events, mode=mode, responses=responses)
    contrast_mod._stop_owned_chrome(proc, VALID_URL, PORT)
    assert len(calls) == 1
    assert [json.loads(p) for p in sockets[0].sent] == [{"id": 1, "method": "Browser.close"}]
    assert _signal_events(proc) == [("wait", 8)]
    if mode == "event_flood":
        assert 1 <= sockets[0].recv_count <= 32


@pytest.mark.parametrize("mode,responses", POST_SEND_CASES)
def test_post_send_lost_ack_or_error_timeout_falls_back_to_terminate(monkeypatch, mode, responses) -> None:
    proc = FakeProcess(wait_outcomes=[subprocess.TimeoutExpired("chrome", 8), 0])
    calls, sockets = _install_connect(monkeypatch, proc.events, mode=mode, responses=responses)
    contrast_mod._stop_owned_chrome(proc, VALID_URL, PORT)
    assert len(calls) == 1
    assert [json.loads(p) for p in sockets[0].sent] == [{"id": 1, "method": "Browser.close"}]
    assert _signal_events(proc) == [("wait", 8), ("terminate",), ("wait", 8)]
    if mode == "event_flood":
        assert 1 <= sockets[0].recv_count <= 32


def test_post_send_lost_ack_timeout_escalates_kill_and_propagates(monkeypatch) -> None:
    t1, t2, t3 = subprocess.TimeoutExpired("chrome", 8), subprocess.TimeoutExpired("chrome", 8), subprocess.TimeoutExpired("chrome", 5)
    exited = FakeProcess(polls=[None, None, 0], wait_outcomes=[t1])
    _install_connect(monkeypatch, exited.events, mode="recv_timeout")
    contrast_mod._stop_owned_chrome(exited, VALID_URL, PORT)
    assert _signal_events(exited) == [("wait", 8)]
    stuck = FakeProcess(wait_outcomes=[t1, t2, t3])
    _install_connect(monkeypatch, stuck.events, mode="recv_timeout")
    with pytest.raises(subprocess.TimeoutExpired):
        contrast_mod._stop_owned_chrome(stuck, VALID_URL, PORT)
    assert _signal_events(stuck) == [("wait", 8), ("terminate",), ("wait", 8), ("kill",), ("wait", 5)]


def test_no_signal_if_process_exits_during_protocol_error(monkeypatch) -> None:
    proc = FakeProcess(polls=[None, 0])
    _install_connect(monkeypatch, proc.events, mode="recv_timeout")
    contrast_mod._stop_owned_chrome(proc, VALID_URL, PORT)
    assert all(e[0] not in {"terminate", "kill", "wait"} for e in proc.events)


def test_wait_timeouts_escalate_terminate_kill_and_propagate_final_failure(monkeypatch) -> None:
    t1, t2, t3 = subprocess.TimeoutExpired("chrome", 8), subprocess.TimeoutExpired("chrome", 8), subprocess.TimeoutExpired("chrome", 5)
    proc = FakeProcess(wait_outcomes=[t1, t2, 0])
    _install_connect(monkeypatch, proc.events)
    contrast_mod._stop_owned_chrome(proc, VALID_URL, PORT)
    assert _signal_events(proc) == [("wait", 8), ("terminate",), ("wait", 8), ("kill",), ("wait", 5)]
    stuck = FakeProcess(wait_outcomes=[t1, t2, t3])
    _install_connect(monkeypatch, stuck.events)
    with pytest.raises(subprocess.TimeoutExpired):
        contrast_mod._stop_owned_chrome(stuck, VALID_URL, PORT)
    assert _signal_events(stuck) == [("wait", 8), ("terminate",), ("wait", 8), ("kill",), ("wait", 5)]


@pytest.mark.parametrize("scenario,exc_type,match,expected_ws", [
    ("probe_error", RuntimeError, "probe boom", VALID_URL),
    ("early_monotonic_error", RuntimeError, "clock boom", None),
    ("readiness_exhausted", AssertionError, "did not become ready", None),
])
def test_caller_initializes_ws_url_and_always_calls_cleanup(monkeypatch, scenario, exc_type, match, expected_ws) -> None:
    css = f"--portal-light-placeholder: #5b7d86;\n--portal-muted: #456b77;\n{contrast_mod.GENERIC_ANCHOR}"
    proc, stop_calls, popen_kwargs, clock = FakeProcess(), [], {}, iter([0.0, 1.0, 26.0])
    def fake_popen(*_a, **kw): popen_kwargs.update(kw); return proc
    def fake_monotonic() -> float:
        if scenario == "early_monotonic_error":
            raise RuntimeError("clock boom")
        return next(clock, 26.0)
    def fake_urlopen(url: str, timeout: int = 1):
        if scenario == "readiness_exhausted":
            raise OSError("not ready")
        return contextlib.nullcontext(io.BytesIO(json.dumps({"webSocketDebuggerUrl": VALID_URL}).encode("utf-8")))
    async def fake_probe(ws_url: str, css_variants: dict[str, str]):
        raise RuntimeError("probe boom")
    monkeypatch.setattr(contrast_mod, "ROOT", FakePath("/fake-root", css))
    monkeypatch.setattr(contrast_mod, "Path", FakePath)
    monkeypatch.setattr(contrast_mod, "tempfile", SimpleNamespace(TemporaryDirectory=lambda prefix="": contextlib.nullcontext("/fake-tmp")))
    monkeypatch.setattr(contrast_mod, "find_free_port", lambda: PORT)
    monkeypatch.setattr(contrast_mod, "find_chrome_executable", lambda: "/fake/chrome")
    monkeypatch.setattr(contrast_mod, "subprocess", SimpleNamespace(check_output=lambda *a, **kw: css.encode("utf-8"), Popen=fake_popen, DEVNULL=subprocess.DEVNULL, TimeoutExpired=subprocess.TimeoutExpired))
    monkeypatch.setattr(contrast_mod, "time", SimpleNamespace(monotonic=fake_monotonic, sleep=lambda _s: None))
    monkeypatch.setattr(contrast_mod, "urllib", SimpleNamespace(request=SimpleNamespace(urlopen=fake_urlopen)))
    monkeypatch.setattr(contrast_mod, "_probe", fake_probe)
    monkeypatch.setattr(contrast_mod, "_stop_owned_chrome", lambda p, u, pt: stop_calls.append((p, u, pt)))
    with pytest.raises(exc_type, match=match):
        contrast_mod.test_public_auth_placeholder_contrast_matrix()
    assert popen_kwargs["stdout"] is subprocess.DEVNULL and stop_calls == [(proc, expected_ws, PORT)]