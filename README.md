# 🚀 Bun Demo 项目 v2.0

这是一个功能丰富的 Bun 示例项目，展示了 Bun 运行时的核心特性，使用 Elysia 框架构建。

## ✨ 项目特性

| 功能 | 说明 |
|------|------|
| ⚡ **Bun 运行时** | 极快的 JavaScript/TypeScript 运行时 |
| 🎯 **Elysia 框架** | 专为 Bun 设计的高性能 Web 框架 |
| 📝 **原生 TypeScript** | 无需编译，直接运行 `.ts` 文件 |
| 🗄️ **内置 SQLite** | 使用 `bun:sqlite` 原生数据库支持 |
| 🔐 **JWT 认证** | 完整的登录/注册/Token 认证流程 |
| 📝 **Todo 任务** | 带过滤、分页、批量操作的任务管理 |
| 💬 **WebSocket** | 实时聊天室功能 |
| 📤 **文件上传** | 单文件/多文件上传下载 |
| 📋 **日志中间件** | 彩色请求日志 |
| 📚 **Swagger 文档** | 自动生成 API 文档 |
| 🧪 **内置测试** | 使用 `bun:test` 进行单元测试 |

## 🛠️ 快速开始

### 1. 安装 Bun

```bash
# macOS / Linux
curl -fsSL https://bun.sh/install | bash

# 验证安装
bun --version
```

### 2. 安装依赖

```bash
cd bun-demo
bun install
```

### 3. 运行项目

```bash
# 开发模式（热重载）
bun run dev

# 生产模式
bun run start
```

### 4. 访问服务

- 🌐 **聊天室**: http://localhost:3000
- 📚 **API 文档**: http://localhost:3000/swagger
- ❤️ **健康检查**: http://localhost:3000/health

## 📁 项目结构

```
bun-demo/
├── public/                    # 静态文件
│   └── index.html            # WebSocket 聊天室页面
├── src/
│   ├── config/
│   │   └── env.ts            # 环境变量配置
│   ├── db/
│   │   └── database.ts       # SQLite 数据库模块
│   ├── middleware/
│   │   ├── auth.ts           # JWT 认证中间件
│   │   └── logger.ts         # 日志中间件
│   ├── routes/
│   │   ├── auth.ts           # 认证路由
│   │   ├── todos.ts          # Todo 路由
│   │   ├── upload.ts         # 文件上传路由
│   │   ├── users.ts          # 用户路由
│   │   └── websocket.ts      # WebSocket 路由
│   ├── test/
│   │   └── api.test.ts       # 测试文件
│   └── index.ts              # 主入口
├── package.json
├── tsconfig.json
└── README.md
```

## 🌐 API 接口

### 系统接口

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | `/` | 聊天室首页 |
| GET | `/api` | API 信息 |
| GET | `/health` | 健康检查 |
| GET | `/swagger` | Swagger 文档 |

### 认证接口 `/auth`

| 方法 | 路径 | 描述 |
|------|------|------|
| POST | `/auth/register` | 用户注册 |
| POST | `/auth/login` | 用户登录 |
| GET | `/auth/me` | 获取当前用户（需认证） |
| POST | `/auth/refresh` | 刷新 Token |

### 用户接口 `/users`

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | `/users` | 获取所有用户 |
| GET | `/users/:id` | 获取单个用户 |
| POST | `/users` | 创建用户 |
| PUT | `/users/:id` | 更新用户 |
| DELETE | `/users/:id` | 删除用户 |

### Todo 接口 `/todos`

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | `/todos` | 获取任务列表（支持过滤分页） |
| GET | `/todos/:id` | 获取单个任务 |
| POST | `/todos` | 创建任务 |
| PUT | `/todos/:id` | 更新任务 |
| PATCH | `/todos/:id/toggle` | 切换完成状态 |
| DELETE | `/todos/:id` | 删除任务 |
| POST | `/todos/batch` | 批量操作 |
| GET | `/todos/stats` | 获取统计信息 |

### 文件接口 `/upload`

| 方法 | 路径 | 描述 |
|------|------|------|
| POST | `/upload/single` | 单文件上传 |
| POST | `/upload/multiple` | 多文件上传 |
| GET | `/upload/list` | 获取文件列表 |
| GET | `/upload/:id` | 获取文件信息 |
| GET | `/upload/download/:id` | 下载文件 |
| DELETE | `/upload/:id` | 删除文件 |

### WebSocket `/ws`

| 路径 | 描述 |
|------|------|
| `ws://localhost:3000/ws/chat?name=昵称` | 聊天室连接 |
| GET `/ws/chat/status` | 聊天室状态 |

### 演示接口 `/demo`

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | `/demo/features` | Bun 特性列表 |
| GET | `/demo/file` | 文件操作演示 |
| GET | `/demo/hash?text=xxx` | 哈希演示 |
| GET | `/demo/password?password=xxx` | 密码哈希演示 |
| GET | `/demo/benchmark` | 性能测试 |
| GET | `/demo/sleep?ms=100` | Sleep 演示 |
| GET | `/demo/env` | 环境信息 |

## 🧪 测试 API

### 使用 curl 测试

```bash
# 注册用户
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name": "测试用户", "email": "test@example.com", "password": "123456"}'

# 登录
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "zhangsan@example.com", "password": "123456"}'

# 获取用户列表
curl http://localhost:3000/users

# 创建 Todo
curl -X POST http://localhost:3000/todos \
  -H "Content-Type: application/json" \
  -d '{"title": "学习 Bun", "priority": "high", "tags": ["学习"]}'

# 获取 Todo（带过滤）
curl "http://localhost:3000/todos?completed=false&priority=high"

# 上传文件
curl -X POST http://localhost:3000/upload/single \
  -F "file=@./package.json"

# 测试 Bun 特性
curl http://localhost:3000/demo/features
curl http://localhost:3000/demo/hash?text=hello
curl http://localhost:3000/demo/benchmark
```

### 使用认证

```bash
# 1. 登录获取 token
TOKEN=$(curl -s -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "zhangsan@example.com", "password": "123456"}' \
  | jq -r '.data.token')

# 2. 使用 token 访问受保护接口
curl http://localhost:3000/auth/me \
  -H "Authorization: Bearer $TOKEN"
```

### WebSocket 测试

```javascript
// 在浏览器控制台运行
const ws = new WebSocket('ws://localhost:3000/ws/chat?name=测试用户');
ws.onmessage = (e) => console.log(JSON.parse(e.data));
ws.onopen = () => ws.send(JSON.stringify({ type: 'message', content: 'Hello!' }));
```

## ⚡ Bun vs Node.js 命令对比

| 功能 | Bun | Node.js |
|------|-----|---------|
| 运行文件 | `bun run file.ts` | `node file.js` / `ts-node file.ts` |
| 安装依赖 | `bun install` | `npm install` |
| 添加依赖 | `bun add express` | `npm install express` |
| 运行脚本 | `bun run dev` | `npm run dev` |
| 运行测试 | `bun test` | `npm test` (需要 Jest) |
| 执行包 | `bunx create-next-app` | `npx create-next-app` |

## 📖 Bun 常用 API

```typescript
// 文件操作
const file = Bun.file("path/to/file");
const text = await file.text();
const json = await file.json();
await Bun.write("file.txt", "content");

// 哈希
const hash = Bun.hash("string");
const sha256 = new Bun.CryptoHasher("sha256").update("text").digest("hex");

// 密码哈希（argon2）
const hashed = await Bun.password.hash("password");
const valid = await Bun.password.verify("password", hashed);

// 休眠
await Bun.sleep(1000); // 1 秒

// 高精度计时
const start = Bun.nanoseconds();
// ... 操作
const elapsed = Bun.nanoseconds() - start;

// 环境变量
const value = Bun.env.MY_VAR;

// SQLite
import { Database } from "bun:sqlite";
const db = new Database("mydb.sqlite");

// 测试
import { test, expect, describe } from "bun:test";
test("example", () => {
  expect(1 + 1).toBe(2);
});
```

## 🔧 开发命令

```bash
# 开发模式（热重载）
bun run dev

# 运行测试
bun test

# 运行单个测试文件
bun test src/test/api.test.ts

# 构建项目
bun run build

# 清理临时文件
bun run clean
```

## 📝 环境变量

创建 `.env` 文件配置环境变量：

```env
PORT=3000
HOST=localhost
NODE_ENV=development
JWT_SECRET=your-super-secret-key
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=10485760
```

## 🔗 相关资源

- [Bun 官方文档](https://bun.sh/docs)
- [Elysia 官方文档](https://elysiajs.com/)
- [Bun GitHub](https://github.com/oven-sh/bun)
- [Elysia GitHub](https://github.com/elysiajs/elysia)

---

**Happy coding with Bun! 🎉**
