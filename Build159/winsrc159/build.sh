#!/bin/bash
# Prepare these two files for the consolidated archive. No Windows binary or private key is needed on the build machine.
set -eu
test $# = 1
python3 - "$1" <<'PY'
from pathlib import Path
import sys,hashlib
out=Path("win159");out.mkdir(exist_ok=True)
h=hashlib.sha256(Path(sys.argv[1]).read_bytes()).hexdigest()
for name in ['INSTALL_WINDOWS.cmd','WindowsSetup.cs']:
    body=(Path("winsrc159")/name).read_text().replace('@SHA@',h)
    (out/name).write_bytes(body.replace('\n','\r\n').encode('ascii'))
PY
