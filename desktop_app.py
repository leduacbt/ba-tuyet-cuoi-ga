"""
desktop_app.py — Native Windows Desktop Launcher for "Bà Tuyết Cưỡi Gà"
Bundles the self-contained HTML5 game inside an Edge WebView2 native window
with persistent localStorage for high scores and sound preferences.
"""

import os
import sys
import webview


def get_html_path():
    base_dir = getattr(sys, "_MEIPASS", os.path.dirname(os.path.abspath(__file__)))
    return os.path.join(base_dir, "BaTuyetCuoiGa.html")


def main():
    html_path = get_html_path()
    with open(html_path, "r", encoding="utf-8") as f:
        html_content = f.read()

    # Persistent storage folder in %LOCALAPPDATA%\BaTuyetCuoiGa
    app_data = os.path.join(
        os.environ.get("LOCALAPPDATA", os.path.expanduser("~")),
        "BaTuyetCuoiGa",
    )
    os.makedirs(app_data, exist_ok=True)

    window = webview.create_window(
        title="Bà Tuyết Cưỡi Gà — Diamond Flappy Pixel",
        html=html_content,
        width=440,
        height=790,
        min_size=(340, 560),
        resizable=True,
        background_color="#244f38",
        text_select=False,
    )

    webview.start(
        gui="edgechromium",
        private_mode=False,
        storage_path=app_data,
        debug=False,
    )


if __name__ == "__main__":
    main()
