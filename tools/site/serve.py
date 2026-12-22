"""Serve the built site as GitHub Pages does: /trust is trust.html, and anything missing is 404.html."""
import http.server, os, sys
ROOT = os.path.abspath(sys.argv[1]); PORT = int(sys.argv[2])
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def log_message(s, *a): pass
    def do_GET(s):
        path = s.path.split("?")[0].split("#")[0]; f = ROOT + path
        if path != "/" and not os.path.exists(f) and os.path.exists(f + ".html"): s.path = path + ".html"
        elif not os.path.exists(f):
            b = open(ROOT + "/404.html", "rb").read(); s.send_response(404); s.send_header("Content-Type", "text/html; charset=utf-8"); s.send_header("Content-Length", str(len(b))); s.end_headers(); s.wfile.write(b); return
        super().do_GET()
http.server.ThreadingHTTPServer(("127.0.0.1", PORT), H).serve_forever()
