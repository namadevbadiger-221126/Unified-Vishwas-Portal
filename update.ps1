# Unified Vishwas Portal: makes its own Apps Script project the first time, and updates it every time after that.
# The two present apps are not touched. Run in Windows PowerShell with one line:
#   irm https://raw.githubusercontent.com/namadevbadiger-221126/Unified-Vishwas-Portal/main/update.ps1 | iex
# For the project of the accounts@ account, put this in front:   $env:VISHWAS = 'accounts';
#
# The project link (Script ID) and the link of the app stay in your home folder and never go to GitHub.

$ErrorActionPreference = 'Stop'
$accounts = ($env:VISHWAS -eq 'accounts')
$env:VISHWAS = $null
$name = if ($accounts) { 'vishwas-accounts' } else { 'vishwas' }
$linkFile = Join-Path $HOME ($name + '.clasp.json')
$deployFile = Join-Path $HOME ($name + '.deployment.txt')
$folder = Join-Path $HOME 'Unified-Vishwas-Portal-main'
$app = Join-Path $folder 'app'

Write-Host ''
Write-Host 'Step 1 of 4: downloading the latest code from GitHub' -ForegroundColor Cyan
Set-Location $HOME   # leave the old folder so it can be replaced
$zip = Join-Path $HOME 'vishwas.zip'
Invoke-WebRequest 'https://github.com/namadevbadiger-221126/Unified-Vishwas-Portal/archive/refs/heads/main.zip' -OutFile $zip -UseBasicParsing
if (Test-Path $folder) { Remove-Item -Recurse -Force $folder }
Expand-Archive $zip -DestinationPath $HOME -Force
Remove-Item -Force $zip
if (-not (Test-Path (Join-Path $app 'Vishwas.js'))) { throw 'The download is not complete, so nothing was sent. Run the line again.' }

Write-Host 'Step 2 of 4: finding the Apps Script project' -ForegroundColor Cyan
if (-not (Test-Path $linkFile)) {
  if ($accounts) {
    Write-Host '  First time: signed in as accounts@, open script.new, name the project Unified Vishwas Portal,'
    Write-Host '  and share it with your personal Gmail as Editor. Then copy its Script ID (Project Settings > IDs).'
    $id = (Read-Host '  Paste the Script ID').Trim()
  } else {
    Write-Host '  First time: making a new project named Unified Vishwas Portal.'
    $new = Join-Path $HOME ('vishwas-new-' + (Get-Date -Format 'yyyyMMddHHmmss'))
    New-Item -ItemType Directory -Force $new | Out-Null
    Set-Location $new
    clasp create-script --type standalone --title 'Unified Vishwas Portal'
    $made = Join-Path $new '.clasp.json'
    if ($LASTEXITCODE -ne 0 -or -not (Test-Path $made)) { Set-Location $HOME; throw 'The new project could not be made. Copy the messages above and paste them to Claude.' }
    $id = (Get-Content $made -Raw | ConvertFrom-Json).scriptId
    Set-Location $HOME
    Remove-Item -Recurse -Force $new
  }
  if ($id -notmatch '^[A-Za-z0-9_-]{20,}$') { throw 'That does not look like a Script ID. Nothing was changed.' }
  # Never one of the two present apps: their code would be replaced.
  foreach ($other in 'epf.clasp.json', 'society.clasp.json') {
    $file = Join-Path $HOME $other
    if ((Test-Path $file) -and (Get-Content $file -Raw | ConvertFrom-Json).scriptId -eq $id) { throw 'This is the Script ID of one of your present apps. Nothing was changed. Use the ID of the new project.' }
  }
  ('{"scriptId":"' + $id + '","rootDir":"."}') | Set-Content -Encoding ascii $linkFile
}
$scriptId = (Get-Content $linkFile -Raw | ConvertFrom-Json).scriptId
Write-Host ('  Project: https://script.google.com/home/projects/' + $scriptId + '/edit')

Write-Host 'Step 3 of 4: sending the code to the project' -ForegroundColor Cyan
Copy-Item -Force $linkFile (Join-Path $app '.clasp.json')
Set-Location $app
clasp push --force
if ($LASTEXITCODE -ne 0) { Set-Location $HOME; throw 'clasp push failed. Copy the messages above and paste them to Claude.' }

Write-Host 'Step 4 of 4: the link of the app' -ForegroundColor Cyan
if ($accounts) {
  Set-Location $HOME
  Write-Host 'The code is in the project. Signed in as accounts@, open the project shown above:' -ForegroundColor Green
  Write-Host '  First time: press Vishwas.gs in the list, choose epfVishwasStart above the code > Run > allow the permissions.'
  Write-Host '              Deploy > New deployment > Web app > Execute as: Me, Who has access: Anyone > Deploy.'
  Write-Host '  Later:      Deploy > Manage deployments > pencil > New version > Deploy.'
  return
}
$text = 'Update ' + (Get-Date -Format 'dd-MM-yyyy HH:mm')
# The link of the app must stay the same for ever: the icon on the phone and every link
# already sent carry it. So a deployment is made ONCE; after that the same one is updated.
# If the note in the home folder is lost, the deployment already in the project is taken
# again (never a second one), and a new link is made only when the project has none.
if (-not (Test-Path $deployFile)) {
  $list = clasp list-deployments 2>&1 | Out-String
  $mine = [regex]::Matches($list, '(?m)^.*AKfyc[A-Za-z0-9_-]+.*$') | Where-Object { $_.Value -notmatch '@HEAD' }
  if ($mine.Count -gt 0) {
    $last = [regex]::Match($mine[$mine.Count - 1].Value, 'AKfyc[A-Za-z0-9_-]+')
    if ($last.Success) {
      $last.Value | Set-Content -Encoding ascii $deployFile
      Write-Host '  The link of the app was found in the project again; no new link is made.' -ForegroundColor Yellow
    }
  }
}
$first = -not (Test-Path $deployFile)
if ($first) {
  $out = clasp create-deployment --description $text | Out-String
  $found = [regex]::Match($out, 'AKfyc[A-Za-z0-9_-]+')
  Set-Location $HOME
  if (-not $found.Success) { Write-Host $out; throw 'The code is in the project, but no link was made. Copy the messages above and paste them to Claude.' }
  $found.Value | Set-Content -Encoding ascii $deployFile
} else {
  clasp update-deployment ((Get-Content $deployFile -Raw).Trim()) --description $text
  $ok = $LASTEXITCODE
  Set-Location $HOME
  if ($ok -ne 0) { throw 'The code is in the project, but the link still opens the version before. Copy the messages above and paste them to Claude.' }
}
# Every link the project has, so a second one made by hand in the editor (which keeps serving old
# code) cannot hide. The one this script keeps is marked.
$mine = (Get-Content $deployFile -Raw).Trim()
Set-Location $app
$all = clasp list-deployments 2>&1 | Out-String
Set-Location $HOME
$lines = @($all -split "`n" | Where-Object { $_ -match '- ([A-Za-z0-9_-]{30,})\s' })
if ($lines.Count -gt 1) {
  Write-Host ''
  Write-Host 'This project has more than one link. Only the marked one opens the new code:' -ForegroundColor Yellow
  foreach ($l in $lines) {
    $id = ([regex]'- ([A-Za-z0-9_-]{30,})').Match($l).Groups[1].Value
    $mark = if ($id -eq $mine) { '  <- the one this script updates' } else { '  <- OLD: do not use, delete it in Deploy > Manage deployments' }
    Write-Host ('  ' + $l.Trim() + $mark)
  }
}
$exec = 'https://script.google.com/macros/s/' + (Get-Content $deployFile -Raw).Trim() + '/exec'
$iconPage = 'https://namadevbadiger-221126.github.io/Unified-Vishwas-Portal/?app=' + [uri]::EscapeDataString($exec)
Write-Host ''
Write-Host 'Done. The link of the Unified Vishwas Portal:' -ForegroundColor Green
Write-Host ('  ' + $exec)
Write-Host '  This link does not change when you update. If it ever does, a deployment was made by hand in the editor.' -ForegroundColor DarkGray
Write-Host ''
Write-Host 'To put the icon on a phone, open THIS link on that phone (it tells the icon page the new address):' -ForegroundColor Green
Write-Host ('  ' + $iconPage)
Write-Host '  Android, Chrome: ... at the top right > Install app (or Add to Home screen).'
Write-Host '  iPhone, Safari:  Share > Add to Home Screen > Add.'
Write-Host '  The icon always opens the latest code; only this address changes if a new link is ever made.'
if ($first) {
  Write-Host ''
  Write-Host 'Once, before the link works, give the project its permissions:' -ForegroundColor Yellow
  Write-Host ('  1. Open https://script.google.com/home/projects/' + $scriptId + '/edit')
  Write-Host '  2. Press Vishwas.gs in the list of files. Above the code choose epfVishwasStart, press Run and allow the permissions.'
}
