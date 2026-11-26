#!/bin/bash
# tooncast setup.
#   setup.sh check             what is installed and what is missing (changes nothing)
#   setup.sh install           installs what is missing: Node, ffmpeg, Python packages, Remotion and its browser
#   setup.sh new 001-my-story  a new video folder in the workspace, ready to work in (it starts as the demo film)
#   setup.sh demo              the demo film as a project, rendered as a contact sheet of stills on an estimated
#                              timeline (proves the install works and shows the style; no voice needed)
# Shared installs live in ~/.tooncast (Python venv and Remotion node_modules, installed once for every video).
# Video folders live in $TOONCAST_HOME (default ~/tooncast-videos).
set -e
SKILL="$(cd "$(dirname "$0")/.." && pwd)"
HOME_DIR="${TOONCAST_HOME:-$HOME/tooncast-videos}"
SHARED="${TOONCAST_SHARED:-$HOME/.tooncast}"
VENV="$SHARED/venv"; KIT="$SHARED/kit"
ok() { printf "  \033[32mOK\033[0m       %s\n" "$1"; }
no() { printf "  \033[31mMISSING\033[0m  %s\n" "$1"; MISSING=1; }
have() { command -v "$1" >/dev/null 2>&1; }
OS="$(uname -s)"

pybin() {   # a Python the packages have wheels for (3.9 to 3.12 preferred)
  for p in python3.12 python3.11 python3.10 python3.13 python3; do
    if have $p && $p -c 'import sys; exit(0 if (3,9) <= sys.version_info[:2] <= (3,13) else 1)' 2>/dev/null; then echo $p; return; fi
  done
}

check() {
  MISSING=0
  echo "tooncast check ($OS)"
  if have node && [ "$(node -p 'process.versions.node.split(".")[0]')" -ge 20 ]; then ok "node $(node -v)"; else no "node 20 or newer"; fi
  have npm && ok "npm $(npm -v)" || no "npm"
  have ffmpeg && ok "ffmpeg" || no "ffmpeg"
  have ffprobe && ok "ffprobe" || no "ffprobe (comes with ffmpeg)"
  PY=$(pybin); [ -n "$PY" ] && ok "python $($PY -V 2>&1 | cut -d' ' -f2)" || no "python 3.9 to 3.12"
  if [ -x "$VENV/bin/python" ] && "$VENV/bin/python" -c "import numpy, faster_whisper" 2>/dev/null; then ok "python packages (numpy, faster-whisper)"; else no "python packages in $VENV"; fi
  [ -d "$KIT/node_modules/remotion" ] && ok "remotion $(node -p "require('$KIT/node_modules/remotion/package.json').version")" || no "remotion in $KIT"
  echo "  workspace: $HOME_DIR"
  [ -f "$HOME_DIR/channel.json" ] && ok "channel profile ($HOME_DIR/channel.json)" || echo "  (no channel profile yet: the skill asks for it on the first video)"
  [ "$MISSING" = 0 ] && echo "Everything is ready." || echo "Run: setup.sh install"
}

install() {
  mkdir -p "$SHARED"
  if [ "$OS" = Darwin ]; then
    if ! have brew; then
      echo "Homebrew is needed to install Node, ffmpeg and Python on a Mac. It asks for your Mac password, so run it yourself:"
      echo '  /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"'
      echo "then run setup.sh install again."; exit 1
    fi
    have node && [ "$(node -p 'process.versions.node.split(".")[0]')" -ge 20 ] || brew install node
    have ffmpeg || brew install ffmpeg
    [ -n "$(pybin)" ] || brew install python@3.12
  else
    NEED=""
    have node && [ "$(node -p 'process.versions.node.split(".")[0]')" -ge 20 ] || NEED="$NEED nodejs npm"
    have ffmpeg || NEED="$NEED ffmpeg"
    [ -n "$(pybin)" ] || NEED="$NEED python3 python3-venv"
    if [ -n "$NEED" ]; then
      echo "Install these with your package manager (needs your password), then run setup.sh install again:"
      echo "  sudo apt-get update && sudo apt-get install -y$NEED   (Node must be 20 or newer: https://nodejs.org)"; exit 1
    fi
  fi
  PY=$(pybin)
  if ! [ -x "$VENV/bin/python" ]; then echo "creating the Python environment in $VENV"; $PY -m venv "$VENV"; fi
  "$VENV/bin/python" -m pip install -q --upgrade pip
  "$VENV/bin/python" -m pip install -q numpy faster-whisper
  mkdir -p "$KIT"; cp "$SKILL/templates/remotion/package.json" "$KIT/package.json"
  echo "installing Remotion (a few minutes the first time)"
  (cd "$KIT" && npm install --no-fund --no-audit --loglevel=error)
  (cd "$KIT" && npx --yes remotion browser ensure >/dev/null 2>&1 || true)
  check
}

new() {
  NAME="$1"; [ -n "$NAME" ] || { echo "usage: setup.sh new 001-short-story"; exit 1; }
  D="$HOME_DIR/$NAME"; [ -e "$D" ] && { echo "$D already exists"; exit 1; }
  [ -d "$KIT/node_modules/remotion" ] || { echo "Remotion is not installed yet: run setup.sh install"; exit 1; }
  mkdir -p "$D"/{voice/raw,voice/orig,music,sfx,out}
  cp -R "$SKILL/templates/project/." "$D/"
  cp "$SKILL"/scripts/*.py "$SKILL"/scripts/finish.sh "$SKILL"/scripts/sheet.sh "$SKILL"/scripts/pace.sh "$D/"
  cp -R "$SKILL/templates/remotion" "$D/remotion"; rm -f "$D/remotion/package-lock.json"
  ln -s "$KIT/node_modules" "$D/remotion/node_modules"
  mkdir -p "$D/remotion/public/voice"
  printf '#!/bin/sh\nexec "%s" "$@"\n' "$VENV/bin/python" > "$D/py"; chmod +x "$D/py" "$D"/*.sh
  "$VENV/bin/python" - "$D" "$NAME" "$HOME_DIR/channel.json" <<'PY'
import json, sys, os
d, name, ch = sys.argv[1:4]
p = json.load(open(f'{d}/project.json')); p['slug'] = name
if os.path.exists(ch):
    c = json.load(open(ch)); th = json.load(open(f'{d}/remotion/src/theme.json'))
    for k in ('channel', 'tagline', 'disclaimer'):
        if c.get(k): th[k] = c[k]
    json.dump(th, open(f'{d}/remotion/src/theme.json', 'w'), indent=1)
    if c.get('voice'): p['voice'].update(c['voice'])
    if c.get('wpm'): p['wpm'] = c['wpm']
json.dump(p, open(f'{d}/project.json', 'w'), indent=1)
PY
  echo "$D"
}

demo() {
  D=$(new "${1:-000-demo}" | tail -1)
  cd "$D"
  ./py script2tts.py && ./py est-timeline.py && ./py checkcues.py
  cd remotion && node stills.mjs Video 0.5 out/demo 0.6 2.5 4 5.2 6.4 8 9.2 10.5 12 13.5 15.2 16.6 18 19.2 20.5 22 23.5 25 26.4 27.6 28.8 30 32 35 >/dev/null
  cd .. && bash sheet.sh remotion/out/demo
  echo "demo ready: $D (contact sheet in remotion/out/demo/sheet-01.jpg)"
}

case "$1" in
  check) check ;; install) install ;; new) new "$2" ;; demo) demo "$2" ;;
  *) echo "usage: setup.sh check | install | new 001-story | demo"; exit 1 ;;
esac
