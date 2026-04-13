# Starbucks 城市杯收藏管理系统 - 安装指南

## 1. 系统要求

### 1.1 硬件要求
- CPU: 2核或以上
- 内存: 4GB或以上
- 磁盘空间: 10GB可用空间

### 1.2 软件要求
- 操作系统: Windows 10+ / Ubuntu 20.04+ / macOS 12+
- Node.js: 18.x 或更高
- PostgreSQL: 15.x 或更高
- Docker: 24.x (可选，用于Docker部署)

## 2. 快速安装（Windows）

### 2.1 手动安装

1. **安装 Node.js**
   - 下载地址: https://nodejs.org/
   - 选择 LTS 版本（18.x）

2. **安装 PostgreSQL**
   - 下载地址: https://www.postgresql.org/download/
   - 或使用便携版（如 Postgres.app

3. **克隆项目**
   ```bash
   git clone https://github.com/woodsonkan/starbucks-mugs.git
   cd starbucks-mugs
   ```

4. **配置数据库**
   - 创建数据库 `starbucks_mugs`
   ```sql
   CREATE DATABASE starbucks_mugs;
   ```

5. **配置后端**
   ```bash
   cd backend
   npm install
   ```
   - 编辑 `.env` 文件或修改数据库配置

6. **配置前端**
   ```bash
   cd frontend
   npm install
   ```

7. **启动服务**
   - 启动后端:
   ```bash
   cd backend
   npm run dev
   ```
   - 启动前端（新终端）:
   ```bash
   cd frontend
   npm run dev
   ```

8. **访问系统**
   - 本地: http://localhost:5173
   - 默认账号: admin / admin123

### 2.2 使用安装脚本

```bash
# 双击 start.bat
```

或使用 PowerShell:
```powershell
.\start.ps1
```

## 3. Docker 安装

### 3.1 使用 Docker Compose

```bash
# 构建并启动
docker-compose up -d
```

### 3.2 手动构建

```bash
# 构建前端
cd frontend
npm run build
docker build -t starbucks-mugs-frontend .

# 构建后端
cd ../backend
docker build -t starbucks-mugs-backend .
```

## 4. Ubuntu/Linux 安装

### 4.1 使用一键部署脚本

```bash
# 上传文件到服务器
scp -r starbucks-mugs user@server:/home/user/

# SSH登录服务器
ssh user@server

# 运行安装脚本
bash install-ubuntu.sh
```

### 4.2 手动部署

```bash
# 安装Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# 安装PostgreSQL
sudo apt install postgresql postgresql-contrib

# 克隆项目
git clone https://github.com/woodsonkan/starbucks-mugs.git

# 配置数据库
sudo -u postgres createdb starbucks_mugs

# 安装后端依赖
cd backend
npm install

# 安装PM2
sudo npm install -g pm2

# 启动后端
pm2 start src/index.js --name starbucks-backend

# 构建前端
cd ../frontend
npm install
npm run build

# 配置Nginx
sudo cp nginx.conf /etc/nginx/sites-available/
sudo ln -s /etc/nginx/sites-available/starbucks-mugs /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## 5. 公网访问配置

### 5.1 frp 内网穿透

1. **下载 frp**
   ```
   https://github.com/fatedier/frp/releases
   ```

2. **配置 frpc.ini**
   ```ini
   [common]
   server_addr = your-frp-server.com
   server_port = 7000
   token = your-token

   [web]
   type = http
   local_port = 5173
   custom_domains = your-domain.com

   [api]
   type = tcp
   local_port = 3001
   remote_port = 11981
   ```

3. **启动 frpc**
   ```bash
   ./frpc -c frpc.ini
   ```

### 5.2 云服务器部署

使用 Nginx 反向代理:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:5173;
    }

    location /api {
        proxy_pass http://localhost:3001;
    }
}
```

## 6. 初始化数据

### 6.1 首次登录

1. 访问 http://localhost:5173
2. 使用默认账号登录：`admin` / `admin123`
3. 进入管理后台初始化数据

### 6.2 导入杯子数据

1. 进入管理员后台
2. 选择 Import 页面
3. 上传杯子数据文件（JSON/CSV格式）
4. 确认导入

### 6.3 地理数据

系统已预置以下地理数据:
- 7个大洲
- 33个国家
- 各省/城市数据

## 7. 防火墙配置

### 7.1 Windows 防火墙

```powershell
# 允许Node.js通过防火墙
netsh advfirewall firewall add rule name="Starbucks Backend" dir=in action=allow program="C:\Program Files\nodejs\node.exe" enable=yes
netsh advfirewall firewall add rule name="Starbucks Frontend" dir=in action=allow program="C:\Program Files\nodejs\node.exe" enable=yes
```

### 7.2 Ubuntu 防火墙

```bash
sudo ufw allow 5173/tcp  # frontend
sudo ufw allow 3001/tcp  # backend
sudo ufw allow 80/tcp    # http
sudo ufw allow 443/tcp   # https
```

## 8. 常见问题

### Q: 数据库连接失败
A: 检查PostgreSQL是否启动，数据库是否存在，用户名密码是否正确

### Q: 端口被占用
A: 使用 `netstat -ano` 查找占用端口的进程，或修改配置文件中的端口号

### Q: 前端无法访问后端API
A: 检查后端是否启动，检查API地址配置是否正确

### Q: 公网无法访问
A: 检查frpc/frps是否正常运行，检查防火墙规则

---

更新时间: 2026-04-13