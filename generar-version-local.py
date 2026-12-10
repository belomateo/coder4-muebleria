from base64 import b64encode
from pathlib import Path


root = Path(__file__).resolve().parent
html = (root / "index.html").read_text(encoding="utf-8")
styles = (root / "styles.css").read_text(encoding="utf-8")
script = (root / "app.js").read_text(encoding="utf-8")

for name, mime in (
    ("sala.jpg", "image/jpeg"),
    ("geist.woff2", "font/woff2"),
    ("michroma.woff2", "font/woff2"),
):
    encoded = b64encode((root / name).read_bytes()).decode("ascii")
    styles = styles.replace(f"url({name})", f"url(data:{mime};base64,{encoded})")

html = html.replace('<link rel="stylesheet" href="styles.css">', f"<style>{styles}</style>")
html = html.replace('<script defer src="app.js"></script>', "")
html = html.replace("</body>", f"<script>{script}</script>\n</body>")
(root / "coder4-local.html").write_text(html, encoding="utf-8")
