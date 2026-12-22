$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
Add-Type -AssemblyName System.Net.Http
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$repo = 'gadirovvugar90-stack/ABOBA-ENHANCER'
$product = 'ABOBA ENHANCER'

$form = New-Object System.Windows.Forms.Form
$form.Text = 'ABOBA ENHANCER - Download & Install'
$form.Size = New-Object System.Drawing.Size(520,205)
$form.StartPosition = 'CenterScreen'
$form.FormBorderStyle = 'FixedDialog'
$form.MaximizeBox = $false
$form.MinimizeBox = $true
$form.TopMost = $true
$form.BackColor = [System.Drawing.Color]::FromArgb(24,25,30)
$form.ForeColor = [System.Drawing.Color]::White

$title = New-Object System.Windows.Forms.Label
$title.Text = 'Getting the latest ABOBA ENHANCER'
$title.Location = New-Object System.Drawing.Point(22,18)
$title.Size = New-Object System.Drawing.Size(460,28)
$title.Font = New-Object System.Drawing.Font('Segoe UI',12,[System.Drawing.FontStyle]::Bold)
$form.Controls.Add($title)

$status = New-Object System.Windows.Forms.Label
$status.Text = 'Connecting to GitHub…'
$status.Location = New-Object System.Drawing.Point(24,58)
$status.Size = New-Object System.Drawing.Size(460,24)
$status.Font = New-Object System.Drawing.Font('Segoe UI',9)
$form.Controls.Add($status)

$bar = New-Object System.Windows.Forms.ProgressBar
$bar.Location = New-Object System.Drawing.Point(24,91)
$bar.Size = New-Object System.Drawing.Size(458,20)
$bar.Style = 'Continuous'
$bar.Minimum = 0; $bar.Maximum = 100
$form.Controls.Add($bar)

$detail = New-Object System.Windows.Forms.Label
$detail.Text = 'Preparing download…'
$detail.Location = New-Object System.Drawing.Point(24,122)
$detail.Size = New-Object System.Drawing.Size(458,22)
$detail.Font = New-Object System.Drawing.Font('Segoe UI',8)
$detail.ForeColor = [System.Drawing.Color]::Gainsboro
$form.Controls.Add($detail)

$cancel = New-Object System.Windows.Forms.Button
$cancel.Text = 'Cancel'
$cancel.Location = New-Object System.Drawing.Point(397,151)
$cancel.Size = New-Object System.Drawing.Size(85,27)
$form.Controls.Add($cancel)
$script:cancelled = $false
$cancel.Add_Click({ $script:cancelled = $true; $form.Close() })
$form.Show(); [System.Windows.Forms.Application]::DoEvents()

function Set-Status([string]$s,[string]$d,[int]$p=-1) {
  if ($form.IsDisposed) { return }
  $status.Text=$s; $detail.Text=$d
  if ($p -ge 0) { $bar.Style='Continuous'; $bar.Value=[Math]::Max(0,[Math]::Min(100,$p)) }
  [System.Windows.Forms.Application]::DoEvents()
}

try {
  $headers=@{ 'User-Agent'='ABOBA-ENHANCER-Downloader'; 'Accept'='application/vnd.github+json' }
  Set-Status 'Finding the latest release…' 'Checking GitHub Releases.' 0
  $release=Invoke-RestMethod -Uri "https://api.github.com/repos/$repo/releases/latest" -Headers $headers -TimeoutSec 25
  $asset=@($release.assets | Where-Object { $_.name -match '^ABOBA-ENHANCER-Setup-.*\.exe$' } | Sort-Object -Property name -Descending | Select-Object -First 1)
  if ($asset.Count -eq 0) { throw 'No Windows installer is published in the latest GitHub Release. The repository needs a release containing ABOBA-ENHANCER-Setup-<version>.exe.' }
  $file=$asset[0]
  $dest=Join-Path $env:TEMP $file.name
  Set-Status 'Downloading installer…' ('Release: '+$release.tag_name+'  •  '+$file.name) 0

  $handler=New-Object System.Net.Http.HttpClientHandler
  $handler.AllowAutoRedirect=$true
  $client=New-Object System.Net.Http.HttpClient($handler)
  $client.Timeout=[TimeSpan]::FromMinutes(30)
  $client.DefaultRequestHeaders.UserAgent.ParseAdd('ABOBA-ENHANCER-Downloader')
  $response=$client.GetAsync($file.browser_download_url,[System.Net.Http.HttpCompletionOption]::ResponseHeadersRead).GetAwaiter().GetResult()
  $response.EnsureSuccessStatusCode()
  $total=$response.Content.Headers.ContentLength
  $inputStream=$response.Content.ReadAsStreamAsync().GetAwaiter().GetResult()
  $outputStream=[System.IO.File]::Open($dest,[System.IO.FileMode]::Create,[System.IO.FileAccess]::Write,[System.IO.FileShare]::None)
  $buffer=New-Object byte[] (1MB)
  $received=[int64]0
  $watch=[Diagnostics.Stopwatch]::StartNew()
  while (($read=$inputStream.Read($buffer,0,$buffer.Length)) -gt 0) {
    if ($script:cancelled) { throw 'Download cancelled.' }
    $outputStream.Write($buffer,0,$read); $received += $read
    $mbps=($received/1MB)/[Math]::Max(0.1,$watch.Elapsed.TotalSeconds)
    if ($total -and $total -gt 0) {
      $pct=[int](100*$received/$total)
      $remaining=([Math]::Max(0,$total-$received)/1MB)/[Math]::Max(0.01,$mbps)
      Set-Status 'Downloading installer…' (('{0:N1} / {1:N1} MB  •  {2:N1} MB/s  •  about {3:N0}s left' -f ($received/1MB),($total/1MB),$mbps,$remaining)) $pct
    } else {
      $bar.Style='Marquee'
      Set-Status 'Downloading installer…' (('{0:N1} MB received  •  {1:N1} MB/s' -f ($received/1MB),$mbps))
    }
  }
  $outputStream.Dispose(); $inputStream.Dispose(); $response.Dispose(); $client.Dispose(); $watch.Stop()
  if (!(Test-Path $dest) -or (Get-Item $dest).Length -lt 100000) { throw 'The downloaded installer is empty or incomplete. Please retry.' }
  Set-Status 'Download complete' 'Starting the Windows installer…' 100
  Start-Sleep -Milliseconds 400
  $form.Hide()
  $proc=Start-Process -FilePath $dest -Wait -PassThru
  if ($proc.ExitCode -ne 0) { throw "Windows setup returned exit code $($proc.ExitCode)." }

  # Reliable post-install shortcut fallback. NSIS shortcut creation can be skipped
  # by redirected Desktop folders or installer context; resolve the installed EXE
  # and create the link in the user's actual Desktop known folder.
  $exeCandidates = @(
    (Join-Path $env:LOCALAPPDATA 'Programs\ABOBA ENHANCER\ABOBA ENHANCER.exe'),
    (Join-Path $env:LOCALAPPDATA 'Programs\aboba-enhancer\ABOBA ENHANCER.exe'),
    (Join-Path $env:ProgramFiles 'ABOBA ENHANCER\ABOBA ENHANCER.exe'),
    (Join-Path ${env:ProgramFiles(x86)} 'ABOBA ENHANCER\ABOBA ENHANCER.exe')
  ) | Where-Object { $_ -and (Test-Path -LiteralPath $_) }

  # Prefer the registered install location if it differs from the defaults.
  $uninstallRoots = @('HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall', 'HKLM:\Software\Microsoft\Windows\CurrentVersion\Uninstall', 'HKLM:\Software\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall')
  foreach ($root in $uninstallRoots) {
    if (Test-Path $root) {
      foreach ($entry in (Get-ChildItem $root -ErrorAction SilentlyContinue)) {
        $item = Get-ItemProperty $entry.PSPath -ErrorAction SilentlyContinue
        if ($item.DisplayName -like '*ABOBA ENHANCER*' -and $item.InstallLocation) {
          $candidate = Join-Path $item.InstallLocation 'ABOBA ENHANCER.exe'
          if (Test-Path -LiteralPath $candidate) { $exeCandidates = @($candidate) + @($exeCandidates) }
        }
      }
    }
  }
  $appExe = $exeCandidates | Select-Object -First 1
  if (!$appExe) {
    # Last-resort lookup for per-user Electron install folders.
    $appExe = Get-ChildItem (Join-Path $env:LOCALAPPDATA 'Programs') -Filter 'ABOBA ENHANCER.exe' -File -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty FullName
  }
  if (!$appExe -or !(Test-Path -LiteralPath $appExe)) {
    throw 'ABOBA was installed, but Windows could not locate its executable to create the desktop shortcut. Check the installation folder and run the installer again.'
  }

  $desktop = [Environment]::GetFolderPath([Environment+SpecialFolder]::DesktopDirectory)
  if (!$desktop -or !(Test-Path -LiteralPath $desktop)) { $desktop = Join-Path $env:USERPROFILE 'Desktop'; New-Item -ItemType Directory -Force -Path $desktop | Out-Null }
  $shell = New-Object -ComObject WScript.Shell
  $shortcutPath = Join-Path $desktop 'ABOBA ENHANCER.lnk'
  $shortcut = $shell.CreateShortcut($shortcutPath)
  $shortcut.TargetPath = $appExe
  $shortcut.WorkingDirectory = Split-Path -Parent $appExe
  $shortcut.Description = 'Launch ABOBA ENHANCER'
  $shortcut.IconLocation = (Join-Path (Split-Path -Parent $appExe) 'ABOBA ENHANCER.exe') + ',0'
  $shortcut.Save()

  # Also ensure a Start Menu entry exists.
  $startMenu = Join-Path ([Environment]::GetFolderPath([Environment+SpecialFolder]::Programs)) 'ABOBA ENHANCER'
  New-Item -ItemType Directory -Force -Path $startMenu | Out-Null
  $menuLink = $shell.CreateShortcut((Join-Path $startMenu 'ABOBA ENHANCER.lnk'))
  $menuLink.TargetPath = $appExe
  $menuLink.WorkingDirectory = Split-Path -Parent $appExe
  $menuLink.Description = 'Launch ABOBA ENHANCER'
  $menuLink.Save()

  [System.Windows.Forms.MessageBox]::Show('ABOBA ENHANCER installed. Your desktop shortcut has been created.',$product,'OK','Information') | Out-Null
  Start-Process -FilePath $appExe
} catch {
  if ($outputStream) { $outputStream.Dispose() }
  if ($inputStream) { $inputStream.Dispose() }
  if ($client) { $client.Dispose() }
  if ($form -and !$form.IsDisposed) { $form.Hide() }
  [System.Windows.Forms.MessageBox]::Show($_.Exception.Message,'ABOBA ENHANCER download failed','OK','Error') | Out-Null
} finally {
  if ($form -and !$form.IsDisposed) { $form.Close(); $form.Dispose() }
}
