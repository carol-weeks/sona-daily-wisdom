#!/usr/bin/env bash
# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Carol and Josh (jhdrummer3).
# Checks that scripts/linux-installer.sh installs from the copy with the newest release, even when
# the first copy it asks is behind. A small pretend GitHub runs on this computer; nothing is installed:
# the downloaded file only says which copy it came from.
set -euo pipefail
cd "$(dirname "$0")/.."
INSTALLER=$PWD/scripts/linux-installer.sh
ASSET=$(sed -n 's/^ASSET=//p' "$INSTALLER")
TOP=$(sed -n 's|^bash "\$WORK/\([^/]*\)/scripts/build-linux.sh".*|\1|p' "$INSTALLER")
REPOS=$(sed -n 's/^REPOS="\(.*\)"$/\1/p' "$INSTALLER")
T=$(mktemp -d /tmp/newest.XXXXXX); trap 'kill $SERVER 2>/dev/null || true; rm -rf "$T"' EXIT
set -- $REPOS
first=$1; newest=${3:-$2}
# The first copy is behind (1.0.0), the newest copy has 9.9.10 (sorted as a version, not as text), the rest 9.9.9.
for r in $REPOS; do
  v=9.9.9; [ "$r" = "$first" ] && v=1.0.0; [ "$r" = "$newest" ] && v=9.9.10
  mkdir -p "$T/srv/$r/x/$TOP/scripts"
  printf 'echo "INSTALLED FROM %s"\n' "$r" > "$T/srv/$r/x/$TOP/scripts/build-linux.sh"
  tar czf "$T/srv/$r/$ASSET" -C "$T/srv/$r/x" "$TOP"; echo "$v" > "$T/srv/$r/version"
done
cat > "$T/server.py" <<'PY'
import http.server, os, sys
root = sys.argv[1]
class H(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def answer(self, body):
        p = self.path.strip("/").split("/")
        repo = "/".join(p[:2]); d = os.path.join(root, repo)
        if not os.path.isdir(d): self.send_response(404); self.end_headers(); return
        if p[2:] == ["releases", "latest"]:
            self.send_response(302); self.send_header("Location", "/%s/releases/tag/v%s" % (repo, open(d + "/version").read().strip())); self.end_headers(); return
        if p[2:4] == ["releases", "tag"]: self.send_response(200); self.send_header("Content-Length", "0"); self.end_headers(); return
        if p[2:5] == ["releases", "latest", "download"]:
            data = open(os.path.join(d, p[5]), "rb").read()
            self.send_response(200); self.send_header("Content-Length", str(len(data))); self.end_headers()
            if body: self.wfile.write(data)
            return
        self.send_response(404); self.end_headers()
    def do_GET(self): self.answer(True)
    def do_HEAD(self): self.answer(False)
s = http.server.HTTPServer(("127.0.0.1", 0), H); print(s.server_port, flush=True); s.serve_forever()
PY
python3 "$T/server.py" "$T/srv" > "$T/port" & SERVER=$!
for i in $(seq 50); do [ -s "$T/port" ] && break; sleep 0.1; done
out=$(INSTALLER_GITHUB="http://127.0.0.1:$(cat "$T/port")" TMPDIR="$T" bash "$INSTALLER")
echo "$out" | grep -q "INSTALLED FROM $newest\$" || { echo "FAILED: wanted $newest"; echo "$out"; exit 1; }
echo "INSTALLER NEWEST OK ($newest, 9.9.10)"
