# build-and-run.ps1 - Build and run single Docker container (PowerShell)

Write-Host "🔧 Building CTF Microservices (Single Container)" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan

# Build the image
Write-Host "`n📦 Building Docker image..." -ForegroundColor Yellow
docker build -t ctf-microservices:latest .

Write-Host "`n🚀 Starting container..." -ForegroundColor Yellow

# Run the container
docker run -d `
  --name ctf-challenge `
  -p 8080:8080 `
  -v ctf_data:/data `
  ctf-microservices:latest

Write-Host "`n⏳ Waiting for services to start..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

Write-Host "`n✅ Container started!" -ForegroundColor Green
Write-Host ""
Write-Host "Access the challenge at: http://localhost:8080" -ForegroundColor Cyan
Write-Host ""
Write-Host "Commands:" -ForegroundColor Yellow
Write-Host "  - View logs:        docker logs -f ctf-challenge"
Write-Host "  - Stop container:   docker stop ctf-challenge"
Write-Host "  - Remove container: docker rm -f ctf-challenge"
Write-Host "  - Check status:     docker ps | grep ctf-challenge"
Write-Host ""
