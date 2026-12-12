"""GET /jobs?city=Pune&q=analyst — JSON, newest first."""
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import parse_qs, urlparse
import json

from jobfeed.feed import load, search


class JobsHandler(BaseHTTPRequestHandler):
    def _cors(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")

    def do_OPTIONS(self):
        self.send_response(204)
        self._cors()
        self.end_headers()

    def do_GET(self):
        u = urlparse(self.path)
        if u.path != "/jobs":
            self.send_error(404)
            return
        qs = parse_qs(u.query)
        city = qs.get("city", [None])[0]
        q = qs.get("q", [None])[0]
        body = json.dumps(search(load(), city=city, role_contains=q)).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self._cors()
        self.end_headers()
        self.wfile.write(body)


def main(port=8000):
    HTTPServer(("", port), JobsHandler).serve_forever()


if __name__ == "__main__":
    main()
