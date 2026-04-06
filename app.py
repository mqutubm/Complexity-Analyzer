import os
import socket
import sys
import threading
import time
import webbrowser

PROJECT_DIR = os.path.join(os.path.dirname(__file__), "complexity_analyzer")
ROOT_DIR = os.path.dirname(__file__)
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)
if PROJECT_DIR not in sys.path:
    sys.path.insert(0, PROJECT_DIR)

from gui.server import app


if __name__ == "__main__":
    host = os.getenv("HOST", "127.0.0.1")
    port = int(os.getenv("PORT", "5000"))
    auto_open = os.getenv("AUTO_OPEN_BROWSER", "1").strip().lower() in ("1", "true", "yes")
    if auto_open:
        display_host = "127.0.0.1" if host in ("0.0.0.0", "::") else host
        url = f"http://{display_host}:{port}"

        def _open_browser():
            deadline = time.time() + 12.0
            while time.time() < deadline:
                try:
                    with socket.create_connection((display_host, port), timeout=0.4):
                        break
                except OSError:
                    time.sleep(0.25)
            try:
                if os.name == "nt":
                    os.startfile(url)
                else:
                    webbrowser.open_new_tab(url)
            except OSError:
                webbrowser.open_new_tab(url)

        threading.Thread(target=_open_browser, daemon=True).start()
    app.run(host=host, port=port, debug=False, use_reloader=False)
