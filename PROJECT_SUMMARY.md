# 🎯 CTF Microservices Challenge - PROJECT SUMMARY

## ✨ Hoàn tất! Dự án đã sẵn sàng!

### 📂 Cấu trúc dự án:
```
ctf-microservices/
├── 🐳 Dockerfile                     # Single container (KHUYẾN NGHỊ)
├── 🐳 docker-compose.yml            # Multi-container option
├── ⚙️  supervisord.conf              # Process manager
├── 
├── 📱 app1/                         # Service 1: User Profiles (SAFE)
│   ├── index.js                    # ✅ Parameterized queries
│   ├── package.json
│   └── Dockerfile
├── 
├── 📱 app2/                         # Service 2: Notes (VULNERABLE)
│   ├── index.js                    # ⚠️  SQL Injection vulnerability
│   ├── package.json
│   └── Dockerfile
├── 
├── 🎨 frontend/
│   ├── index.html                  # Beautiful UI with hints
│   ├── package.json
│   └── Dockerfile
├── 
├── 🌐 nginx/
│   ├── nginx.conf                  # Reverse proxy config
│   └── Dockerfile
├── 
├── 📜 Scripts:
│   ├── build-and-run.ps1          # Windows build script
│   ├── build-and-run.sh           # Linux/Mac build script
│   ├── setup.ps1                  # Docker Compose setup (Windows)
│   ├── setup.sh                   # Docker Compose setup (Linux/Mac)
│   └── test-local.ps1             # Local testing script
├── 
└── 📚 Documentation:
    ├── README.md                   # Full documentation
    ├── README-SINGLE-CONTAINER.md # Single container guide
    ├── DEPLOYMENT.md              # Deployment options
    ├── EXPLOITATION_GUIDE.md      # How to exploit SQLi
    └── QUICKSTART.md              # Quick reference
```

---

## 🚀 KHỞI ĐỘNG NHANH (3 bước)

### Windows:
```powershell
cd ctf-microservices
.\build-and-run.ps1
# Mở: http://localhost:8080
```

### Linux/Mac:
```bash
cd ctf-microservices
chmod +x build-and-run.sh
./build-and-run.sh
# Mở: http://localhost:8080
```

---

## 🎯 Challenge Overview

### Mục tiêu:
Tìm **FLAG** ẩn trong database bằng cách khai thác SQL Injection vulnerability

### Kiến trúc:
```
Frontend (Nginx:8080)
    ├─> /api/app1/* → App1:3001 (✅ SAFE)
    └─> /api/app2/* → App2:3002 (⚠️  VULNERABLE)
              ↓                       ↓
        DB1 (users)          DB2 (notes + FLAG)
```

### Solution hint:
```
Payload: 1 OR 1=1
Endpoint: /api/app2/note?id=1 OR 1=1
Result: FLAG{SQLi_Is_Dangerous_Use_Prepared_Statements!}
```

---

## 📋 Features

### ✅ App1 (User Profiles - Safe)
- Sử dụng **parameterized queries**
- API endpoints: `/user`, `/users`, `/search`
- Database: SQLite với bảng users
- **Không có lỗ hổng** - để so sánh với App2

### ⚠️  App2 (Notes - Vulnerable)
- **CÓ TÌNH** chứa SQL Injection
- API endpoints: `/note`, `/search`, `/notes`
- Database: SQLite với bảng notes (chứa FLAG)
- Vulnerable code: `query = SELECT ... WHERE id = ${id}`

### 🎨 Frontend
- Beautiful responsive UI
- Two panels: App1 (safe) vs App2 (vulnerable)
- Built-in hints và payloads
- Auto-detect và highlight FLAG
- Real-time testing interface

### 🌐 Nginx
- Reverse proxy cho cả 2 services
- Route `/api/app1/*` và `/api/app2/*`
- Serve static frontend
- Single entry point

---

## 🎓 Learning Points

1. **SQL Injection:** Hiểu cách exploit và phòng tránh
2. **Microservices:** Kiến trúc multi-service với separate databases
3. **Safe vs Unsafe:** So sánh code an toàn (App1) vs vulnerable (App2)
4. **Security Best Practices:** Luôn dùng parameterized queries
5. **Docker:** Deployment với single/multi container

---

## 🔧 Deployment Options

### Option 1: Single Container (Đơn giản nhất) ⭐
```bash
docker build -t ctf-microservices .
docker run -d --name ctf-challenge -p 8080:8080 ctf-microservices
```

### Option 2: Docker Compose (Tách biệt services)
```bash
docker-compose up -d
```

### Option 3: Local Development
```bash
# Chạy App1, App2 riêng lẻ với Node.js
# Xem chi tiết trong DEPLOYMENT.md
```

---

## 📖 Documentation Files

| File | Mô tả |
|------|-------|
| `README.md` | Tài liệu đầy đủ, kiến trúc, API docs |
| `README-SINGLE-CONTAINER.md` | Hướng dẫn single container |
| `DEPLOYMENT.md` | 3 phương pháp deployment |
| `EXPLOITATION_GUIDE.md` | Chi tiết cách exploit SQLi |
| `QUICKSTART.md` | Quick reference, payloads |
| `PROJECT_SUMMARY.md` | File này - tổng quan dự án |

---

## 🧪 Testing

### Test locally (without Docker):
```powershell
.\test-local.ps1
```

### Test with Docker:
```bash
docker logs -f ctf-challenge

# Test endpoints
curl http://localhost:8080/api/app1/user?id=1
curl "http://localhost:8080/api/app2/note?id=1%20OR%201=1"
```

### Test from browser:
1. Open http://localhost:8080
2. Left panel: Test App1 (safe)
3. Right panel: Test App2 (vulnerable)
4. Enter payload: `1 OR 1=1`
5. Click "Load Note"
6. Find FLAG! 🎉

---

## 🎯 CTF Challenge Info

**Difficulty:** ⭐⭐ (Easy-Medium)

**Time to solve:** 10-30 minutes

**Skills required:**
- Basic SQL knowledge
- HTTP/REST APIs
- Basic JavaScript

**Hints provided:**
- Frontend UI has built-in hints
- Source code is available for learning
- EXPLOITATION_GUIDE.md has detailed walkthrough

**Educational value:** ⭐⭐⭐⭐⭐
- Excellent for learning SQL injection
- Shows real microservice architecture
- Demonstrates safe vs unsafe coding
- Hands-on Docker/container experience

---

## ⚠️  Security Disclaimer

**CÓ TÌNH vulnerable cho mục đích giáo dục!**

- ❌ **KHÔNG BAO GIỜ** deploy code như này vào production
- ✅ **LUÔN LUÔN** sử dụng parameterized queries
- ✅ **LUÔN LUÔN** validate và sanitize user input
- ✅ **LUÔN LUÔN** follow security best practices

---

## 🎉 Next Steps

1. ✅ **Deploy:** Chạy `.\build-and-run.ps1`
2. ✅ **Access:** Mở http://localhost:8080
3. ✅ **Exploit:** Thử các SQL injection payloads
4. ✅ **Learn:** Đọc source code App1 vs App2
5. ✅ **Practice:** Thử các attack vectors khác
6. ✅ **Fix:** Sửa lỗi trong App2 để học cách secure coding

---

## 📞 Support

Nếu gặp vấn đề:

1. Kiểm tra logs: `docker logs -f ctf-challenge`
2. Đọc DEPLOYMENT.md → Troubleshooting section
3. Rebuild từ đầu: `docker rm -f ctf-challenge && docker build --no-cache -t ctf-microservices .`
4. Test locally: `.\test-local.ps1`

---

## 🏆 Success Criteria

✅ Container running: `docker ps | grep ctf-challenge`
✅ Frontend accessible: http://localhost:8080
✅ App1 returns data: `/api/app1/user?id=1`
✅ App2 vulnerable: `/api/app2/note?id=1 OR 1=1`
✅ FLAG found: `FLAG{SQLi_Is_Dangerous_Use_Prepared_Statements!}`

---

**🎊 Dự án hoàn thành! Chúc bạn học tốt và exploit thành công! 🎊**

Made with ❤️  for cybersecurity education
