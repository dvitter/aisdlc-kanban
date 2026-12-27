---
name: run-kanban
description: Start the AI-SDLC Kanban website locally on http://localhost:5173. Use when asked to run, start or open the Kanban app.
---

# Run the Kanban website

Run the commands from the repo root.

1. **Check whether it is already running** (PowerShell):

   ```powershell
   Get-NetTCPConnection -LocalPort 5173 -State Listen -ErrorAction SilentlyContinue |
     ForEach-Object { Get-CimInstance Win32_Process -Filter "ProcessId=$($_.OwningProcess)" } |
     Select-Object ProcessId, CommandLine
   ```

   macOS or Linux: `lsof -nP -iTCP:5173 -sTCP:LISTEN`

   - If this repo's Vite server is listed, don't start another. Say it is already running and give the address.
   - If some other program holds the port, say which one and stop. Don't end it.

2. **Install dependencies** if `node_modules` is missing: `npm ci`

3. **Start the server** as a background task (`run_in_background: true`), so it keeps running:

   ```sh
   npm run dev -- --port 5173 --strictPort
   ```

4. **Confirm it answers**: `curl -s -o /dev/null -w "%{http_code}" --retry 10 --retry-connrefused --retry-delay 1 http://localhost:5173/` should print `200`. If it doesn't, show the server's output.

5. Tell the user the app is at http://localhost:5173 and that `/stop-kanban` stops it.
