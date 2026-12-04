#!/usr/bin/env python3
"""Local preview server for the repository root. Standard library only.

    python3 scripts/serve.py [port]      # default 4180

`python3 -m http.server` ignores Range requests, and without them a browser cannot
seek in the video. This server answers them, as real static hosting does.
"""
import os
import re
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent  # the repository is the site
CHUNK = 64 * 1024


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def send_head(self):
        self.remaining = None
        path = self.translate_path(self.path)
        match = re.fullmatch(r"bytes=(\d*)-(\d*)", self.headers.get("Range", ""))
        if not match or not os.path.isfile(path) or not any(match.groups()):
            return super().send_head()

        size = os.path.getsize(path)
        first, last = match.groups()
        if first:
            start, end = int(first), min(int(last), size - 1) if last else size - 1
        else:  # "bytes=-N" means the last N bytes
            start, end = max(size - int(last), 0), size - 1
        if start > end or start >= size:
            self.send_error(416, "Requested Range Not Satisfiable")
            return None

        self.remaining = end - start + 1
        self.send_response(206)
        self.send_header("Content-Type", self.guess_type(path))
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        self.send_header("Content-Length", str(self.remaining))
        self.end_headers()
        file = open(path, "rb")
        file.seek(start)
        return file

    def copyfile(self, source, output):
        if self.remaining is None:
            return super().copyfile(source, output)
        while self.remaining > 0:
            chunk = source.read(min(CHUNK, self.remaining))
            if not chunk:
                break
            output.write(chunk)
            self.remaining -= len(chunk)

    def end_headers(self):
        # No caching, so an edit shows up on reload.
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


class Server(ThreadingHTTPServer):
    # The default backlog of 5 drops connections when a browser asks for the page's
    # twenty-odd files at once (Chrome reports ERR_CONNECTION_RESET).
    request_queue_size = 128
    daemon_threads = True


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 4180
    print(f"Serving {ROOT} at http://localhost:{port}")
    try:
        Server(("127.0.0.1", port), Handler).serve_forever()
    except KeyboardInterrupt:
        pass
