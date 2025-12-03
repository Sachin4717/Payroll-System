# Start script for local development (Windows PowerShell)
# Usage: Run this PowerShell as Administrator if starting the Redis Windows service is required.

Write-Host "Starting local services for Payroll System..."

# 1) Ensure Redis service is running (name: Redis)
$svc = Get-Service -Name Redis -ErrorAction SilentlyContinue
if ($svc) {
    if ($svc.Status -ne 'Running') {
        Write-Host "Starting Redis service..."
        Start-Service -Name Redis
        Start-Sleep -s 2
        Get-Service -Name Redis | Format-Table Name, Status
    } else {
        Write-Host "Redis service already running"
    }
} else {
    Write-Host "Redis service not found. If you installed Redis manually, either run it or install it as a Windows service."
}

# 2) Start backend (uvicorn) using venv Python in a background process
$backendPath = "D:\Projects\Payroll System\backend"
$venvPython = Join-Path $backendPath ".venv\Scripts\python.exe"
if (Test-Path $venvPython) {
    Write-Host "Starting backend (uvicorn) using venv Python..."
    Start-Process -FilePath $venvPython -ArgumentList '-m','uvicorn','main:app','--host','127.0.0.1','--port','8000' -WorkingDirectory $backendPath -WindowStyle Hidden
} else {
    Write-Host "Virtual environment python not found at $venvPython. Create venv and install requirements first."
}

# 3) Start frontend (Vite) using npm in a new window
$frontendPath = "D:\Projects\Payroll System\frontend"
if (Test-Path (Join-Path $frontendPath 'package.json')) {
    Write-Host "Starting frontend (Vite)... (this will open a new terminal window)"
    Start-Process -FilePath 'powershell' -ArgumentList "-NoExit","-Command","cd '$frontendPath'; npm run dev -- --host" -WorkingDirectory $frontendPath
} else {
    Write-Host "Frontend package.json not found at $frontendPath. Run 'npm install' in the frontend folder first."
}

Write-Host "Start script finished. Visit http://localhost:5173 for the frontend and http://localhost:8000/docs for the API docs."