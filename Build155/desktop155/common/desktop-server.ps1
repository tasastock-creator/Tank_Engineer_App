# Tank Engineer Pro Build 155 Revision 068 Desktop. Local TCP only; no administrator privileges needed.
$ErrorActionPreference = 'Stop'
$port = 8751
$url = 'http://127.0.0.1:8751/index.html?rev=068'
$marker = 'Tank Engineer Pro Build 155 Revision 068 Desktop'
$root = Join-Path $PSScriptRoot 'web'
$mime = @{
 '.html'='text/html; charset=utf-8'; '.css'='text/css; charset=utf-8'; '.js'='application/javascript; charset=utf-8'
 '.webmanifest'='application/manifest+json'; '.png'='image/png'; '.wasm'='application/wasm'
 '.gz'='application/gzip'; '.txt'='text/plain; charset=utf-8'; '.md'='text/plain; charset=utf-8'
}
$files = @{}
Get-ChildItem -LiteralPath $root -Recurse -File | ForEach-Object {
 if ($mime.ContainsKey($_.Extension) -and -not ($_.Attributes -band [IO.FileAttributes]::ReparsePoint)) {
  $relative = $_.FullName.Substring($root.Length).Replace('\','/'); $files[$relative] = $_
 }
}
if (-not $files.ContainsKey('/index.html')) { throw 'App files missing. Extract the complete ZIP first.' }
if (-not $files.ContainsKey('/rev002.css') -or [IO.File]::ReadAllText($files['/index.html'].FullName) -notmatch 'Revision\s+068') {
 throw 'Build 155 Revision 068 web files are missing or outdated. Extract the complete ZIP to a new folder.'
}
function Send-Reply($stream, [int]$code, [string]$reason, [string]$type, [byte[]]$bytes, [bool]$head) {
 $packet = "HTTP/1.1 $code $reason`r`nContent-Type: $type`r`nContent-Length: $($bytes.Length)`r`nConnection: close`r`nCache-Control: no-store, no-cache, must-revalidate`r`nX-Content-Type-Options: nosniff`r`nReferrer-Policy: no-referrer`r`nX-Frame-Options: DENY`r`n`r`n"
 $header = [Text.Encoding]::ASCII.GetBytes($packet)
 $stream.Write($header,0,$header.Length)
 if (-not $head -and $bytes.Length -gt 0) { $stream.Write($bytes,0,$bytes.Length) }
 $stream.Flush()
}
function Read-Header($stream) {
 $bytes = New-Object 'System.Collections.Generic.List[byte]'
 while ($bytes.Count -lt 16384) {
  $n = $stream.ReadByte()
  if ($n -lt 0) { return $null }
  $bytes.Add([byte]$n)
  $count=$bytes.Count
  if ($count -ge 4 -and $bytes[$count-4] -eq 13 -and $bytes[$count-3] -eq 10 -and $bytes[$count-2] -eq 13 -and $bytes[$count-1] -eq 10) { return [Text.Encoding]::ASCII.GetString($bytes.ToArray()) }
 }
 return $null
}
$listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback,$port)
try { $listener.ExclusiveAddressUse = $true; $listener.Start() }
catch {
 try {
  $wc = New-Object System.Net.WebClient
  $wc.Proxy = $null
  $body = $wc.DownloadString('http://127.0.0.1:8751/__tank_engineer_desktop')
  $wc.Dispose()
  if ($body -ceq $marker) { Write-Host 'Tank Engineer is already running.'; Start-Process $url; exit 0 }
 } catch {}
 Write-Error 'Revision 068 NOT started: port 8751 is occupied. Stop the previous Tank Engineer Terminal or command window (Ctrl+C), then run this launcher again. Do not clear browser data.'
 exit 1
}
Write-Host "$marker`nOpen: $url`nKeep this window open while working. Press Ctrl+C in this window to stop."
try { Start-Process $url } catch { Write-Host "Open manually: $url" }
try {
 while ($true) {
  if (-not $listener.Pending()) { Start-Sleep -Milliseconds 30; continue }
  $client=$listener.AcceptTcpClient()
  try {
   $client.ReceiveTimeout=3000; $client.SendTimeout=10000
   $stream=$client.GetStream()
   $request=Read-Header $stream
   if (-not $request) { continue }
   $lines=$request -split "`r`n"
   if ($lines[0] -notmatch '^([A-Z]+) ([^ ]+) HTTP/1\.[01]$') { continue }
   $method=$Matches[1]; $target=($Matches[2] -split '\?',2)[0]; $head=($method -ceq 'HEAD')
   $hostLines = @($lines | Where-Object { $_ -match '^Host:\s*' })
   if ($hostLines.Count -ne 1 -or $hostLines[0] -notmatch '^Host:\s*127\.0\.0\.1:8751\s*$') {
    Send-Reply $stream 403 'Forbidden' 'text/plain' ([Text.Encoding]::UTF8.GetBytes('Forbidden host')) $head
   } elseif ($method -cne 'GET' -and $method -cne 'HEAD') {
    Send-Reply $stream 405 'Method Not Allowed' 'text/plain' ([Text.Encoding]::UTF8.GetBytes('Read-only local server')) $head
   } elseif ($target -ceq '/__tank_engineer_desktop') {
    Send-Reply $stream 200 'OK' 'text/plain; charset=utf-8' ([Text.Encoding]::UTF8.GetBytes($marker)) $head
   } else {
    if ($target -ceq '/') { $target='/index.html' }
    if (-not $files.ContainsKey($target)) { Send-Reply $stream 404 'Not Found' 'text/plain' ([Text.Encoding]::UTF8.GetBytes('Not found')) $head }
    else {
     $f=$files[$target]
     Send-Reply $stream 200 'OK' $mime[$f.Extension] ([IO.File]::ReadAllBytes($f.FullName)) $head
    }
   }
  } catch { } finally { $client.Close() }
 }
} finally { $listener.Stop() }
