# 星巴克城市杯收藏管理系统

## 项目简介

一个功能完整的星巴克城市杯收藏管理系统，支持：
- 🗺️ 地理信息管理（大洲/国家/省/城市）
- ☕ 杯子库管理
- 📦 个人收藏管理
- 💰 交易记录与投资分析
- 🛒 渠道管理
- 📊 数据分析
- 📥 数据导入功能
- 🌐 中英文双语支持
- 📱 四种视图模式（画廊/树形/列表/地图）

## 技术栈

### 后端
- Node.js + Express + TypeScript
- Prisma ORM
- PostgreSQL 数据库
- JWT 认证

### 前端
- React 18 + TypeScript
- Vite
- Ant Design UI
- i18next 国际化

## 环境要求

- Node.js 18+
- PostgreSQL 14+
- Ubuntu 服务器 (或其他 Linux)

## 安装步骤

### 1. 克隆项目

```bash
cd /e/源代码
```

### 2. 安装后端依赖

```bash
cd starbucks-mugs/backend
npm install
```

### 3. 配置环境变量

编辑 `.env` 文件：

```
PORT=3001
DATABASE_URL="postgresql://postgres:postgres@192.168.0.44:5432/starbucks_mugs?schema=public"
JWT_SECRET="your_jwt_secret_key"
JWT_EXPIRES_IN="7d"
```

### 4. 初始化数据库

```bash
# 生成 Prisma Client
npx prisma generate

# 执行数据库迁移
npx prisma migrate dev

# 或者使用
npx prisma db push
```

### 5. 安装前端依赖

```bash
cd ../frontend
npm install
```

## 启动项目

### 启动后端

```bash
cd starbucks-mugs/backend
npm run dev
```

后端将在 http://localhost:3001 运行

### 启动前端

```bash
cd starbucks-mugs/frontend
npm run dev
```

前端将在 http://localhost:5173 运行

## 默认账号

第一个注册的用户将成为管理员 (ADMIN)

## 数据导入

管理后台提供数据导入功能，支持：
- JSON 格式文件
- 批量导入杯子数据
- 字段自动映射

## 项目结构

```
starbucks-mugs/
├── backend/                 # 后端
│   ├── src/
│   │   ├── controllers/    # 控制器
│   │   ├── routes/         # 路由
│   │   ├── middleware/     # 中间件
│   │   └── services/       # 服务
│   ├── prisma/
│   │   └── schema.prisma    # 数据库模型
│   └── package.json
│
├── frontend/               # 前端
│   ├── src/
│   │   ├── components/    # 组件
│   │   ├── pages/         # 页面
│   │   ├── i18n/          # 国际化
│   │   └── services/      # API服务
│   └── package.json
│
└── database/              # 数据库脚本
    └── init.sql
```

## API 文档

启动后端后可访问：
- 健康检查: http://localhost:3001/api/health
- (如需完整API文档可添加Swagger)

## 常见问题

### 数据库连接失败

检查 `.env` 中的 `DATABASE_URL` 是否正确

### 端口被占用

修改 `.env` 中的 `PORT` 或前端 `vite.config.ts` 中的端口

## 许可证

MIT
