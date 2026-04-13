# Starbucks 城市杯收藏管理系统 - 数据库设计文档

## 1. 数据库概述

- **数据库类型**: PostgreSQL
- **数据库地址**: postgresql://192.168.0.44:5432/starbucks_mugs
- **时区**: UTC+8 (中国标准时间)

## 2. 数据模型

### 2.1 用户表 (User)

| 字段名 | 类型 | 说明 | 约束 |
|--------|------|------|------|
| id | UUID | 主键 | PRIMARY KEY |
| username | VARCHAR(50) | 用户名 | UNIQUE, NOT NULL |
| password | VARCHAR(255) | 密码(BCrypt加密) | NOT NULL |
| email | VARCHAR(100) | 邮箱 | UNIQUE |
| role | ENUM('user','admin') | 角色 | DEFAULT 'user' |
| isActive | BOOLEAN | 是否激活 | DEFAULT true |
| createdAt | TIMESTAMP | 创建时间 | DEFAULT NOW() |
| updatedAt | TIMESTAMP | 更新时间 | DEFAULT NOW() |

### 2.2 系列表 (Series)

| 字段名 | 类型 | 说明 | 约束 |
|--------|------|------|------|
| id | UUID | 主键 | PRIMARY KEY |
| nameCn | VARCHAR(100) | 中文名称 | NOT NULL |
| nameEn | VARCHAR(100) | 英文名称 | NOT NULL |
| color | VARCHAR(20) | 主题色 | |
| descriptionCn | TEXT | 中文描述 | |
| descriptionEn | TEXT | 英文描述 | |
| sortOrder | INTEGER | 排序 | DEFAULT 0 |
| createdAt | TIMESTAMP | 创建时间 | DEFAULT NOW() |

### 2.3 地理表 (Continent - 大洲)

| 字段名 | 类型 | 说明 | 约束 |
|--------|------|------|------|
| id | UUID | 主键 | PRIMARY KEY |
| nameCn | VARCHAR(50) | 中文名称 | NOT NULL |
| nameEn | VARCHAR(50) | 英文名称 | NOT NULL |
| code | VARCHAR(10) | 代码(如: AS, EU) | UNIQUE |
| sortOrder | INTEGER | 排序 | DEFAULT 0 |

### 2.4 国家表 (Country)

| 字段名 | 类型 | 说明 | 约束 |
|--------|------|------|------|
| id | UUID | 主键 | PRIMARY KEY |
| continentId | UUID | 大洲ID | FK -> Continent |
| nameCn | VARCHAR(100) | 中文名称 | NOT NULL |
| nameEn | VARCHAR(100) | 英文名称 | NOT NULL |
| code | VARCHAR(10) | 国家代码(如: CN, US) | UNIQUE |
| flagUrl | VARCHAR(255) | 国旗URL | |
| currency | VARCHAR(10) | 货币代码 | |
| currencyName | VARCHAR(50) | 货币名称 | |
| capital | VARCHAR(100) | 首都 | |
| population | BIGINT | 人口 | |
| area | BIGINT | 面积(km²) | |
| sortOrder | INTEGER | 排序 | DEFAULT 0 |

### 2.5 省份表 (Province)

| 字段名 | 类型 | 说明 | 约束 |
|--------|------|------|------|
| id | UUID | 主键 | PRIMARY KEY |
| countryId | UUID | 国家ID | FK -> Country, NOT NULL |
| nameCn | VARCHAR(100) | 中文名称 | NOT NULL |
| nameEn | VARCHAR(100) | 英文名称 | NOT NULL |
| sortOrder | INTEGER | 排序 | DEFAULT 0 |

### 2.6 城市表 (City)

| 字段名 | 类型 | 说明 | 约束 |
|--------|------|------|------|
| id | UUID | 主键 | PRIMARY KEY |
| countryId | UUID | 国家ID | FK -> Country |
| provinceId | UUID | 省份ID | FK -> Province |
| nameCn | VARCHAR(100) | 中文名称 | NOT NULL |
| nameEn | VARCHAR(100) | 英文名称 | NOT NULL |
| latitude | DECIMAL(10,6) | 纬度 | |
| longitude | DECIMAL(10,6) | 经度 | |
| hasMugReleased | BOOLEAN | 是否有杯子发行 | DEFAULT false |
| sortOrder | INTEGER | 排序 | DEFAULT 0 |

### 2.7 杯子表 (Mug)

| 字段名 | 类型 | 说明 | 约束 |
|--------|------|------|------|
| id | UUID | 主键 | PRIMARY KEY |
| nameCn | VARCHAR(200) | 中文名称 | NOT NULL |
| nameEn | VARCHAR(200) | 英文名称 | |
| sku | VARCHAR(50) | SKU编号 | |
| price | DECIMAL(10,2) | 价格 | |
| currency | VARCHAR(10) | 货币 | DEFAULT 'CNY' |
| releaseDate | DATE | 发售日期 | |
| discontinueDate | DATE | 停产日期 | |
| descriptionCn | TEXT | 中文描述 | |
| descriptionEn | TEXT | 英文描述 | |
| sourceUrl | VARCHAR(500) | 来源URL | |
| imageUrl | VARCHAR(500) | 图片URL | |
| localImageUrl | VARCHAR(500) | 本地图片路径 | |
| isLimited | BOOLEAN | 是否限定 | DEFAULT false |
| estimatedValue | DECIMAL(10,2) | 估值 | |
| rarity | VARCHAR(20) | 稀有度(common/rare/epic/legend) | |
| seriesId | UUID | 系列ID | FK -> Series |
| cityId | UUID | 城市ID | FK -> City |
| createdAt | TIMESTAMP | 创建时间 | DEFAULT NOW() |
| updatedAt | TIMESTAMP | 更新时间 | DEFAULT NOW() |

### 2.8 收藏表 (Collection)

| 字段名 | 类型 | 说明 | 约束 |
|--------|------|------|------|
| id | UUID | 主键 | PRIMARY KEY |
| userId | UUID | 用户ID | FK -> User, NOT NULL |
| mugId | UUID | 杯子ID | FK -> Mug, NOT NULL |
| acquisitionDate | DATE | 获得日期 | |
| acquisitionChannel | VARCHAR(100) | 获得渠道 | |
| purchasePrice | DECIMAL(10,2) | 购买价格 | |
| currentValue | DECIMAL(10,2) | 当前价值 | |
| condition | ENUM('NEW','USED') | 品相 | DEFAULT 'NEW' |
| status | ENUM('OWNED','WANT','SOLD') | 状态 | DEFAULT 'OWNED' |
| quantity | INTEGER | 数量 | DEFAULT 1 |
| notes | TEXT | 备注 | |
| photoPath | VARCHAR(500) | 照片路径 | |
| createdAt | TIMESTAMP | 创建时间 | DEFAULT NOW() |
| updatedAt | TIMESTAMP | 更新时间 | DEFAULT NOW() |

**唯一约束**: UNIQUE(userId, mugId)

### 2.9 交易表 (Transaction)

| 字段名 | 类型 | 说明 | 约束 |
|--------|------|------|------|
| id | UUID | 主键 | PRIMARY KEY |
| userId | UUID | 用户ID | FK -> User, NOT NULL |
| mugId | UUID | 杯子ID | FK -> Mug, NOT NULL |
| type | ENUM('BUY','SELL') | 交易类型 | NOT NULL |
| date | DATE | 交易日期 | |
| amount | DECIMAL(10,2) | 金额 | NOT NULL |
| fees | DECIMAL(10,2) | 手续费 | |
| channelId | UUID | 渠道ID | FK -> Channel |
| notes | TEXT | 备注 | |
| createdAt | TIMESTAMP | 创建时间 | DEFAULT NOW() |

### 2.10 渠道表 (Channel)

| 字段名 | 类型 | 说明 | 约束 |
|--------|------|------|------|
| id | UUID | 主键 | PRIMARY KEY |
| name | VARCHAR(100) | 名称 | NOT NULL |
| type | ENUM('BUY','SELL','BOTH') | 类型 | DEFAULT 'BOTH' |
| website | VARCHAR(500) | 网站 | |
| contact | VARCHAR(200) | 联系方式 | |
| notes | TEXT | 备注 | |
| createdAt | TIMESTAMP | 创建时间 | DEFAULT NOW() |

## 3. 数据库关系图

```
User (1) ──────< (N) Collection
User (1) ──────< (N) Transaction
Mug (1) ──────< (N) Collection
Mug (1) ──────< (N) Transaction
Series (1) ──────< (N) Mug
City (1) ──────< (N) Mug
City (1) ──────< (N) Province
Province (1) ──────< (N) City
Country (1) ──────< (N) Province
Country (1) ──────< (N) City
Continent (1) ──────< (N) Country
Channel (1) ──────< (N) Transaction
```

## 4. API 端点

### 认证
- POST /api/auth/register - 注册
- POST /api/auth/login - 登录
- POST /api/auth/change-password - 修改密码

### 杯子管理
- GET /api/mugs - 获取杯子列表
- GET /api/mugs/:id - 获取杯子详情
- POST /api/mugs - 创建杯子(管理员)
- PUT /api/mugs/:id - 更新杯子(管理员)
- DELETE /api/mugs/:id - 删除杯子(管理员)

### 系列管理
- GET /api/series - 获取系列列表
- POST /api/series - 创建系列(管理员)
- PUT /api/series/:id - 更新系列(管理员)
- DELETE /api/series/:id - 删除系列(管理员)

### 地理管理
- GET /api/continents - 大洲列表
- GET /api/countries - 国家列表
- GET /api/provinces - 省份列表
- GET /api/cities - 城市列表
- POST /api/continents - 创建大洲(管理员)
- POST /api/countries - 创建国家(管理员)
- POST /api/provinces - 创建省份(管理员)
- POST /api/cities - 创建城市(管理员)

### 收藏管理
- GET /api/collections - 我的收藏
- POST /api/collections - 添加收藏
- PUT /api/collections/:id - 更新收藏
- DELETE /api/collections/:id - 删除收藏

### 交易管理
- GET /api/transactions - 交易记录
- POST /api/transactions - 添加交易
- DELETE /api/transactions/:id - 删除交易

### 渠道管理
- GET /api/channels - 渠道列表
- POST /api/channels - 创建渠道(管理员)
- PUT /api/channels/:id - 更新渠道(管理员)
- DELETE /api/channels/:id - 删除渠道(管理员)

### 数据分析
- GET /api/analytics/dashboard - 仪表盘数据

### 用户管理(管理员)
- GET /api/admin/users - 用户列表
- PUT /api/admin/users/:id - 更新用户
- DELETE /api/admin/users/:id - 删除用户

### 数据导入(管理员)
- POST /api/import/mugs - 导入杯子数据
- POST /api/import/geo - 导入地理数据

## 5. 索引

```sql
-- 杯子表索引
CREATE INDEX idx_mug_series ON "Mug"(seriesId);
CREATE INDEX idx_mug_city ON "Mug"(cityId);
CREATE INDEX idx_mug_release_date ON "Mug"(releaseDate);

-- 收藏表索引
CREATE INDEX idx_collection_user ON "Collection"(userId);
CREATE INDEX idx_collection_mug ON "Collection"(mugId);
CREATE INDEX idx_collection_status ON "Collection"(status);

-- 交易表索引
CREATE INDEX idx_transaction_user ON "Transaction"(userId);
CREATE INDEX idx_transaction_date ON "Transaction"(date);

-- 地理表索引
CREATE INDEX idx_city_country ON "City"(countryId);
CREATE INDEX idx_city_province ON "City"(provinceId);
CREATE INDEX idx_province_country ON "Province"(countryId);
CREATE INDEX idx_country_continent ON "Country"(continentId);
```

## 6. 初始化数据

系统初始化时会自动导入以下数据:
- 大洲数据 (7个)
- 国家数据 (33个国家)
- 省份数据
- 城市数据
- 系列数据

杯子数据需要通过管理后台或导入功能手动添加。

---

更新时间: 2026-04-13