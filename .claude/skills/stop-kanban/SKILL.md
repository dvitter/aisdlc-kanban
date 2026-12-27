---
name: stop-kanban
description: Stop the locally running AI-SDLC Kanban website on port 5173. Use when asked to stop, shut down or close the Kanban app.
---

# Stop the Kanban website

Stop only this repo's server: the process listening on port 5173 whose command line runs Vite from this repo. Run from the repo root (PowerShell):

```powershell
$root = (Get-Location).Path
$listeners = @(Get-NetTCPConnection -LocalPort 5173 -State Listen -ErrorAction SilentlyContinue |
  Select-Object -ExpandProperty OwningProcess -Unique)
if (-not $listeners) { "Nothing is running on port 5173." }
foreach ($id in $listeners) {
  $process = Get-CimInstance Win32_Process -Filter "ProcessId=$id"
  $line = "$($process.CommandLine)".Replace('/', '\')
  if ($line -like "*$root\node_modules\*vite*") {
    Stop-Process -Id $id -Confirm:$false
    "Stopped the Kanban server (process $id)."
  } else {
    "Left process $id running; it is not this repo's server: $line"
  }
}
```

macOS or Linux: find the process with `lsof -nP -iTCP:5173 -sTCP:LISTEN`, check with `ps -o command= -p <id>` that it runs Vite from this repo, then `kill <id>`.

Report what the command printed. Don't stop any other process.
