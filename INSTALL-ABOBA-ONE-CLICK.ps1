$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Windows.Forms
$repo = 'gadirovvugar90-stack/ABOBA-ENHANCER'
$productName = 'ABOBA ENHANCER'

function Show-Info([string]$message) {
    [System.Windows.Forms.MessageBox]::Show($message, $productName, 'OK', 'Information') | Out-Null
}
function Find-AbobaExecutable {
    $candidates = @(
        (Join-Path $env:LOCALAPPDATA 'Programs\ABOBA ENHANCER\ABOBA ENHANCER.exe'),
        (Join-Path $env:LOCALAPPDATA 'Programs\aboba-enhancer\ABOBA ENHANCER.exe'),
        (Join-Path $env:ProgramFiles 'ABOBA ENHANCER\ABOBA ENHANCER.exe')
    ) | Where-Object { $_ -and (Test-Path $_) }
    if ($candidates.Count -gt 0) { return $candidates[0] }
    $roots = @('HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall','HKLM:\Software\Microsoft\Windows\CurrentVersion\Uninstall','HKLM:\Software\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall')
    foreach ($root in $roots) { if (Test-Path $root) { foreach ($key in Get-ChildItem $root -ErrorAction SilentlyContinue) { $item = Get-ItemProperty $key.PSPath -ErrorAction SilentlyContinue; if ($item.DisplayName -like '*ABOBA ENHANCER*' -and $item.InstallLocation) { $exe = Join-Path $item.InstallLocation 'ABOBA ENHANCER.exe'; if (Test-Path $exe) { return $exe } } } } }
    throw 'Setup completed, but ABOBA ENHANCER.exe could not be located.'
}
function Invoke-LoggedProcess([string]$File, [string]$Arguments, [string]$WorkingDirectory, [string]$LogPath) {
    $p = Start-Process -FilePath $File -ArgumentList $Arguments -WorkingDirectory $WorkingDirectory -Wait -PassThru -RedirectStandardOutput $LogPath -RedirectStandardError ($LogPath + '.err') -WindowStyle Hidden
    if ($p.ExitCode -ne 0) { throw "A required setup step failed ($File). Details: $LogPath" }
}
function Build-InstallerFromSource {
    Show-Info 'No published Windows installer was found yet. ABOBA will now download its GitHub source and build the installer automatically. This can take several minutes and requires an internet connection.'
    $tempRoot = Join-Path $env:TEMP ('ABOBA-Setup-' + [guid]::NewGuid().ToString('N'))
    New-Item -ItemType Directory -Force -Path $tempRoot | Out-Null
    $headers = @{ 'User-Agent' = 'ABOBA-ENHANCER-OneClick-Installer'; 'Accept' = 'application/vnd.github+json' }
    $repoInfo = Invoke-RestMethod -Uri "https://api.github.com/repos/$repo" -Headers $headers
    $branch = $repoInfo.default_branch
    if (-not $branch) { throw 'Could not determine the default GitHub branch.' }
    $sourceZip = Join-Path $tempRoot 'source.zip'
    Invoke-WebRequest -Uri "https://codeload.github.com/$repo/zip/refs/heads/$branch" -OutFile $sourceZip
    Expand-Archive -LiteralPath $sourceZip -DestinationPath $tempRoot -Force
    $project = Get-ChildItem $tempRoot -Directory | Where-Object { Test-Path (Join-Path $_.FullName 'package.json') } | Select-Object -First 1
    if (-not $project) { throw "The GitHub repository's '$branch' branch does not contain the ABOBA project files. Upload the project to GitHub first." }

    $node = Get-Command node.exe -ErrorAction SilentlyContinue
    $npm = Get-Command npm.cmd -ErrorAction SilentlyContinue
    if (-not $node -or -not $npm) {
        $winget = Get-Command winget.exe -ErrorAction SilentlyContinue
        if (-not $winget) { throw 'Node.js is required to build the first installer, and winget is unavailable. Install Node.js LTS from https://nodejs.org, then run this installer again.' }
        Show-Info 'Installing Node.js LTS automatically. Windows may ask for permission.'
        $install = Start-Process -FilePath $winget.Source -ArgumentList @('install','--id','OpenJS.NodeJS.LTS','--exact','--silent','--accept-package-agreements','--accept-source-agreements') -Wait -PassThru
        if ($install.ExitCode -ne 0) { throw 'Automatic Node.js installation failed. Install Node.js LTS from https://nodejs.org and run this installer again.' }
        $env:Path = [Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [Environment]::GetEnvironmentVariable('Path','User')
        $node = Get-Command node.exe -ErrorAction SilentlyContinue
        $npm = Get-Command npm.cmd -ErrorAction SilentlyContinue
        if (-not $node -or -not $npm) { throw 'Node.js was installed, but this Windows session cannot find it yet. Restart Windows and run the installer again.' }
    }
    $log = Join-Path $tempRoot 'aboba-build.log'
    Invoke-LoggedProcess -File $npm.Source -Arguments 'install --no-audit --no-fund' -WorkingDirectory $project.FullName -LogPath $log
    Invoke-LoggedProcess -File $npm.Source -Arguments 'run dist' -WorkingDirectory $project.FullName -LogPath $log
    $setup = Get-ChildItem (Join-Path $project.FullName 'release') -Filter '*.exe' -File | Where-Object { $_.Name -match '^ABOBA-ENHANCER-Setup-.*\.exe$' } | Select-Object -First 1
    if (-not $setup) { throw "The source build did not produce a Windows installer. Build log: $log" }
    return $setup.FullName
}

try {
    Show-Info 'Checking GitHub for the latest ABOBA ENHANCER installer.'
    $headers = @{ 'User-Agent' = 'ABOBA-ENHANCER-OneClick-Installer'; 'Accept' = 'application/vnd.github+json' }
    $setupPath = $null
    try {
        $release = Invoke-RestMethod -Uri "https://api.github.com/repos/$repo/releases/latest" -Headers $headers
        $asset = $release.assets | Where-Object { $_.name -match '^ABOBA-ENHANCER-Setup-.*\.exe$' } | Select-Object -First 1
        if ($asset) {
            $setupPath = Join-Path $env:TEMP $asset.name
            Invoke-WebRequest -Uri $asset.browser_download_url -OutFile $setupPath
            if (!(Test-Path $setupPath) -or (Get-Item $setupPath).Length -lt 1000000) { $setupPath = $null }
        }
    } catch { $setupPath = $null }
    if (-not $setupPath) { $setupPath = Build-InstallerFromSource }

    $process = Start-Process -FilePath $setupPath -Wait -PassThru
    if ($process.ExitCode -ne 0) { throw "Windows setup returned exit code $($process.ExitCode)." }
    $exe = Find-AbobaExecutable
    $shell = New-Object -ComObject WScript.Shell
    $desktop = [Environment]::GetFolderPath('Desktop')
    $startMenu = Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs\ABOBA ENHANCER'
    New-Item -ItemType Directory -Force -Path $startMenu | Out-Null
    foreach ($shortcutPath in @((Join-Path $desktop 'ABOBA ENHANCER.lnk'),(Join-Path $startMenu 'ABOBA ENHANCER.lnk'))) {
        $shortcut = $shell.CreateShortcut($shortcutPath); $shortcut.TargetPath = $exe; $shortcut.WorkingDirectory = Split-Path $exe; $shortcut.IconLocation = "$exe,0"; $shortcut.Description = 'Open ABOBA ENHANCER video enhancer'; $shortcut.Save()
    }
    Start-Process -FilePath $exe
    Show-Info 'ABOBA ENHANCER is installed! Double-click its desktop shortcut to open it.'
} catch {
    [System.Windows.Forms.MessageBox]::Show($_.Exception.Message, 'ABOBA ENHANCER installation failed', 'OK', 'Error') | Out-Null
    exit 1
}
