# 🚀 Deployment Guide

## Phương pháp 1: Single Docker Container (KHUYẾN NGHỊ)

### Windows PowerShell:
```powershell
cd ctf-microservices
.\build-and-run.ps1
```

### Linux/Mac:
```bash
cd ctf-microservices
chmod +x build-and-run.sh
./build-and-run.sh
```

### Manual Docker Commands:
```bash
# Build image
docker build -t ctf-microservices:latest .

# Run container
docker run -d \
  --name ctf-challenge \
  -p 8080:8080 \
  -v ctf_data:/data \
  ctf-microservices:latest

# Check logs
docker logs -f ctf-challenge

# Access: http://localhost:8080
```

---

## Phương pháp 2: Docker Compose (Multi-container)

### Khởi động:
```bash
docker-compose up -d
```

### Dừng:
```bash
docker-compose down
```

### Rebuild:
```bash
docker-compose down -v
docker-compose build --no-cache
docker-compose up -d
```

---

## Phương pháp 3: Local Development (Không dùng Docker)

### Yêu cầu:
- Node.js v18+
- npm

### Windows PowerShell:
```powershell
# Terminal 1: App1
cd app1
npm install
$env:PORT=3001; $env:DB_PATH="./app1.db"; node index.js

# Terminal 2: App2
cd app2
npm install
$env:PORT=3002; $env:DB_PATH="./app2.db"; node index.js

# Terminal 3: Frontend
cd frontend
npx http-server -p 8080
```

### Linux/Mac:
```bash
# Terminal 1: App1
cd app1
npm install
PORT=3001 DB_PATH=./app1.db node index.js

# Terminal 2: App2
cd app2
npm install
PORT=3002 DB_PATH=./app2.db node index.js

# Terminal 3: Frontend + Nginx
# Cần cấu hình nginx riêng hoặc dùng proxy
```

---

## 🎯 Verification

### Test Endpoints:

**App1 (Safe):**
```bash
curl http://localhost:8080/api/app1/user?id=1
```

**App2 (Vulnerable):**
```bash
curl http://localhost:8080/api/app2/note?id=1
curl "http://localhost:8080/api/app2/note?id=1%20OR%201=1"
```

### Expected Results:

✅ **App1 Response:**
```json
{
  "id": 1,
  "username": "alice",
  "email": "alice@example.com",
  "department": "Engineering"
}
```

✅ **App2 SQLi Response (with FLAG):**
```json
[
  {
    "id": 3,
    "title": "Admin Secret",
    "content": "FLAG{SQLi_Is_Dangerous_Use_Prepared_Statements!}",
    "author": "admin"
  }
]
```

---

## 🛠️ Troubleshooting

### Port Already in Use:
```bash
# Find and kill process on port 8080
netstat -ano | findstr :8080    # Windows
lsof -i :8080                   # Linux/Mac

# Or use different port
docker run -d --name ctf-challenge -p 9090:8080 ctf-microservices:latest
```

### Container Won't Start:
```bash
# View logs
docker logs ctf-challenge

# Rebuild
docker rm -f ctf-challenge
docker rmi ctf-microservices:latest
docker build --no-cache -t ctf-microservices:latest .
docker run -d --name ctf-challenge -p 8080:8080 ctf-microservices:latest
```

### Database Issues:
```bash
# Reset database
docker rm -f ctf-challenge
docker volume rm ctf_data
docker run -d --name ctf-challenge -p 8080:8080 -v ctf_data:/data ctf-microservices:latest
```

---

## 📊 Architecture Comparison

### Single Container:
```
[Docker Container]
├── Supervisord
├── Nginx (8080)
├── App1 (3001)
├── App2 (3002)
└── /data (SQLite DBs)
```

### Multi-Container (docker-compose):
```
[Docker Network]
├── nginx (8080) ──┐
├── app1 (3001)    ├─ Internal network
├── app2 (3002) ───┘
├── volume: app1_data
└── volume: app2_data
```

---

## 🔒 Security Notes

- ⚠️  App2 **CỐ TÌNH** vulnerable to SQLi cho mục đích giáo dục
- ✅ App1 an toàn, sử dụng parameterized queries
- 🚫 **KHÔNG BAO GIỜ** deploy code như thế này vào production
- 📚 Học cách sử dụng prepared statements / parameterized queries

---

## 📝 Quick Commands Reference

```bash
# Single Container
docker build -t ctf-microservices .
docker run -d --name ctf-challenge -p 8080:8080 ctf-microservices
docker logs -f ctf-challenge
docker stop ctf-challenge
docker rm -f ctf-challenge

# Docker Compose
docker-compose up -d
docker-compose logs -f
docker-compose down
docker-compose down -v  # with volumes

# Check running
docker ps
docker-compose ps

# Enter container
docker exec -it ctf-challenge sh
docker exec -it ctf-app1 sh

# Check databases
docker exec -it ctf-challenge sqlite3 /data/app1.db "SELECT * FROM users;"
docker exec -it ctf-challenge sqlite3 /data/app2.db "SELECT * FROM notes;"
```

---

**Khuyến nghị:** Dùng **Single Container** cho CTF deployment đơn giản nhất! 🎯
