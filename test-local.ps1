# Quick Test Script - Test all endpoints without Docker

Write-Host "🧪 Testing CTF Microservices Locally" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan

$ErrorActionPreference = "Continue"

# Start App1
Write-Host "`n▶️  Starting App1 (port 3001)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD\app1'; npm install 2>&1 | Out-Null; node index.js"
Start-Sleep -Seconds 3

# Start App2
Write-Host "▶️  Starting App2 (port 3002)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD\app2'; npm install 2>&1 | Out-Null; node index.js"
Start-Sleep -Seconds 3

Write-Host "`n⏳ Waiting for services to start..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

Write-Host "`n📡 Testing Endpoints..." -ForegroundColor Cyan

# Test App1
Write-Host "`n1️⃣  Testing App1 (Safe)..." -ForegroundColor Green
try {
    $response = Invoke-RestMethod -Uri "http://localhost:3001/user?id=1" -Method Get
    Write-Host "✅ App1 Response: $($response | ConvertTo-Json -Compress)" -ForegroundColor Green
} catch {
    Write-Host "❌ App1 Error: $_" -ForegroundColor Red
}

# Test App2 - Normal
Write-Host "`n2️⃣  Testing App2 (Normal query)..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "http://localhost:3002/note?id=1" -Method Get
    Write-Host "✅ App2 Response: $($response | ConvertTo-Json -Compress)" -ForegroundColor Yellow
} catch {
    Write-Host "❌ App2 Error: $_" -ForegroundColor Red
}

# Test App2 - SQLi
Write-Host "`n3️⃣  Testing App2 (SQL Injection)..." -ForegroundColor Red
try {
    $response = Invoke-RestMethod -Uri "http://localhost:3002/note?id=1%20OR%201=1" -Method Get
    Write-Host "✅ SQLi Response: $($response | ConvertTo-Json -Compress)" -ForegroundColor Red
    
    # Check for FLAG
    $responseStr = $response | ConvertTo-Json
    if ($responseStr -match "FLAG\{[^}]+\}") {
        Write-Host "`n🎉 FLAG FOUND: $($matches[0])" -ForegroundColor Green -BackgroundColor Black
    }
} catch {
    Write-Host "❌ SQLi Error: $_" -ForegroundColor Red
}

Write-Host "`n✅ Testing complete!" -ForegroundColor Green
Write-Host "`n⚠️  Remember to close the PowerShell windows running the services when done!" -ForegroundColor Yellow
