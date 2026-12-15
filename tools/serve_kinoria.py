"""Serve the captured client at its original root paths, logging missing files."""
import http.server, pathlib, urllib.parse
ROOT=pathlib.Path(__file__).resolve().parents[1]/'lab/kinoria'
class Handler(http.server.SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(ROOT),**kw)
 def do_GET(self):
  path=urllib.parse.urlsplit(self.path).path
  if path == '/details': self.path='/index.html'
  elif path in ['/shot','/archive','/about']:self.path='/bench/film_bench.html'
  super().do_GET()
http.server.ThreadingHTTPServer(('0.0.0.0',4177),Handler).serve_forever()
