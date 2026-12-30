#!/bin/bash
cd "$(dirname "$0")" || exit 1
printf "\nTANK ENGINEER PRO — BUILD 155 / REVISION 068 / APPLE MAC\nIf an older server is running, use Ctrl+C in its Terminal first.\nKeep this Terminal open while working. Use Ctrl+C to stop after saving.\n"
export PATH="/usr/local/bin:/opt/homebrew/bin:/opt/local/bin:$PATH"
for candidate in "$HOME"/.nvm/versions/node/*/bin/node; do
  if [ -x "$candidate" ] && ! command -v node >/dev/null 2>&1; then
    export PATH="$(dirname "$candidate"):$PATH"
  fi
done
status=0
if command -v node >/dev/null 2>&1; then
  node desktop-server.cjs "$@" || status=$?
elif command -v python3 >/dev/null 2>&1 && python3 -c 'import http.server' >/dev/null 2>&1; then
  python3 -B desktop-server.py "$@" || status=$?
elif [ -x "/Applications/FreeCAD.app/Contents/Resources/bin/python3" ]; then
  "/Applications/FreeCAD.app/Contents/Resources/bin/python3" -B desktop-server.py "$@" || status=$?
else
  printf '\nNode.js or Python 3 is required. Install a version supported by your Mac, then try again.\n'
  status=1
fi
if [ -t 0 ] && [ "$1" != "--no-browser" ]; then
  printf '\nPress Return to close this window.\n'
  read -r ignored
fi
exit "$status"
