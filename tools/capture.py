"""Take the screenshots listed in shots.json from the real game (dev tool, not part of the game).

Run: ~/workspace/tools/pw-venv/bin/python tools/capture.py   (serves game/ itself on port 8765)
Each shot is the canvas at 1280x720, saved as JPEG at the highest quality that fits in 256 KiB.
"""
import io
import json
import subprocess
import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "screenshots"
LIMIT = 256 * 1024
PORT = 8765


def main() -> int:
    shots = json.loads((ROOT / "shots.json").read_text())
    only = set(sys.argv[1:])
    OUT.mkdir(exist_ok=True)
    server = subprocess.Popen(["node", str(ROOT / "serve.ts"), "--port", str(PORT)], stdout=subprocess.PIPE)
    time.sleep(0.8)
    errors = []
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch()
            page = browser.new_page(viewport={"width": 1280, "height": 720}, device_scale_factor=1)
            page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
            page.on("pageerror", lambda e: errors.append(str(e)))
            for shot in shots:
                if only and shot["name"] not in only:
                    continue
                page.goto(f"http://localhost:{PORT}/{shot['query']}")
                page.wait_for_function("window.__shotReady === true", timeout=20000)
                canvas = page.locator("#game")
                for quality in (92, 88, 84, 80, 76, 72, 66, 60):
                    data = canvas.screenshot(type="jpeg", quality=quality)
                    if len(data) <= LIMIT:
                        break
                (OUT / shot["name"]).write_bytes(data)
                print(f"{shot['name']}: {len(data)} bytes at q{quality}")
            browser.close()
    finally:
        server.terminate()
    for e in errors:
        print("BROWSER ERROR:", e)
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
