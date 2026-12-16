"""Serve this static invitation site locally and reload the page when files change."""

from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import os
import time


ROOT = Path(__file__).resolve().parent
PORT = int(os.environ.get("PORT", "8000"))


def snapshot():
    current = []
    for path in ROOT.rglob("*"):
        if not path.is_file() or any(part in {".git", "__pycache__"} for part in path.parts):
            continue
        try:
            stat = path.stat()
            current.append((str(path.relative_to(ROOT)), stat.st_mtime_ns, stat.st_size))
        except OSError:
            pass
    return hash(tuple(sorted(current)))


class Handler(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript"}

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def do_GET(self):
        if self.path == "/__dev/revision":
            body = str(snapshot()).encode()
            self.send_response(200)
            self.send_header("Content-Type", "text/plain")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        super().do_GET()

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def copyfile(self, source, outputfile):
        if self.path.endswith(".html"):
            content = source.read()
            marker = b"</body>"
            client = b'''<script>(function(){let r="";async function c(){try{const n=await(await fetch("/__dev/revision",{cache:"no-store"})).text();if(r&&r!==n)location.reload();r=n}catch(e){}setTimeout(c,700)}c()})();</script>'''
            if marker in content:
                content = content.replace(marker, client + marker, 1)
            outputfile.write(content)
            return
        super().copyfile(source, outputfile)


if __name__ == "__main__":
    print(f"Development server: http://localhost:{PORT}", flush=True)
    ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
