"""Play the live game with real mouse and keyboard input and report errors (dev tool).

Run: ~/workspace/tools/pw-venv/bin/python tools/playtest.py  -> writes out/playtest-*.png
"""
import subprocess
import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
PORT = 8766


def col_xy(bed, col):
    bx = [76, 492, 76, 492][bed]
    by = [110, 110, 410, 410][bed]
    return bx + col * 72 + 36, by + 100


def main() -> int:
    (ROOT / "out").mkdir(exist_ok=True)
    server = subprocess.Popen(["node", str(ROOT / "serve.ts"), "--port", str(PORT)], stdout=subprocess.PIPE)
    time.sleep(0.8)
    errors = []
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch()
            page = browser.new_page(viewport={"width": 1280, "height": 720})
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
            page.goto(f"http://localhost:{PORT}/?seed=3")
            page.wait_for_timeout(500)
            page.screenshot(path=str(ROOT / "out/playtest-0-help.png"))
            page.mouse.click(600, 300)  # dismiss help
            # sow radish (selected) into bed 1 cols 0-2, peas into bed 2
            page.keyboard.press("Digit2")
            for c in range(3):
                page.mouse.click(*col_xy(0, c))
            page.mouse.click(1010, 170)  # pea packet: select
            page.mouse.click(*col_xy(1, 0))
            page.mouse.click(*col_xy(1, 1))
            page.keyboard.press("Digit1")
            for c in range(3):
                page.mouse.click(*col_xy(0, c))
            page.mouse.move(*col_xy(1, 0))
            page.screenshot(path=str(ROOT / "out/playtest-1-day1.png"))
            status = page.locator("#status").text_content()
            print("status:", status)
            for day in range(4):
                page.keyboard.press("Enter")
                page.wait_for_timeout(300)
                if day == 0:
                    page.screenshot(path=str(ROOT / "out/playtest-2-dusk.png"))
                page.keyboard.press("Enter")
                page.wait_for_timeout(900)
                page.keyboard.press("Digit3")
                for c in range(3):
                    page.mouse.click(*col_xy(0, c))
                page.keyboard.press("Digit1")
                page.keyboard.press("KeyR")
                for b, c in [(0, 0), (0, 1), (0, 2), (1, 0), (1, 1)]:
                    page.mouse.click(*col_xy(b, c))
            page.mouse.click(948, 330)  # sell a radish
            page.mouse.move(*col_xy(0, 1))
            page.wait_for_timeout(200)
            page.screenshot(path=str(ROOT / "out/playtest-3-day5.png"))
            print("status:", page.locator("#status").text_content())
            browser.close()
    finally:
        server.terminate()
    for e in errors:
        print("ERROR:", e)
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
