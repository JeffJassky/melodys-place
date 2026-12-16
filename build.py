"""Build a portable file from the game folder only. No network or third-party packages."""
import base64
import re
from pathlib import Path

root = Path(__file__).resolve().parent


def data(path):
    mime = {".woff2": "font/woff2", ".webp": "image/webp"}[path.suffix]
    return f"data:{mime};base64," + base64.b64encode(path.read_bytes()).decode("ascii")


html = (root / "index.html").read_text()
css = (root / "game.css").read_text() + (root / "journey.css").read_text()
html=html.replace('<link rel="stylesheet" href="journey.css">','')
css += (root / "valley.css").read_text()
html=html.replace('<link rel="stylesheet" href="valley.css">','')
css += (root / "keepsakes.css").read_text()
html=html.replace('<link rel="stylesheet" href="keepsakes.css">','')
css = re.sub(r'art/[a-z]+\.(?:woff2|webp)', lambda m: data(root / m[0]), css)
html = re.sub(r'<link rel="stylesheet" href="game.css"\s*/?>', lambda _: f"<style>{css}</style>", html)
html = re.sub(r'<script src="([a-z]+\.js)"></script>',
              lambda m: "<script>\n" + (root / m[1]).read_text() + "\n</script>", html)
html = html.replace("art/cow.webp", data(root / "art/cow.webp"))
licenses = "\n".join(f.read_text() for f in sorted((root / "art").glob("*-license.txt")))
html = html.replace("</head>", "<!--\n" + licenses.replace("--", "–") + "\n-->\n</head>")
assert not re.search(r'(src="art/|url\(["\']?art/|<script src=|rel="stylesheet")', html)
out = root.parent / "Melodys-Place.html"
out.write_text(html)
print(out, out.stat().st_size, "bytes")

