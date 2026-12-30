#!/bin/bash
# Tank Engineer Pro 160 / 073. macOS user setup. Compatible with Bash 3.2.
set -eu
umask 077
cd "$(dirname "$0")"
apk=Tank_Engineer_Pro_REV_073_ANDROID.apk
platform=$(uname -s)
[ "$platform" = Darwin ] || { echo "Run this installer on a Mac."; exit 1; }
[ "$(id -u)" -ne 0 ] || { echo "Use your normal Mac account to install this app."; exit 1; }
login_python=$(command -v python3 || true)
export PATH="/usr/bin:/bin:/usr/sbin:/sbin:/usr/local/bin:/opt/homebrew/bin:/opt/local/bin:$PATH"
unset NODE_OPTIONS NODE_PATH PYTHONPATH PYTHONHOME
base="$HOME/Library/Application Support/Tank Engineer Pro"
dest="$base/Build160"
prior="$base/Build159"
prior_owner="Tank Engineer Pro 159 • Revision 072"
prior_service="gui/$(id -u)/za.co.tasaprint.tankengineer.b159"
known_prior() {
    [ -d "$prior" ] && [ ! -L "$prior" ] && [ "$(cat "$prior/owner.txt" 2>/dev/null)" = "$prior_owner" ]
}
app="$HOME/Applications/Tank Engineer Pro.app"
link="$HOME/Desktop/Tank Engineer Pro.app"
owner="Tank Engineer Pro 160 • Revision 073"
probe=http://127.0.0.1:8751/__tank_engineer_desktop
marker="Tank Engineer Pro Build 160 Revision 073 Desktop"
sha() { shasum -a 256 "$1" | awk '{print $1}'; }
ask() { printf '%s [y/N] ' "$1"; read -r ans && case "$ans" in y|Y|yes|Yes|YES) return 0;; *) return 1;; esac; }
die() { echo "Setup stopped. $*" >&2; exit 1; }
echo
echo "$owner    |    Mac setup"
echo "Save your work. This installs for this account and keeps your browser data."
echo "One local service will start on demand and run until stopped or you log out."
echo "[1/5] Checking the active server and the install folder"
while status=$(curl -qfs --max-time 2 --noproxy '*' "$probe"); do
    if [ "$status" = "$marker" ]; then
        echo "This build is already running. Save work and use Stop Tank Engineer Pro in $dest."
    elif [ "$status" = "Tank Engineer Pro Build 159 Revision 072 Desktop" ] && known_prior && launchctl print "$prior_service" >/dev/null 2>&1; then
        ask "Save all jobs first. Stop the Build 159 background service and continue?" || die "No files changed. Reopen the installer when ready."
        launchctl bootout "$prior_service" || die "Unable to stop Build 159. Log out, sign in and retry."
        for ((j=0;j<40;j++)); do
            if ! curl -qfs --max-time 1 --noproxy '*' "$probe" >/dev/null; then break; fi
            sleep .25
        done
        continue
    elif [[ "$status" == "Tank Engineer Pro Build "* ]]; then
        echo "An earlier Tank Engineer server is running. Save work, then press Control-C in its old Terminal once."
    else
        die "A different program is using port 8751. Close it before installing."
    fi
    echo "Press Return to check again when the old server has stopped."
    read -r reply || exit 1
done
if nc -z -w 1 127.0.0.1 8751 2>/dev/null; then die "Port 8751 is busy. Save work and close the older program first."; fi
[ -f "$apk" ] && [ -d App/freecad ] || die "Extract the entire ZIP. Keep App and the Android APK beside this file."
mkdir -p "$base" "$HOME/Applications"
if [ -e "$dest" ] || [ -L "$dest" ]; then
    [ ! -L "$dest" ] && [ "$(cat "$dest/owner.txt" 2>/dev/null)" = "$owner" ] || die "Another folder already uses $dest. Move it aside first."
fi
if [ -e "$app" ] || [ -L "$app" ]; then
    [ ! -L "$app" ] && [ -f "$app/Contents/Resources/Scripts/main.scpt" ] || die "Another application already uses $app."
    current=$(sha "$app/Contents/Resources/Scripts/main.scpt")
    if [ -f "$dest/launcher.sha256" ] && [ "$current" = "$(cat "$dest/launcher.sha256")" ]; then
        echo "Updating Build 160 in place."
    elif known_prior && [ -f "$prior/launcher.sha256" ] && [ "$current" = "$(cat "$prior/launcher.sha256")" ]; then
        echo "Upgrading Build 159. Its application files will be preserved."
    else
        die "Unrecognised application at $app. Keep a backup and move it aside first."
    fi
fi
tmp=$(mktemp -d "$base/.setup160.XXXXXXXX")
stage="$tmp/Build160"
mkdir "$stage"
trap 'rm -rf "$tmp"' EXIT
echo "[2/5] Verifying and preparing the offline application and API library"
[ "$(sha "$apk")" = '@SHA@' ] || die "The Android package did not match Build 160. Download a fresh full ZIP."
unzip -q "$apk" 'assets/web/*' -d "$tmp"
mv "$tmp/assets/web" "$stage/web"
[ -f "$stage/web/rev002.css" ] && grep -iq 'revision[[:space:]]*073' "$stage/web/index.html" || die "Web files are incomplete."
cp App/desktop-server.cjs App/desktop-server.py App/study110.py "$stage/"
mkdir "$stage/freecad"
cp App/freecad/*.py App/freecad/*.cjs "$stage/freecad/"
cp App/FREECAD_SETUP.txt "$stage/" 2>/dev/null || :
for cfg in App/freecad-path.txt "$prior/freecad-path.txt" "$dest/freecad-path.txt"; do
    if [ -f "$cfg" ] && [ ! -L "$cfg" ]; then cp "$cfg" "$stage/freecad-path.txt"; fi
done
echo "$owner" >"$stage/owner.txt"
echo "[3/5] Finding a compatible local server runtime"
nodebin=''
pybin=''
check_node() { [[ "$1" = /* ]] && [ -x "$1" ] && "$1" -e 'process.exit(+process.versions.node.split(".")[0]>=18?0:1)' >/dev/null 2>&1 && "$1" --check "$stage/desktop-server.cjs" >/dev/null 2>&1; }
check_python() { [[ "$1" = /* ]] && [ -x "$1" ] && "$1" -I -B -c 'import http.server,sys,pathlib;assert sys.version_info >= (3,8);[compile(pathlib.Path(f).read_bytes(),f,"exec") for f in sys.argv[1:]]' "$stage/desktop-server.py" "$stage/study110.py" >/dev/null 2>&1; }
for p in "$(command -v node || true)" /usr/local/bin/node /opt/homebrew/bin/node /opt/local/bin/node "$HOME"/.nvm/versions/node/*/bin/node "$HOME"/.volta/bin/node "$base/runtime-22.23.2/bin/node"; do
    if check_node "$p"; then nodebin="$p"; break; fi
done
for p in /Library/Frameworks/Python.framework/Versions/Current/bin/python3 /opt/homebrew/bin/python3 /usr/local/bin/python3 /opt/local/bin/python3 "$login_python" "$(command -v python3 || true)" /Applications/FreeCAD.app/Contents/Resources/bin/python3; do
    [ "$p" != /usr/bin/python3 ] || xcode-select -p >/dev/null 2>&1 || continue
    if check_python "$p"; then pybin="$p"; break; fi
done
if [ -z "$nodebin$pybin" ]; then
    major=$(sw_vers -productVersion | cut -d. -f1)
    if [ "$major" -ge 11 ]; then
        ask "No runtime found. Download a verified private Node.js 22.23.2 runtime from nodejs.org for this account?" || die "Install Node 18+ or Python 3.8+ and rerun setup."
        case "$(uname -m)" in
            arm64) arch=arm64; pin=61130f394c1630d211dd50aecc4353d379480f36d3ac913cd85dbba1aed585c6 ;;
            x86_64) arch=x64; pin=58e99022c2ff89395576cc7fd4d98cea24bb68081475d5f88b801ee8729fb026 ;;
            *) die "Unsupported Mac processor." ;;
        esac
        bundle="node-v22.23.2-darwin-$arch"
        curl -qfL --proto '=https' --proto-redir '=https' --connect-timeout 20 --max-time 600 --retry 2 -o "$tmp/node.tgz" "https://nodejs.org/dist/v22.23.2/$bundle.tar.gz" || die "Cannot download Node. Check your connection, or install Python 3 and retry."
        [ "$(sha "$tmp/node.tgz")" = "$pin" ] || die "Node download hash mismatch. No runtime was installed."
        tar -xzf "$tmp/node.tgz" -C "$tmp" "$bundle/bin/node" "$bundle/LICENSE"
        check_node "$tmp/$bundle/bin/node" || die "This Node release cannot run on your Mac. Install Python 3 and retry."
        nodebin="$base/runtime-22.23.2/bin/node"
        [ ! -e "$base/runtime-22.23.2" ] || die "Move the damaged runtime-22.23.2 folder aside and reinstall."
        mv "$tmp/$bundle" "$base/runtime-22.23.2"
    else
        ask "No runtime found. Download and open the signed Python 3.14.7 installer for macOS 10.15+ from python.org? It may request administrator approval." || die "Install a compatible Python 3 and rerun setup."
        curl -qfL --proto '=https' --proto-redir '=https' --connect-timeout 20 --max-time 600 --retry 2 -o "$tmp/python.pkg" 'https://www.python.org/ftp/python/3.14.7/python-3.14.7-macos11.pkg' || die "Unable to download Python. Check your connection and retry."
        [ "$(sha "$tmp/python.pkg")" = 70c5239ad2d62925d2947e46921d0ddd3d35be3d2f0a2d50db33da507dbcb419 ] && pkgutil --check-signature "$tmp/python.pkg" || die "Python package verification failed."
        open "$tmp/python.pkg"
        echo "Finish the Python installation, then press Return here."
        read -r reply || exit 1
        pybin=/Library/Frameworks/Python.framework/Versions/3.14/bin/python3
        check_python "$pybin" || die "Python setup did not finish. Rerun this installer when ready."
    fi
fi
printf '%s\n' "$nodebin" >"$stage/node.path"
printf '%s\n' "$pybin" >"$stage/python.path"
echo "Selected runtime: ${nodebin:-$pybin}"
echo "[4/5] Building the application and the on-demand user service"
cat >"$stage/control.sh" <<'CONTROL'
#!/bin/bash
set -eu
umask 077
export PATH="/usr/bin:/bin:/usr/sbin:/sbin:/usr/local/bin:/opt/homebrew/bin:/opt/local/bin"
unset NODE_OPTIONS NODE_PATH PYTHONPATH PYTHONHOME
cd "$(dirname "$0")"
label=za.co.tasaprint.tankengineer.b160
domain="gui/$(id -u)"
target="$domain/$label"
url=http://127.0.0.1:8751
marker="Tank Engineer Pro Build 160 Revision 073 Desktop"
die() { echo "$*" >&2; exit 1; }
probe() { curl -qfs --max-time 1 --noproxy '*' "$url/__tank_engineer_desktop"; }
ready() {
    value=$(probe) || return 1
    if [ "$value" != "$marker" ]; then
        die "Port 8751 is occupied. Save work and close any older Tank Engineer server before reopening this app."
    fi
    curl -qfsI --max-time 2 --noproxy '*' "$url/index.html?rev=073" >/dev/null
}
case "$1" in
    serve)
        exec >>"$PWD/service.log" 2>&1
        n=$(cat node.path)
        p=$(cat python.path)
        if [ -x "$p" ]; then export TANK_PYTHON="$p"; fi
        if [ -x "$n" ]; then exec "$n" desktop-server.cjs --no-browser; fi
        if [ -x "$p" ]; then exec "$p" -B desktop-server.py --no-browser; fi
        die "Runtime moved or removed. Rerun INSTALL_MAC.command."
        ;;
    stop)
        if launchctl print "$target" >/dev/null 2>&1; then
            launchctl bootout "$target" || die "The app service could not stop. Save work and log out to stop this user session."
        fi
        ;;
    open)
        if ! ready; then
            if ! launchctl print "$target" >/dev/null 2>&1; then
                launchctl bootstrap "$domain" "$PWD/$label.plist" || launchctl print "$target" >/dev/null 2>&1 || die "Unable to register the Tank Engineer user service. Check your Mac background item settings."
            fi
            launchctl kickstart "$target" || die "Unable to start the Tank Engineer user service."
            for ((i=0;i<60;i++)); do
                if ready; then break; fi
                sleep 0.25
            done
            ready || die "Server unavailable. Check port 8751 and $PWD/service.log. If your runtime moved, rerun INSTALL_MAC.command."
        fi
        open "$url/index.html?rev=073" || die "Open $url/index.html?rev=073 in your usual browser."
        ;;
    *) die "Use open, stop or serve." ;;
esac
CONTROL
/bin/bash -n "$stage/control.sh"
escaped=$(printf '%s' "$dest" | sed 's/\&/\&amp;/g;s/</\&lt;/g;s/>/\&gt;/g')
label=za.co.tasaprint.tankengineer.b160
cat >"$stage/$label.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>Label</key><string>$label</string>
<key>ProgramArguments</key><array>
<string>/bin/bash</string><string>$escaped/control.sh</string><string>serve</string>
</array>
<key>RunAtLoad</key><false/>
<key>KeepAlive</key><false/>
</dict></plist>
PLIST
plutil -lint "$stage/$label.plist"
osacompile -o "$tmp/Tank Engineer Pro.app" <<'LAUNCH'
on run
    try
        set helper to (POSIX path of (path to home folder)) & "Library/Application Support/Tank Engineer Pro/Build160/control.sh"
        do shell script "/bin/bash " & quoted form of helper & " open"
    on error detail
        display alert "Tank Engineer Pro" message detail as critical
    end try
end run
LAUNCH
osacompile -o "$stage/Stop Tank Engineer Pro.app" <<'STOP'
on run
    display dialog "Save all projects before stopping the local server. Any active calculations could be interrupted." buttons {"Cancel", "Stop server"} default button "Cancel" with title "Tank Engineer Pro"
    try
        set helper to (POSIX path of (path to home folder)) & "Library/Application Support/Tank Engineer Pro/Build160/control.sh"
        do shell script "/bin/bash " & quoted form of helper & " stop"
    on error detail
        display alert "Tank Engineer Pro" message detail as critical
    end try
end run
STOP
[ -f "$tmp/Tank Engineer Pro.app/Contents/Resources/Scripts/main.scpt" ] || die "Could not create the application."
# Give the launcher the existing app logo where Mac icon tools are available.
# Keep the unmodified compiled app if icon generation or local signing fails.
branded="$tmp/Icon/Tank Engineer Pro.app"
make_icon() {
    [ -x /usr/bin/iconutil ] && [ -x /usr/bin/sips ] && [ -x /usr/bin/codesign ] && xcode-select -p >/dev/null 2>&1 || return 1
    [ -f "$stage/web/icon-512.png" ] && [ -f "$tmp/Tank Engineer Pro.app/Contents/Resources/applet.icns" ] || return 1
    local i size icons="$tmp/Tank.iconset"
    mkdir "$icons" "$tmp/Icon" || return 1
    for i in 16 32 128 256 512; do
        size="$i"x"$i"
        /usr/bin/sips -z "$i" "$i" "$stage/web/icon-512.png" --out "$icons/icon_$size.png" >/dev/null 2>&1 || return 1
        /usr/bin/sips -z "$((2*i))" "$((2*i))" "$stage/web/icon-512.png" --out "$icons/icon_$size@2x.png" >/dev/null 2>&1 || return 1
    done
    /usr/bin/ditto "$tmp/Tank Engineer Pro.app" "$branded" &&
        /usr/bin/iconutil -c icns -o "$tmp/Tank.icns" "$icons" &&
        cp "$tmp/Tank.icns" "$branded/Contents/Resources/applet.icns" &&
        /usr/bin/codesign --force --sign - "$branded" &&
        /usr/bin/codesign --verify --strict "$branded"
}
launcher="$tmp/Tank Engineer Pro.app"
if make_icon >/dev/null 2>&1; then launcher=$branded; fi
sha "$launcher/Contents/Resources/Scripts/main.scpt" >"$stage/launcher.sha256"
echo "[5/5] Installing and opening Tank Engineer Pro"
if [ -d "$dest" ]; then
    /bin/bash "$dest/control.sh" stop
    backup=$(mktemp -d "$base/previous160.XXXXXXXX")
    mv "$dest" "$backup/Build160"
    if [ -d "$app" ]; then mv "$app" "$backup/Tank Engineer Pro.app"; fi
    echo "Previous install kept in $backup"
elif [ -d "$app" ]; then
    backup=$(mktemp -d "$base/previous159.XXXXXXXX")
    mv "$app" "$backup/Tank Engineer Pro.app"
    echo "Previous launcher kept in $backup. Its original Build159 folder is unchanged."
fi
mv "$stage" "$dest"
mv "$launcher" "$app"
if [ -d "$HOME/Desktop" ] && [ ! -e "$link" ] && [ ! -L "$link" ]; then
    ln -s "$app" "$link" || echo "Desktop unavailable. Use the copy in your Applications folder."
fi
echo "Installed at $app"
echo "Next time, double-click Tank Engineer Pro. The local server runs in the background."
echo "Use your previous browser and profile for saved work. You can close this installer."
echo "To stop the service, open Stop Tank Engineer Pro in $dest or log out."
open "$app" || die "Installed. Double-click the app in your Applications folder to start."
