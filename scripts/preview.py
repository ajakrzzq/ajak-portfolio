"""Serve the static site for private review, with no indexing or directory listings."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from os import environ
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
ASSETS = {'css', 'js', 'fonts', 'images', 'work', 'demos', 'jovi', 'kingshallcafe',
          'lumiere-hair-studio', 'novae'}
FILES = {'index.html', 'about.html', 'contact.html', 'services.html', 'work.html',
         'robots.txt', 'sitemap.xml'}


class Preview(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('X-Robots-Tag', 'noindex, nofollow')
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

    def send_head(self):
        path = Path(unquote(urlsplit(self.path).path).lstrip('/'))
        if path.parts and (any(p.startswith('.') for p in path.parts)
                           or (path.parts[0] not in ASSETS and str(path) not in FILES)
                           or not (ROOT / path).resolve().is_relative_to(ROOT)):
            return self.send_error(404)
        return super().send_head()

    def list_directory(self, path):
        return self.send_error(404)


if __name__ == '__main__':
    address = (environ.get('PREVIEW_HOST', '0.0.0.0'), int(environ.get('PORT', 3000)))
    with ThreadingHTTPServer(address, partial(Preview, directory=ROOT)) as server:
        server.serve_forever()
