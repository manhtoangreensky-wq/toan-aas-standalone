"""Music fixture must finish real startup before testing unrelated business contracts."""
import importlib
import threading

from tests.test_copyfast_music_directions import login, make_client


def test_music_fixture_login_waits_for_pending_startup_writer(tmp_path, monkeypatch):
    client = make_client(tmp_path, monkeypatch)
    application = importlib.import_module("app")
    database = importlib.import_module("copyfast_db")
    acquired, release = threading.Event(), threading.Event()

    def startup_writer():
        with database.transaction():
            acquired.set()
            assert release.wait(5)

    monkeypatch.setattr(application, "STARTUP_RECONCILIATION_STEPS",
                        [("fixture_writer", startup_writer)])
    releasing = threading.Timer(1.0, release.set)
    try:
        with client:
            assert acquired.wait(2)
            releasing.start()
            csrf = login(client, "fixture-startup-test@example.com")
            assert csrf
            assert client.app.state.copyfast_startup_reconciliation["status"] == "completed"
            assert client.app.state.copyfast_startup_reconciliation["failed_steps"] == []
    finally:
        release.set()
        releasing.cancel()
