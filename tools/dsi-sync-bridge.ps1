# ============================================================================
# Unova Tactical Dex — Zero-Dependency DSi Wi-Fi Sync Bridge (v3.1)
# Connects READ-ONLY to Nintendo DSi FTP (DSi FTP / ftpd.nds) over home Wi-Fi
# and serves the synced .sav + Unova Tactical Dex UI over local/LAN HTTP.
# Uses admin-free .NET TcpListener + FtpWebRequest (no Node.js / Python needed!)
# ============================================================================

param(
  [int]$Port = 47200,
  [switch]$AllowLan,
  [switch]$OpenBrowser
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Web.Extensions

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$projectRoot = [System.IO.Path]::GetFullPath((Join-Path $scriptDir '..'))
$cacheDir = Join-Path $projectRoot 'sync-cache'
$backupsDir = Join-Path $cacheDir 'backups'
$latestSavPath = Join-Path $cacheDir 'latest.sav'
$metaPath = Join-Path $cacheDir 'meta.json'

if (-not (Test-Path $cacheDir)) { New-Item -ItemType Directory -Path $cacheDir -Force | Out-Null }
if (-not (Test-Path $backupsDir)) { New-Item -ItemType Directory -Path $backupsDir -Force | Out-Null }

$jsonSer = New-Object System.Web.Script.Serialization.JavaScriptSerializer
$jsonSer.MaxJsonLength = 8388608

function To-JsonStr($obj) {
  return $jsonSer.Serialize($obj)
}

function From-JsonStr([string]$text) {
  if ([string]::IsNullOrWhiteSpace($text)) { return @{} }
  return $jsonSer.DeserializeObject($text)
}

function Get-LocalLanIp() {
  try {
    $ifaces = [System.Net.NetworkInformation.NetworkInterface]::GetAllNetworkInterfaces() |
      Where-Object {
        $_.OperationalStatus -eq 'Up' -and
        $_.NetworkInterfaceType -ne 'Loopback' -and
        $_.Description -notmatch 'Virtual|Hyper-V|WSL|Bluetooth|Loopback|TAP|VPN|Cloudflare|WARP|WireGuard|Tailscale|ZeroTier|Wintun' -and
        $_.Name -notmatch 'WARP|Cloudflare|Tailscale|ZeroTier|vEthernet|WSL'
      }
    $fallback = $null
    foreach ($ni in $ifaces) {
      foreach ($ua in $ni.GetIPProperties().UnicastAddresses) {
        if ($ua.Address.AddressFamily -eq [System.Net.Sockets.AddressFamily]::InterNetwork) {
          $ip = $ua.Address.ToString()
          if ($ip -like '169.254.*' -or $ip -eq '172.16.0.2') { continue }
          if ($ip -like '192.168.*') { return $ip }
          if (-not $fallback) { $fallback = $ip }
        }
      }
    }
    if ($fallback) { return $fallback }
  } catch {}
  return '127.0.0.1'
}

function Test-PrivateHost([string]$hostStr) {
  if ([string]::IsNullOrWhiteSpace($hostStr)) { return $false }
  $h = $hostStr.Trim().ToLowerInvariant()
  if ($h -eq 'localhost' -or $h -eq '127.0.0.1' -or $h.EndsWith('.local')) { return $true }
  $ip = $null
  if ([System.Net.IPAddress]::TryParse($h, [ref]$ip)) {
    $bytes = $ip.GetAddressBytes()
    if ($bytes.Length -eq 4) {
      if ($bytes[0] -eq 10) { return $true }
      if ($bytes[0] -eq 127) { return $true }
      if ($bytes[0] -eq 192 -and $bytes[1] -eq 168) { return $true }
      if ($bytes[0] -eq 172 -and $bytes[1] -ge 16 -and $bytes[1] -le 31) { return $true }
    }
  }
  return $false
}

function Build-FtpUri([string]$ftpHost, [int]$ftpPort, [string]$remotePath) {
  $clean = ($remotePath -replace '\\', '/').Trim()
  if (-not $clean.StartsWith('/')) { $clean = '/' + $clean }
  $segs = $clean.Split('/') | Where-Object { $_ -ne '' } | ForEach-Object { [Uri]::EscapeDataString($_) }
  $encoded = '/' + ($segs -join '/')
  return "ftp://${ftpHost}:${ftpPort}${encoded}"
}

function New-ReadOnlyFtpRequest([string]$uri, [string]$method, [string]$user, [string]$pass) {
  $req = [System.Net.FtpWebRequest]([System.Net.WebRequest]::Create($uri))
  $req.Method = $method
  $req.UsePassive = $true
  $req.UseBinary = $true
  $req.EnableSsl = $false
  $req.KeepAlive = $false
  $req.Timeout = 10000
  $req.ReadWriteTimeout = 15000
  $uClean = if ([string]::IsNullOrWhiteSpace($user)) { '' } else { $user.Trim() }
  $pClean = if ([string]::IsNullOrWhiteSpace($pass)) { '' } else { $pass.Trim() }
  if ($uClean -ne '' -or $pClean -ne '') {
    $u = if ($uClean -eq '') { 'dsi' } else { $uClean }
    $req.Credentials = New-Object System.Net.NetworkCredential($u, $pClean)
  } else {
    $req.Credentials = New-Object System.Net.NetworkCredential('anonymous', 'anonymous@local')
  }
  return $req
}

function Format-FtpError([string]$rawMsg, [string]$ftpHost, [int]$ftpPort) {
  if ($rawMsg -match '530') {
    return "Sai ma PIN / mat khau dang nhap DSi (530). Hay kiem tra lai 4 so PIN dang hien tren man hinh DSi (PIN doi moi moi lan mo lai DSi FTP; neu nhap sai qua 5 lan DSi tam khoa 30 giay)."
  }
  return "Khong ket noi/tai duoc tu DSi (${ftpHost}:${ftpPort}): $rawMsg"
}

function Invoke-FtpDownload([string]$ftpHost, [int]$ftpPort, [string]$user, [string]$pass, [string]$remotePath) {
  $uri = Build-FtpUri $ftpHost $ftpPort $remotePath
  $req = New-ReadOnlyFtpRequest $uri ([System.Net.WebRequestMethods+Ftp]::DownloadFile) $user $pass
  $resp = $null
  $stream = $null
  $ms = $null
  try {
    $resp = $req.GetResponse()
    $stream = $resp.GetResponseStream()
    $ms = New-Object System.IO.MemoryStream
    $buf = New-Object byte[] 16384
    while (($read = $stream.Read($buf, 0, $buf.Length)) -gt 0) {
      $ms.Write($buf, 0, $read)
      if ($ms.Length -gt 8388608) { throw 'File vuot qua 8 MB (khong phai file save 512 KB).' }
    }
    return $ms.ToArray()
  } finally {
    if ($ms) { $ms.Dispose() }
    if ($stream) { $stream.Dispose() }
    if ($resp) { $resp.Close() }
  }
}

function Invoke-FtpList([string]$ftpHost, [int]$ftpPort, [string]$user, [string]$pass, [string]$dirPath) {
  $normDir = ($dirPath -replace '\\', '/').Trim()
  if ([string]::IsNullOrEmpty($normDir)) { $normDir = '/' }
  if (-not $normDir.StartsWith('/')) { $normDir = '/' + $normDir }
  $uri = Build-FtpUri $ftpHost $ftpPort $normDir
  if (-not $uri.EndsWith('/')) { $uri += '/' }

  $lines = @()
  $usedDetailed = $false
  try {
    $req = New-ReadOnlyFtpRequest $uri ([System.Net.WebRequestMethods+Ftp]::ListDirectoryDetails) $user $pass
    $resp = $req.GetResponse()
    try {
      $sr = New-Object System.IO.StreamReader($resp.GetResponseStream(), [System.Text.Encoding]::UTF8)
      $raw = $sr.ReadToEnd()
      $sr.Dispose()
      $lines = $raw -split "`r?`n" | Where-Object { -not [string]::IsNullOrWhiteSpace($_) }
      $usedDetailed = $true
    } finally { $resp.Close() }
  } catch {
    $req = New-ReadOnlyFtpRequest $uri ([System.Net.WebRequestMethods+Ftp]::ListDirectory) $user $pass
    $resp = $req.GetResponse()
    try {
      $sr = New-Object System.IO.StreamReader($resp.GetResponseStream(), [System.Text.Encoding]::UTF8)
      $raw = $sr.ReadToEnd()
      $sr.Dispose()
      $lines = $raw -split "`r?`n" | Where-Object { -not [string]::IsNullOrWhiteSpace($_) }
    } finally { $resp.Close() }
  }

  $entries = New-Object System.Collections.ArrayList
  foreach ($ln in $lines) {
    $t = $ln.Trim()
    if ($t -eq '' -or $t -like 'total *') { continue }
    $name = $t
    $isDir = $false
    $size = 0

    if ($usedDetailed) {
      if ($t -match '^([d\-l])[rwxstST\-]{9}\s+\S+\s+\S+\s+\S+\s+(\d+)\s+\S+\s+\S+\s+\S+\s+(.+)$') {
        $isDir = ($Matches[1] -eq 'd')
        $size = [long]$Matches[2]
        $name = $Matches[3].Trim()
      } elseif ($t -match '^\d{2}-\d{2}-\d{2,4}\s+\d{2}:\d{2}(?:AM|PM)?\s+(<DIR>|\d+)\s+(.+)$') {
        $isDir = ($Matches[1] -eq '<DIR>')
        if (-not $isDir) { $size = [long]$Matches[1] }
        $name = $Matches[2].Trim()
      } else {
        $isDir = ($name -notmatch '\.[a-zA-Z0-9]{1,5}$')
      }
    } else {
      if ($name.Contains('/')) { $name = $name.Substring($name.LastIndexOf('/') + 1) }
      $isDir = ($name -notmatch '\.[a-zA-Z0-9]{1,5}$')
    }

    if ($name -eq '.' -or $name -eq '..' -or [string]::IsNullOrWhiteSpace($name)) { continue }
    $childPath = if ($normDir -eq '/') { '/' + $name } else { $normDir.TrimEnd('/') + '/' + $name }
    $isSav = (-not $isDir) -and ($name -match '\.(sav|dsv)$')
    if ($isDir -or $isSav) {
      [void]$entries.Add(@{
        name = $name
        path = $childPath
        isDir = $isDir
        isSav = $isSav
        size = $size
      })
    }
  }

  $plainList = New-Object System.Collections.ArrayList
  foreach ($item in ($entries | Sort-Object @{Expression={ -not $_['isDir'] }}, @{Expression={ $_['name'] }})) {
    $h = @{
      name = [string]$item['name']
      path = [string]$item['path']
      isDir = [bool]$item['isDir']
      isSav = [bool]$item['isSav']
      size = [long]$item['size']
    }
    [void]$plainList.Add($h)
  }
  return @{ dir = $normDir; entries = $plainList.ToArray() }
}

function Save-CachedSave([byte[]]$bytes, [string]$fileName, [string]$sourceLabel) {
  if ($bytes.Length -lt 0x4C000) {
    throw "File tai ve qua nho ($($bytes.Length) bytes) - khong phai file save Pokemon White 2 (512 KB)."
  }
  $tmpPath = $latestSavPath + '.tmp'
  [System.IO.File]::WriteAllBytes($tmpPath, $bytes)
  Move-Item -LiteralPath $tmpPath -Destination $latestSavPath -Force

  $sha = [System.Security.Cryptography.SHA256]::Create()
  $hashHex = ([BitConverter]::ToString($sha.ComputeHash($bytes)) -replace '-', '').ToLowerInvariant().Substring(0, 16)
  $sha.Dispose()

  $stamp = (Get-Date).ToString('yyyyMMdd-HHmmss')
  $safeName = ($fileName -replace '[^a-zA-Z0-9._-]', '_')
  if ([string]::IsNullOrWhiteSpace($safeName)) { $safeName = 'white2.sav' }
  $backupFile = Join-Path $backupsDir "${stamp}_${safeName}"
  [System.IO.File]::WriteAllBytes($backupFile, $bytes)

  Get-ChildItem -LiteralPath $backupsDir -File | Sort-Object LastWriteTime -Descending | Select-Object -Skip 10 | Remove-Item -Force -ErrorAction SilentlyContinue

  $meta = @{
    fileName = $fileName
    source = $sourceLabel
    bytes = $bytes.Length
    etag = $hashHex
    syncedAt = (Get-Date).ToString('o')
  }
  [System.IO.File]::WriteAllText($metaPath, (To-JsonStr $meta), (New-Object System.Text.UTF8Encoding($false)))
  return $meta
}

function Read-CacheMeta() {
  if ((Test-Path $latestSavPath) -and (Test-Path $metaPath)) {
    try { return From-JsonStr (Get-Content -Raw -Encoding UTF8 $metaPath) } catch {}
  }
  return $null
}

$statusText = @{
  200 = 'OK'
  204 = 'No Content'
  400 = 'Bad Request'
  403 = 'Forbidden'
  404 = 'Not Found'
  405 = 'Method Not Allowed'
  500 = 'Internal Server Error'
  502 = 'Bad Gateway'
}

function Write-HttpResponse($stream, [int]$status, [string]$contentType, [byte[]]$bodyBytes, [hashtable]$extraHeaders = $null) {
  $reason = if ($statusText.ContainsKey($status)) { $statusText[$status] } else { 'OK' }
  $sb = New-Object System.Text.StringBuilder
  [void]$sb.Append("HTTP/1.1 $status $reason`r`n")
  [void]$sb.Append("Access-Control-Allow-Origin: *`r`n")
  [void]$sb.Append("Access-Control-Allow-Methods: GET, POST, OPTIONS`r`n")
  [void]$sb.Append("Access-Control-Allow-Headers: Content-Type`r`n")
  [void]$sb.Append("Access-Control-Allow-Private-Network: true`r`n")
  [void]$sb.Append("Access-Control-Expose-Headers: X-Sync-Time, X-Sync-Name, ETag`r`n")
  [void]$sb.Append("Connection: close`r`n")
  if ($contentType) { [void]$sb.Append("Content-Type: $contentType`r`n") }
  if ($extraHeaders) {
    foreach ($k in $extraHeaders.Keys) {
      [void]$sb.Append("${k}: $($extraHeaders[$k])`r`n")
    }
  }
  $len = if ($bodyBytes) { $bodyBytes.Length } else { 0 }
  [void]$sb.Append("Content-Length: $len`r`n`r`n")
  $hdrBytes = [System.Text.Encoding]::ASCII.GetBytes($sb.ToString())
  $stream.Write($hdrBytes, 0, $hdrBytes.Length)
  if ($len -gt 0) { $stream.Write($bodyBytes, 0, $len) }
  $stream.Flush()
}

function Send-Json($stream, [int]$status, $obj) {
  $bytes = [System.Text.Encoding]::UTF8.GetBytes((To-JsonStr $obj))
  Write-HttpResponse $stream $status 'application/json; charset=utf-8' $bytes @{ 'Cache-Control' = 'no-store' }
}

function Read-HttpRequest($stream) {
  $ms = New-Object System.IO.MemoryStream
  $buf = New-Object byte[] 4096
  $hdrEnd = -1
  while ($hdrEnd -lt 0) {
    $n = $stream.Read($buf, 0, $buf.Length)
    if ($n -le 0) { break }
    $ms.Write($buf, 0, $n)
    $arr = $ms.ToArray()
    for ($i = 0; $i -le $arr.Length - 4; $i++) {
      if ($arr[$i] -eq 13 -and $arr[$i+1] -eq 10 -and $arr[$i+2] -eq 13 -and $arr[$i+3] -eq 10) {
        $hdrEnd = $i + 4
        break
      }
    }
    if ($ms.Length -gt 65536) { break }
  }
  if ($hdrEnd -lt 0) { return $null }

  $allBytes = $ms.ToArray()
  $hdrStr = [System.Text.Encoding]::ASCII.GetString($allBytes, 0, $hdrEnd - 4)
  $lines = $hdrStr -split "`r`n"
  if ($lines.Count -lt 1) { return $null }
  $reqParts = $lines[0].Split(' ')
  if ($reqParts.Length -lt 2) { return $null }

  $method = $reqParts[0].ToUpperInvariant()
  $rawTarget = $reqParts[1]
  $qIdx = $rawTarget.IndexOf('?')
  $path = if ($qIdx -ge 0) { $rawTarget.Substring(0, $qIdx) } else { $rawTarget }

  $contentLength = 0
  for ($i = 1; $i -lt $lines.Count; $i++) {
    $colon = $lines[$i].IndexOf(':')
    if ($colon -gt 0) {
      $k = $lines[$i].Substring(0, $colon).Trim().ToLowerInvariant()
      $v = $lines[$i].Substring($colon + 1).Trim()
      if ($k -eq 'content-length') { $contentLength = [int]$v }
    }
  }

  $bodyStr = ''
  if ($contentLength -gt 0 -and $contentLength -le 2097152) {
    $bodyMs = New-Object System.IO.MemoryStream
    $already = $allBytes.Length - $hdrEnd
    if ($already -gt 0) {
      $take = [Math]::Min($already, $contentLength)
      $bodyMs.Write($allBytes, $hdrEnd, $take)
    }
    while ($bodyMs.Length -lt $contentLength) {
      $rem = [int]($contentLength - $bodyMs.Length)
      $n = $stream.Read($buf, 0, [Math]::Min($buf.Length, $rem))
      if ($n -le 0) { break }
      $bodyMs.Write($buf, 0, $n)
    }
    $bodyStr = [System.Text.Encoding]::UTF8.GetString($bodyMs.ToArray())
    $bodyMs.Dispose()
  }
  $ms.Dispose()
  return @{ method = $method; path = $path; body = $bodyStr }
}

$mimeTypes = @{
  '.html' = 'text/html; charset=utf-8'
  '.css'  = 'text/css; charset=utf-8'
  '.js'   = 'application/javascript; charset=utf-8'
  '.json' = 'application/json; charset=utf-8'
  '.png'  = 'image/png'
  '.ico'  = 'image/x-icon'
  '.svg'  = 'image/svg+xml'
  '.webp' = 'image/webp'
}

$localUrl = "http://127.0.0.1:${Port}/"

# Graceful check: if Bridge is already running on this port, just open the app instead of crashing
try {
  $ProgressPreference = 'SilentlyContinue'
  $existing = Invoke-RestMethod -Uri "http://127.0.0.1:${Port}/api/ping" -TimeoutSec 1
  if ($existing -and $existing.app -eq 'unova-dsi-bridge') {
    Write-Host "DSi Wi-Fi Sync Bridge dang chay san tai $localUrl!" -ForegroundColor Green
    if ($OpenBrowser) {
      $edge = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
      if (Test-Path $edge) {
        Start-Process -FilePath $edge -ArgumentList @("--app=$localUrl", '--window-size=1220,840', '--no-first-run')
      } else {
        Start-Process $localUrl
      }
    }
    exit 0
  }
} catch {}

$bindAddr = if ($AllowLan) { [System.Net.IPAddress]::Any } else { [System.Net.IPAddress]::Loopback }
$listener = [System.Net.Sockets.TcpListener]::new($bindAddr, $Port)
$listener.Start()
$lanEnabled = [bool]$AllowLan

$lanIp = Get-LocalLanIp
$lanUrl = "http://${lanIp}:${Port}/"

Write-Host '================================================================' -ForegroundColor Cyan
Write-Host '  Unova Tactical Dex — DSi Wi-Fi Sync Bridge (v3.1, Read-Only)' -ForegroundColor Cyan
Write-Host '================================================================' -ForegroundColor Cyan
Write-Host "  Local URL : $localUrl" -ForegroundColor Green
if ($lanEnabled) {
  Write-Host "  Phone LAN : $lanUrl  (mo tren dien thoai cung Wi-Fi!)" -ForegroundColor Green
} else {
  Write-Host '  Che do    : Localhost (chay kem -AllowLan de mo tu dien thoai)' -ForegroundColor Yellow
}
Write-Host '  An toan   : 100% CHI DOC (khong bao gio ghi len the SD/NAND DSi)' -ForegroundColor Gray
Write-Host '  Nhan Ctrl+C de dung Bridge.' -ForegroundColor Gray
Write-Host ''

if ($OpenBrowser) {
  $edge = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
  if (Test-Path $edge) {
    Start-Process -FilePath $edge -ArgumentList @("--app=$localUrl", '--window-size=1220,840', '--no-first-run')
  } else {
    Start-Process $localUrl
  }
}

try {
  while ($true) {
    $client = $listener.AcceptTcpClient()
    $client.ReceiveTimeout = 10000
    $client.SendTimeout = 15000
    $stream = $client.GetStream()
    try {
      $req = Read-HttpRequest $stream
      if (-not $req) { continue }
      $method = $req.method
      $path = $req.path

      if ($method -eq 'OPTIONS') {
        Write-HttpResponse $stream 204 '' $null
        continue
      }

      if ($path -eq '/api/ping' -and $method -eq 'GET') {
        $meta = Read-CacheMeta
        Send-Json $stream 200 @{
          ok = $true
          app = 'unova-dsi-bridge'
          version = '3.1'
          port = $Port
          lanEnabled = $lanEnabled
          localUrl = $localUrl
          lanUrl = $lanUrl
          hasCachedSave = [bool]($meta -ne $null)
          lastSyncAt = if ($meta) { $meta['syncedAt'] } else { '' }
          lastFileName = if ($meta) { $meta['fileName'] } else { '' }
          etag = if ($meta) { $meta['etag'] } else { '' }
        }
        continue
      }

      if ($path -eq '/api/latest.sav' -and $method -eq 'GET') {
        $meta = Read-CacheMeta
        if (-not $meta -or -not (Test-Path $latestSavPath)) {
          Send-Json $stream 404 @{ ok = $false; error = 'Chua co file save nao duoc dong bo.' }
          continue
        }
        $bytes = [System.IO.File]::ReadAllBytes($latestSavPath)
        Write-HttpResponse $stream 200 'application/octet-stream' $bytes @{
          'ETag' = $meta['etag']
          'X-Sync-Time' = $meta['syncedAt']
          'X-Sync-Name' = [Uri]::EscapeDataString($meta['fileName'])
          'Cache-Control' = 'no-store'
        }
        continue
      }

      if ($path -eq '/api/browse-ftp' -and $method -eq 'POST') {
        $body = From-JsonStr $req.body
        $ftpHost = [string]$body['host']
        $ftpPort = if ($body['port']) { [int]$body['port'] } else { 21 }
        $user = if ($body['user']) { [string]$body['user'] } else { '' }
        $pass = if ($body['pass']) { [string]$body['pass'] } else { '' }
        $dir = if ($body['dir']) { [string]$body['dir'] } else { '' }

        if (-not (Test-PrivateHost $ftpHost)) {
          Send-Json $stream 400 @{ ok = $false; error = 'Chi cho phep ket noi IP mang noi bo (VD: 192.168.x.x).' }
          continue
        }

        $result = $null
        try {
          if ([string]::IsNullOrWhiteSpace($dir)) {
            try {
              $result = Invoke-FtpList $ftpHost $ftpPort $user $pass '/sd'
            } catch {
              if ($_.Exception.Message -match '530') { throw }
              $result = Invoke-FtpList $ftpHost $ftpPort $user $pass '/'
            }
          } else {
            $result = Invoke-FtpList $ftpHost $ftpPort $user $pass $dir
          }
        } catch {
          Send-Json $stream 502 @{ ok = $false; error = (Format-FtpError $_.Exception.Message $ftpHost $ftpPort) }
          continue
        }
        Send-Json $stream 200 @{ ok = $true; dir = $result.dir; entries = $result.entries }
        continue
      }

      if ($path -eq '/api/sync-ftp' -and $method -eq 'POST') {
        $body = From-JsonStr $req.body
        $ftpHost = [string]$body['host']
        $ftpPort = if ($body['port']) { [int]$body['port'] } else { 21 }
        $user = if ($body['user']) { [string]$body['user'] } else { '' }
        $pass = if ($body['pass']) { [string]$body['pass'] } else { '' }
        $remotePath = ([string]$body['remotePath']).Trim()

        if (-not (Test-PrivateHost $ftpHost)) {
          Send-Json $stream 400 @{ ok = $false; error = 'Chi cho phep ket noi IP mang noi bo (VD: 192.168.x.x).' }
          continue
        }
        if ([string]::IsNullOrWhiteSpace($remotePath)) {
          Send-Json $stream 400 @{ ok = $false; error = 'Chua nhap duong dan file .sav tren the SD DSi. Bam "Duyet the SD" de chon file!' }
          continue
        }

        $clean = ($remotePath -replace '\\', '/').Trim()
        $candidates = New-Object System.Collections.ArrayList
        if ($clean.StartsWith('/sd/')) {
          [void]$candidates.Add($clean)
          [void]$candidates.Add($clean.Substring(3))
        } elseif ($clean.StartsWith('/')) {
          [void]$candidates.Add($clean)
          [void]$candidates.Add('/sd' + $clean)
        } else {
          [void]$candidates.Add('/sd/' + $clean)
          [void]$candidates.Add('/' + $clean)
        }

        $downloaded = $null
        $resolved = $null
        $lastErr = ''
        foreach ($cand in $candidates) {
          try {
            $downloaded = Invoke-FtpDownload $ftpHost $ftpPort $user $pass $cand
            $resolved = $cand
            break
          } catch {
            $lastErr = $_.Exception.Message
            if ($lastErr -match '530') { break }
          }
        }

        if (-not $downloaded) {
          Send-Json $stream 502 @{ ok = $false; error = (Format-FtpError $lastErr $ftpHost $ftpPort) }
          continue
        }

        $fileName = [System.IO.Path]::GetFileName($resolved)
        $meta = Save-CachedSave $downloaded $fileName "ftp://${ftpHost}:${ftpPort}${resolved}"
        Write-Host "[$(Get-Date -Format 'HH:mm:ss')] Synced $fileName ($($meta['bytes']) bytes) from $ftpHost`:$ftpPort" -ForegroundColor Green
        Send-Json $stream 200 @{
          ok = $true
          fileName = $meta['fileName']
          resolvedPath = $resolved
          bytes = $meta['bytes']
          syncedAt = $meta['syncedAt']
          etag = $meta['etag']
        }
        continue
      }

      if ($path -eq '/api/sync-local' -and $method -eq 'POST') {
        $body = From-JsonStr $req.body
        $localPath = ([string]$body['localPath']).Trim().Trim('"')
        if ([string]::IsNullOrWhiteSpace($localPath) -or -not (Test-Path -LiteralPath $localPath -PathType Leaf)) {
          Send-Json $stream 404 @{ ok = $false; error = 'Khong tim thay file save tren may.' }
          continue
        }
        if ($localPath -notmatch '\.(sav|dsv)$') {
          Send-Json $stream 400 @{ ok = $false; error = 'Chi ho tro file save .sav hoac .dsv.' }
          continue
        }
        $bytes = [System.IO.File]::ReadAllBytes($localPath)
        $fileName = [System.IO.Path]::GetFileName($localPath)
        $meta = Save-CachedSave $bytes $fileName $localPath
        Send-Json $stream 200 @{
          ok = $true
          fileName = $meta['fileName']
          bytes = $meta['bytes']
          syncedAt = $meta['syncedAt']
          etag = $meta['etag']
        }
        continue
      }

      # Static file serving for Unova Tactical Dex app shell
      if ($method -eq 'GET') {
        $rel = if ($path -eq '/') { 'index.html' } else { $path.TrimStart('/') }
        $rel = [Uri]::UnescapeDataString($rel)
        if ($rel -match '(^|[\\/])\.' -or $rel -match '^(sync-cache|tools)([\\/]|$)' -or $rel -match '\.(sav|dsv|ps1|bat|lnk)$') {
          Send-Json $stream 403 @{ ok = $false; error = 'Forbidden' }
          continue
        }
        $full = [System.IO.Path]::GetFullPath((Join-Path $projectRoot $rel))
        if (-not $full.StartsWith($projectRoot, [System.StringComparison]::OrdinalIgnoreCase) -or -not (Test-Path -LiteralPath $full -PathType Leaf)) {
          Send-Json $stream 404 @{ ok = $false; error = 'Not found' }
          continue
        }
        $ext = [System.IO.Path]::GetExtension($full).ToLowerInvariant()
        $ctype = if ($mimeTypes.ContainsKey($ext)) { $mimeTypes[$ext] } else { 'application/octet-stream' }
        $fileBytes = [System.IO.File]::ReadAllBytes($full)
        Write-HttpResponse $stream 200 $ctype $fileBytes @{ 'Cache-Control' = 'no-cache' }
        continue
      }

      Send-Json $stream 405 @{ ok = $false; error = 'Method not allowed' }
    } catch {
      try {
        Send-Json $stream 500 @{ ok = $false; error = $_.Exception.Message }
      } catch {}
    } finally {
      try { $stream.Dispose() } catch {}
      try { $client.Close() } catch {}
    }
  }
} finally {
  $listener.Stop()
}
