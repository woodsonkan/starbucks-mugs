# 星巴克城市杯收藏管理系统

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-18%2B-green?style=flat&logo=node.js" alt="Node.js">
  <img src="https://img.shields.io/badge/React-18-blue?style=flat&logo=react" alt="React">
  <img src="https://img.shields.io/badge/PostgreSQL-15%2B-blue?style=flat&logo=postgresql" alt="PostgreSQL">
  <img src="https://img.shields.io/badge/License-MIT-green?style=flat" alt="License">
</p>

一个功能完整的星巴克城市杯收藏管理系统，支持：
- 🗺️ 地理信息管理（大洲/国家/省/城市）
- ☕ 杯子库管理（四种视图：画廊/树形/列表/地图）
- 📦 个人收藏管理
- 💰 交易记录与投资分析
- 🛒 渠道管理
- 📊 数据分析仪表盘
- 📥 数据导入功能
- 🌐 中英文双语支持
- 📱 移动端响应式布局

---

## 快速链接

| 文档 | 说明 | 链接 |
|------|------|------|
| 📖 **README** | 本文档 | 当前文件 |
| 🗄️ **数据库设计** | 数据库结构、API端点 | [DOC-DATABASE.md](./DOC-DATABASE.md) |
| 📋 **需求分析** | 功能需求、非功能需求 | [DOC-REQUIREMENTS.md](./DOC-REQUIREMENTS.md) |
| 🏗️ **详细设计** | 系统架构、模块设计 | [DOC-DESIGN.md](./DOC-DESIGN.md) |
| ⚙️ **安装指南** | 安装、部署、配置 | [DOC-INSTALL.md](./DOC-INSTALL.md) |
| 📖 **操作手册** | 用户操作说明 | [DOC-MANUAL.md](./DOC-MANUAL.md) |

---

## 在线演示

- **本地访问**: http://localhost:5173
- **公网访问**: http://work.oneshotgo.com:11981

> 默认账号: `admin` / `admin123`

---

## 功能特点

### 杯子管理
- 四种视图模式：画廊、树形、列表、地图
- 按系列/国家/城市筛选
- 关键字搜索
- 地理树形层级展示（含杯子数量统计）
- 地图标记（城市/省份/国家级别）

### 收藏管理
- 添加/编辑/删除收藏
- 状态标记：已拥有、想要、已售出
- 数量追踪
- 价值评估

### 交易管理
- 买入/卖出记录
- 费用追踪
- 投资盈亏计算

### 数据分析
- 仪表盘概览
- 系列分布统计
- 地区分布统计
- 价值分析

### 管理员功能
- 用户管理
- 杯子/系列管理
- 地理信息管理
- 数据导入/导出

---

## 技术栈

### 后端
- Node.js + Express + TypeScript
- Prisma ORM
- PostgreSQL 数据库
- JWT 认证
- BCrypt 密码加密

### 前端
- React 18 + TypeScript
- Vite
- Ant Design 5.x
- React Router 6
- i18next 国际化
- Leaflet 地图

---

## 环境要求

| 软件 | 版本要求 |
|------|---------|
| Node.js | 18.x 或更高 |
| PostgreSQL | 15.x 或更高 |
| 内存 | 4GB 或以上 |
| 磁盘 | 10GB 或以上 |

---

## 安装部署

### 本地开发

```bash
# 1. 克隆项目
git clone https://github.com/woodsonkan/starbucks-mugs.git
cd starbucks-mugs

# 2. 安装后端依赖
cd backend
npm install

# 3. 安装前端依赖
cd ../frontend
npm install

# 4. 启动后端
cd ../backend
npm run dev

# 5. 启动前端（新终端）
cd ../frontend
npm run dev
```

### Docker 部署

```bash
# 使用 Docker Compose
docker-compose up -d
```

### 公网访问

系统已配置 frpc 内网穿透，可通过 `http://work.oneshotgo.com:11981` 访问。

详细说明见 [DOC-INSTALL.md](./DOC-INSTALL.md)

---

## 项目结构

```
starbucks-mugs/
├── backend/                 # 后端服务
│   ├── src/
│   │   ├── controllers/    # API控制器
│   │   ├── routes/         # 路由定义
│   │   ├── middleware/     # 认证中间件
│   │   └── index.ts      # 入口文件
│   ├── prisma/
│   │   └── schema.prisma    # 数据库模型
│   ├── uploads/            # 上传文件
│   └── package.json
│
├── frontend/               # 前端应用
│   ├── src/
│   │   ├── components/    # 公共组件
│   │   ├── pages/         # 页面组件
│   │   ├── i18n/          # 国际化语言包
│   │   ├── services/      # API服务
│   │   └── context/      # React Context
│   └── package.json
│
├── database/              # 数据库脚本
│   └── init.sql
│
├── DOC-*.md               # 项目文档
└── README.md
```

---

## 数据库

系统使用 PostgreSQL，包含以下数据表：

- User（用户）
- Series（系列）
- Continent（大洲）
- Country（国家）
- Province（省份）
- City（城市）
- Mug（杯子）
- Collection（收藏）
- Transaction（交易）
- Channel（渠道）

详细说明见 [DOC-DATABASE.md](./DOC-DATABASE.md)

---

## 许可证

MIT License

---

## 贡献者

- 项目维护: woodsonkan@gmail.com
- GitHub: https://github.com/woodsonkan/starbucks-mugs

---

<p align="center">Made with ❤️ for Starbucks Mug Collectors</p>