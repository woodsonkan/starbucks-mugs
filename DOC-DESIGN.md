# Starbucks 城市杯收藏管理系统 - 详细设计文档

## 1. 系统架构

### 1.1 整体架构

```
┌─────────────────────────────────────────────────────────────┐
│                        前端 (Frontend)                       │
│  React + TypeScript + Ant Design + Leaflet + i18next           │
└──────────────────────────────┬──────────────────────────────┘
                               │ HTTP/HTTPS
                               │ JSON
┌──────────────────────────────▼──────────────────────────────┐
│                        后端 (Backend)                        │
│  Node.js + Express + Prisma ORM + JWT + BCrypt             │
└──────────────────────────────┬──────────────────────────────┘
                               │ PostgreSQL Protocol
                               │
┌──────────────────────────────▼──────────────────────────────┐
│                      数据库 (Database)                      │
│                    PostgreSQL 15+                          │
└─────────────────────────────────────────────────────────────┘
```

### 1.2 系统部署架构

```
                        ┌──────────────┐
                        │   用户端     │
                        │ (浏览器)    │
                        └──────┬─────┘
                               │
                    ┌──────────┴──────────┐
                    │   公网/内网访问      │
                    │  frp (端口11981)   │
                    └──────────┬──────────┘
                               │
┌──────────────────────────────▼──────────────────────────────┐
│                      应用服务器                              │
│  ┌──────────────┐    ┌──────────────┐                       │
│  │  Frontend    │───▶│   Backend   │                       │
│  │  (Vite:5173) │◀───│  (Express) │                       │
│  └──────────────┘    └──────┬──────┘                       │
│                             │                               │
│                             ▼                               │
│                    ┌──────────────┐                        │
│                    │ PostgreSQL   │                        │
│                    │ (192.168.0.44)│                        │
│                    └──────────────┘                        │
└────────────────────────────────────────────────────────���─────┘
```

## 2. 模块设计

### 2.1 认证模块

```
┌─────────────────────────────────────────┐
│              AuthModule                 │
├─────────────────────────────────────────┤
│  Login Component                        │
│  - username/password input             │
│  - JWT token generation               │
│  - AuthContext (global state)         │
├─────────────────────────────────────────┤
│  Register Component                    │
│  - User registration                  │
│  - Email verification (future)       │
├─────────────────────────────────────────┤
│  ChangePassword Modal                 │
│  - User's own password               │
│  - Admin can change any user       │
└─────────────────────────────────────────┘
```

**核心逻辑**:
```typescript
// 登录流程
1. 用户输入用户名密码
2. 后端验证用户名密码
3. 生成JWT令牌（包含userId和role）
4. 前端存储令牌到localStorage
5. AuthContext更新用户状态

// 密码修改流程
1. 验证当前密码
2. BCrypt加密新密码
3. 更新数据库
4. 使旧令牌失效
```

### 2.2 杯子管理模块

```
┌─────────────────────────────────────────┐
│              MugModule                  │
├─────────────────────────────────────────┤
│  Views:                                │
│  - Gallery View (卡片画廊)             │
│  - Tree View (地理树形)                 │
│  - List View (表格列表)                 │
│  - Map View (地图标记)                  │
├─────────────────────────────────────────┤
│  Filters:                              │
│  - Series (系列筛选)                   │
│  - Country (国家筛选)                  │
│  - City (城市筛选)                      │
│  - Search (关键字搜索)                 │
├─────────────────────────────────────────┤
│  Admin Operations:                     │
│  - Create/Edit/Delete mug             │
│  - Import from CSV/JSON               │
└─────────────────────────────────────────┘
```

**核心逻辑**:
```typescript
// 树形视图数据结构
{
  continent: {
    country: {
      province: {
        city: {
          mugs: [/* cups */]
        }
      }
    }
  }
}

// 地图标记
- 城市级: 显示每个城市的杯子
- 省份级: 聚合显示该省份杯子数
- 国家级: 聚合显示该国家杯子数
```

### 2.3 地理管理模块

```
┌─────────────────────────────────────────┐
│             GeoModule                   │
├─────────────────────────────────────────┤
│  Hierarchy:                           │
│  Continent (大洲)                      │
│    └─ Country (国家)                   │
│         └─ Province (省份)            │
│              └─ City (城市)           │
├──���─��────────────────────────────────────┤
│  Features:                             │
│  - Tree View (树形展开/折叠)          │
│  - List View (表格分页)               │
│  - Map View (地图标记)                 │
│  - Show More (超过10个城市时显示)      │
└─────────────────────────────────────────┘
```

**核心逻辑**:
```typescript
// 树形数据结构
const buildTree = () => {
  // 按大洲分组
  // 按国家分组
  // 按省份分组
  // 按城市分组
  // 显示杯子列表(最多10个)
  // "还有N个杯子"提示
}

// 展开/折叠状态
- expandedKeys: Tree组件展开的键
- expandedData: 自定义展开状态(Show More)
- 两者独立管理，避免冲突
```

### 2.4 收藏管理模块

```
┌─────────────────────────────────────────┐
│          CollectionModule                │
├─────────────────────────────────────────┤
│  Status:                              │
│  - OWNED (已拥有)                     │
│  - WANT (想要)                        │
│  - SOLD (已售出)                      │
├─────────────────────────────────────────┤
│  Properties:                          │
│  - acquisitionDate (获得日期)        │
│  - acquisitionChannel (获得渠道)    │
│  - purchasePrice (购买价格)         │
│  - currentValue (当前价值)           │
│  - condition (品相: NEW/USED)       │
│  - quantity (数量)                  │
│  - notes (备注)                       │
└─────────────────────────────────────────┘
```

**统计计算**:
```typescript
// 拥有数量
ownedCount = collections.filter(c => c.status === 'OWNED').length

// 总价值
totalValue = collections
  .filter(c => c.status === 'OWNED')
  .reduce((sum, c) => sum + (c.currentValue || c.purchasePrice || 0), 0)

// 投资回报
profit = transactions
  .filter(t => t.type === 'SELL')
  .reduce((sum, t) => sum + t.amount, 0)
  - transactions
  .filter(t => t.type === 'BUY')
  .reduce((sum, t) => sum + t.amount, 0)
```

### 2.5 数据分析模块

```
┌─────────────────────────────────────────┐
│           AnalyticsModule                 │
├─────────────────────────────────────────┤
│  Dashboard:                           │
│  - 总收藏数                           │
│  - 想要数                             │
│  - 总投入价值                         │
│  - 投资盈亏                          │
├─────────────────────────────────────────┤
│  Series Distribution:                │
│  - 各系列收藏数量                    │
│  - 百分比                            │
├─────────────────────────────────────────┤
│  Geo Distribution:                   │
│  - 按国家分布                        │
│  - 按城市分布                        │
│  - 带分页                            │
├─────────────────────────────────────────┤
│  Cost Analysis:                       │
│  - ��成本                            │
│  - 平均成本                          │
│  - 按系列分析                        │
└─────────────────────────────────────────┘
```

## 3. 组件设计

### 3.1 MainLayout

```typescript
// 响应式布局组件
interface MainLayoutProps {
  // 状态
  collapsed: boolean      // 侧边栏折叠状态
  mobileMenuOpen: boolean // 移动端菜单
  isMobile: boolean       // 是否移动端
  
  // 布局
  - Desktop: Sider + Content
  - Mobile: Drawer menu + Content
  
  // 功能
  - Language Switch (EN/ZH)
  - User Menu (avatar dropdown)
  - Logout
}
```

### 3.2 Mugs 页面

```typescript
// 杯子库页面
interface MugsPageState {
  // 数据
  mugs: MugData[]
  series: SeriesData[]
  cities: CityData[]
  
  // 视图
  viewMode: 'gallery' | 'tree' | 'list' | 'map'
  mapLevel: 'city' | 'province' | 'country'
  
  // 分页
  page: number
  limit: number
  total: number
  
  // 筛选
  filters: {
    seriesId: string
    cityId: string
    countryId: string
    search: string
  }
}
```

### 3.3 Dashboard

```typescript
// 仪表盘数据
interface DashboardStats {
  overview: {
    totalMugs: number
    totalSeries: number
    ownedCount: number
    wantCount: number
    ownedPercentage: string
    wantPercentage: string
    soldCount: number
  }
  
  series: {
    ownedDistribution: Record<string, number>
    ownedPercentages: Record<string, string>
    wantDistribution: Record<string, number>
    wantPercentages: Record<string, string>
  }
  
  ownedGeo: {
    countries: Record<string, number>
    cities: Record<string, number>
  }
  
  wantGeo: {
    countries: Record<string, number>
    cities: Record<string, number>
  }
  
  costAnalysis: {
    owned: {
      totalCost: number
      avgCost: number
      bySeries: Record<string, number>
    }
    want: {
      totalCost: number
      avgCost: number
      bySeries: Record<string, number>
    }
  }
  
  transactions: {
    profit: number
  }
}
```

## 4. 安全设计

### 4.1 认证流程

```
用户登录
    │
    ▼
输入用户名密码
    │
    ▼
 POST /api/auth/login
    │
    ▼
验证用户名密码（BCrypt比较）
    │
    ▼
生成JWT（包含userId, username, role）
    │
    ▼
返回token，前端存储到localStorage
    │
    ▼
后续请求在Authorization头中携带token
    │
    ▼
后端验证token，解析用户信息
    │
    ▼
检查权限，决定是否允许访问
```

### 4.2 权限控制

```typescript
// 路由级权限
const adminRoutes = [
  '/admin/users',
  '/admin/series',
  '/admin/mugs',
  '/admin/import'
]

// 组件级权限
{isAdmin && <Button>删除</Button>}

// API级权限
router.delete('/mugs/:id', auth, requireAdmin, deleteMug)
```

### 4.3 数据隔离

- 用户只能查看和修改自己的收藏
- 交易记录与用户绑定
- 管理员可以查看所有用户数据

---

更新时间: 2026-04-13