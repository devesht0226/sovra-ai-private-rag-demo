# Start backend and frontend in new windows (Windows).
$root = Split-Path -Parent $PSScriptRoot
$py = Join-Path $root "backend\.venv\Scripts\python.exe"
$uv = Join-Path $root "backend\.venv\Scripts\uvicorn.exe"
if (-not (Test-Path $uv)) {
  Write-Error "Backend venv not found. Run: cd backend; python -m venv .venv; .\.venv\Scripts\pip install -r requirements.txt"
  exit 1
}
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\backend'; & '$uv' app.main:app --reload --host 127.0.0.1 --port 8000"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\frontend'; npm run dev"
Write-Host "Started API on http://127.0.0.1:8000 and Next.js (see new windows)."
