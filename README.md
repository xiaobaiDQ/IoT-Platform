# IoT Platform - 物联网管理平台

基于 FastAPI + React + MQTT + Docker 的全栈物联网平台，支持多用户、RBAC权限、MQTT可视化控制、实时数据监控和Docker OTA升级。

## 系统架构

```
┌─────────────┐    HTTP/WS     ┌──────────────┐    MQTT     ┌──────────┐
│  React前端   │ ◄────────────► │  FastAPI后端  │ ◄────────► │   EMQX   │
│  (Nginx)    │                │  (Uvicorn)   │            │  Broker  │
└─────────────┘                └──────┬───────┘            └────┬─────┘
                                      │                        │
                                ┌─────▼──────┐          ┌─────▼──────┐
                                │ PostgreSQL  │          │  IoT 设备   │
                                └────────────┘          └────────────┘
```

## 技术栈

| 层级 | 技术 |
|------|------|
| 后端 | FastAPI, SQLAlchemy 2.0, asyncpg, aiomqtt |
| 前端 | React 18, TailwindCSS, ECharts, React Router v6 |
| 通信 | MQTT (EMQX), WebSocket |
| 数据库 | PostgreSQL 15 |
| 部署 | Docker + Docker Compose |

## 功能特性

- **用户系统**: JWT认证 + RBAC (admin/user)，数据按user_id隔离
- **设备管理**: 设备CRUD，用户只能查看自己的设备
- **MQTT控制台**: 可视化订阅/发布Topic管理，Key-Value配置，消息发布
- **实时监控**: MQTT → 后端 → WebSocket → 前端实时数据刷新
- **数据展示**: 当前温度、在线状态、ECharts历史曲线
- **设备OTA**: 模拟固件检查和下载接口
- **平台OTA**: Docker升级 (pull → down → up)，仅admin可操作
- **响应式UI**: 科幻风(Cyberpunk)，Mobile First，PC/手机自适应
- **一键部署**: Docker Compose 一键启动4个服务

## 快速开始

### Docker 部署（推荐）

```bash
# 1. 克隆项目
git clone <repo-url>
cd IOT_PT

# 2. 一键启动
docker-compose up -d --build

# 3. 等待所有服务就绪 (约1-2分钟)
docker-compose ps

# 4. 访问
# 前端: http://localhost:3000
# 后端API: http://localhost:8000/docs
# EMQX Dashboard: http://localhost:18083 (admin/public)
```

### 默认账号

| 角色 | 用户名 | 密码 |
|------|--------|------|
| 管理员 | admin | admin123 |

### 本地开发

**后端：**
```bash
cd backend
pip install -r requirements.txt

# 需要先启动 PostgreSQL 和 EMQX
# 修改环境变量指向本地服务
export POSTGRES_HOST=localhost
export MQTT_BROKER_HOST=localhost

uvicorn app.main:app --reload --port 8000
```

**前端：**
```bash
cd frontend
npm install
npm run dev
```

## 模拟设备

使用 Python 脚本模拟温度传感器：

```bash
# 安装依赖
pip install paho-mqtt

# 模拟设备ID=1，连接本地EMQX
python scripts/simulate_device.py --device-id 1 --broker localhost --port 1883

# 自定义参数
python scripts/simulate_device.py \
  --device-id 2 \
  --broker localhost \
  --port 1883 \
  --interval 2 \
  --base-temp 30
```

## 使用流程

1. **登录**: 使用 admin/admin123 登录
2. **创建设备**: 在「设备管理」页面添加设备
3. **配置MQTT**: 在「MQTT控制台」为设备添加订阅Topic（如 `device/1/temperature`）
4. **启动模拟器**: 运行 `simulate_device.py` 模拟数据上报
5. **查看数据**: 在「数据总览」或「MQTT控制台」查看实时温度和曲线
6. **用户管理**: admin可在「系统管理」中创建/删除用户

## API 文档

启动后端后访问: `http://localhost:8000/docs` (Swagger UI)

### 主要接口

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/auth/login | 用户登录 |
| GET/POST/DELETE | /api/users/ | 用户管理(admin) |
| GET/POST/DELETE | /api/devices/ | 设备管理 |
| GET/POST/DELETE | /api/mqtt/topics | MQTT Topic管理 |
| GET/POST/DELETE | /api/mqtt/config | 设备配置管理 |
| POST | /api/mqtt/publish | 发布MQTT消息 |
| GET | /api/data/{device_id} | 历史数据查询 |
| GET | /api/data/{device_id}/latest | 最新数据 |
| GET | /api/ota/check | 设备OTA检查 |
| POST | /api/system/upgrade | 平台Docker升级(admin) |
| WS | /ws/{device_id} | WebSocket实时推送 |

## 项目结构

```
IOT_PT/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI 入口
│   │   ├── core/                # 配置、安全、数据库
│   │   ├── models/              # SQLAlchemy ORM 模型
│   │   ├── schemas/             # Pydantic 校验
│   │   ├── api/                 # 路由 + 依赖注入
│   │   ├── mqtt/                # MQTT模块(独立封装)
│   │   │   ├── client.py        # 连接管理
│   │   │   ├── publisher.py     # 发布
│   │   │   ├── subscriber.py    # 订阅
│   │   │   └── handler.py       # 消息处理
│   │   └── utils/               # WebSocket管理器
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── api/                 # Axios 封装
│   │   ├── components/          # React 组件
│   │   ├── pages/               # 页面
│   │   ├── hooks/               # WebSocket Hook
│   │   ├── context/             # Auth Context
│   │   └── App.jsx              # 路由(HashRouter)
│   ├── nginx.conf
│   └── Dockerfile
├── scripts/
│   ├── simulate_device.py       # MQTT设备模拟器
│   └── upgrade.sh               # 平台升级脚本
├── docker-compose.yml
└── README.md
```

## 端口说明

| 服务 | 端口 | 用途 |
|------|------|------|
| Frontend | 3000 | Web UI |
| Backend | 8000 | REST API + WebSocket |
| PostgreSQL | 5432 | 数据库 |
| EMQX MQTT | 1883 | MQTT TCP |
| EMQX WS | 8083 | MQTT WebSocket |
| EMQX Dashboard | 18083 | EMQX 管理界面 |
