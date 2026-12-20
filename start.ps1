param(
  [int]$Port = 3000,
  [switch]$NoTunnel,
  [ValidateSet('ssh', 'cloudflared', 'none')]
  [string]$Tunnel = 'ssh'
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
New-Item -ItemType Directory -Force -Path (Join-Path $root 'tools') | Out-Null

# Find Node.js: bundled DSH runtime first, then PATH.
$node = 'C:\Users\New\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe'
if (-not (Test-Path $node)) {
  $cmd = Get-Command node -ErrorAction SilentlyContinue
  if ($cmd) { $node = $cmd.Source }
}
if (-not $node -or -not (Test-Path $node)) {
  Write-Host 'Node.js не найден. Установи Node.js 18+ или укажи путь к node.exe.' -ForegroundColor Red
  exit 1
}

$env:PORT = "$Port"
Remove-Item Env:ENGDUO_FAST -ErrorAction SilentlyContinue
$server = Start-Process -FilePath $node -ArgumentList (Join-Path $root 'server.js') -WorkingDirectory $root -PassThru -WindowStyle Hidden
Write-Host "EngDuo запущен локально: http://localhost:$Port (PID $($server.Id))"

try {
  if ($NoTunnel -or $Tunnel -eq 'none') {
    Write-Host 'Туннель выключен. Сайт доступен только локально. Ctrl+C — остановить.'
    while (-not $server.HasExited) { Start-Sleep -Seconds 2 }
  } elseif ($Tunnel -eq 'ssh') {
    $ssh = 'C:\Windows\System32\OpenSSH\ssh.exe'
    if (-not (Test-Path $ssh)) {
      $cmd = Get-Command ssh -ErrorAction SilentlyContinue
      if ($cmd) { $ssh = $cmd.Source }
    }
    if (-not $ssh -or -not (Test-Path $ssh)) {
      Write-Host 'SSH-клиент не найден — доступно только локально. Установи OpenSSH или используй -Tunnel cloudflared.' -ForegroundColor Yellow
      while (-not $server.HasExited) { Start-Sleep -Seconds 2 }
    } else {
      Write-Host 'Запускаю публичный туннель localhost.run...'
      Write-Host 'Ссылка вида https://<случайные_символы>.app.lhr.life появится в выводе ниже (игнорируй QR-код).'
      Write-Host 'Важно: туннель и сервер работают, пока открыто это окно и включён компьютер.' -ForegroundColor Yellow
      $knownHosts = Join-Path $root 'tools\known_hosts'
      & $ssh -n -o StrictHostKeyChecking=no -o "UserKnownHostsFile=$knownHosts" -o ServerAliveInterval=30 -o ExitOnForwardFailure=yes -R "80:127.0.0.1:$Port" nokey@localhost.run
      Write-Host 'Туннель закрыт.' -ForegroundColor Yellow
    }
  } else {
    $cf = Join-Path $root 'tools\cloudflared.exe'
    if (-not (Test-Path $cf)) {
      Write-Host 'cloudflared.exe не найден в tools\. Скачай cloudflared-windows-amd64.exe или используй -Tunnel ssh.' -ForegroundColor Yellow
      while (-not $server.HasExited) { Start-Sleep -Seconds 2 }
    } else {
      Write-Host 'Запускаю туннель Cloudflare (URL появится ниже)...'
      & $cf tunnel --url "http://127.0.0.1:$Port" --no-autoupdate --protocol http2
      Write-Host 'Туннель закрыт.' -ForegroundColor Yellow
    }
  }
} finally {
  if ($server -and -not $server.HasExited) {
    Stop-Process -Id $server.Id -Force -ErrorAction SilentlyContinue
    Write-Host 'Сервер остановлен.'
  }
}
