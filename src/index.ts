/**
 * Bun + Elysia Demo 项目
 * 
 * 这个项目展示了 Bun 的核心特性：
 * - 原生 TypeScript 支持
 * - 内置 SQLite 数据库
 * - Elysia 高性能 Web 框架
 * - Swagger API 文档
 * - JWT 认证
 * - WebSocket 实时通信
 * - 文件上传
 * - 中间件系统
 */
import { Elysia } from "elysia";
import { swagger } from "@elysiajs/swagger";

// 配置
import { config } from "./config/env";

// 中间件
import { loggerMiddleware } from "./middleware/logger";

// 路由
import { userRoutes } from "./routes/users";
import { authRoutes } from "./routes/auth";
import { todoRoutes } from "./routes/todos";
import { uploadRoutes } from "./routes/upload";
import { websocketRoutes } from "./routes/websocket";

// 数据库
import { initDatabase } from "./db/database";

// 初始化数据库
initDatabase();

// 读取静态文件
async function serveStaticFile(path: string, contentType: string) {
  const file = Bun.file(path);
  if (await file.exists()) {
    return new Response(file, {
      headers: { "Content-Type": contentType },
    });
  }
  return null;
}

// 创建 Elysia 应用
const app = new Elysia()
  // 日志中间件
  .use(loggerMiddleware)
  
  // Swagger API 文档
  .use(
    swagger({
      path: "/swagger",
      documentation: {
        info: {
          title: "Bun Demo API",
          version: "2.0.0",
          description: "使用 Bun + Elysia 构建的功能丰富的示例 API",
        },
        tags: [
          { name: "系统", description: "系统相关接口" },
          { name: "认证", description: "用户认证相关" },
          { name: "用户", description: "用户管理" },
          { name: "任务", description: "Todo 任务管理" },
          { name: "文件", description: "文件上传下载" },
          { name: "演示", description: "Bun 特性演示" },
        ],
      },
    })
  )

  // 静态文件服务
  .get("/", async () => {
    const file = Bun.file("public/index.html");
    if (await file.exists()) {
      return new Response(file, {
        headers: { "Content-Type": "text/html; charset=utf-8" },
      });
    }
    return { message: "Welcome to Bun Demo API!", docs: "/swagger" };
  })

  .get("/index.html", async () => {
    const file = Bun.file("public/index.html");
    if (await file.exists()) {
      return new Response(file, {
        headers: { "Content-Type": "text/html; charset=utf-8" },
      });
    }
    return new Response("Not found", { status: 404 });
  })

  // API 首页
  .get("/api", () => ({
    message: "🚀 欢迎使用 Bun Demo API!",
    version: "2.0.0",
    features: [
      "✅ JWT 认证",
      "✅ 用户管理 CRUD",
      "✅ Todo 任务管理",
      "✅ 文件上传下载",
      "✅ WebSocket 聊天",
      "✅ Swagger 文档",
    ],
    endpoints: {
      docs: "/swagger",
      health: "/health",
      auth: "/auth",
      users: "/users",
      todos: "/todos",
      upload: "/upload",
      websocket: "ws://localhost:3000/ws/chat",
      demo: "/demo",
    },
    runtime: {
      name: "Bun",
      version: Bun.version,
    },
  }))

  // 健康检查
  .get("/health", () => ({
    status: "healthy",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: config.nodeEnv,
    memory: {
      used: `${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)} MB`,
      total: `${Math.round(process.memoryUsage().heapTotal / 1024 / 1024)} MB`,
    },
    bun: {
      version: Bun.version,
      revision: Bun.revision,
    },
  }))

  // 演示 Bun 特性
  .group("/demo", (app) =>
    app
      // Bun 特性列表
      .get("/features", () => ({
        features: [
          "⚡ 极快的启动速度 (比 Node.js 快 4 倍)",
          "📦 内置包管理器 (比 npm 快 5-10 倍)",
          "🔧 原生 TypeScript/JSX 支持",
          "🗄️ 内置 SQLite 数据库 (bun:sqlite)",
          "🧪 内置测试框架 (bun:test)",
          "📊 内置打包器 (bun build)",
          "🌐 原生 WebSocket 支持",
          "📁 原生文件系统 API (Bun.file)",
          "🔐 内置密码哈希 (Bun.password)",
          "⏰ 内置 sleep 函数 (Bun.sleep)",
        ],
      }))

      // 文件操作演示
      .get("/file", async () => {
        const filename = "demo.txt";
        const content = `Hello from Bun!\n写入时间: ${new Date().toISOString()}\nBun 版本: ${Bun.version}`;

        // 写入文件
        await Bun.write(filename, content);

        // 读取文件
        const file = Bun.file(filename);

        return {
          message: "文件操作演示 (Bun.file / Bun.write)",
          filename,
          size: file.size,
          type: file.type,
          content: await file.text(),
        };
      })

      // 哈希演示
      .get("/hash", ({ query }: { query: Record<string, string> }) => {
        const text = query.text || "hello bun";
        return {
          original: text,
          hashes: {
            bunHash: Bun.hash(text).toString(16),
            md5: new Bun.CryptoHasher("md5").update(text).digest("hex"),
            sha256: new Bun.CryptoHasher("sha256").update(text).digest("hex"),
            sha512: new Bun.CryptoHasher("sha512").update(text).digest("hex"),
          },
        };
      })

      // 密码哈希演示
      .get("/password", async ({ query }: { query: Record<string, string> }) => {
        const password = query.password || "mypassword123";
        
        // Bun 内置的密码哈希（使用 argon2）
        const hash = await Bun.password.hash(password);
        const isValid = await Bun.password.verify(password, hash);

        return {
          password,
          hash,
          verified: isValid,
          algorithm: "argon2id (Bun.password)",
        };
      })

      // 性能测试
      .get("/benchmark", async () => {
        const iterations = 100000;

        // 测试 Bun.hash 性能
        const hashStart = Bun.nanoseconds();
        for (let i = 0; i < iterations; i++) {
          Bun.hash(`test-${i}`);
        }
        const hashTime = (Bun.nanoseconds() - hashStart) / 1_000_000;

        // 测试 JSON 序列化性能
        const jsonStart = Bun.nanoseconds();
        const testObj = { name: "test", value: 123, nested: { a: 1, b: 2 } };
        for (let i = 0; i < iterations; i++) {
          JSON.stringify(testObj);
        }
        const jsonTime = (Bun.nanoseconds() - jsonStart) / 1_000_000;

        return {
          iterations,
          results: {
            hash: `${hashTime.toFixed(2)}ms (${Math.round(iterations / hashTime * 1000)} ops/sec)`,
            json: `${jsonTime.toFixed(2)}ms (${Math.round(iterations / jsonTime * 1000)} ops/sec)`,
          },
          runtime: `Bun ${Bun.version}`,
        };
      })

      // Sleep 演示
      .get("/sleep", async ({ query }: { query: Record<string, string> }) => {
        const ms = Number(query.ms) || 100;
        const start = Date.now();
        
        await Bun.sleep(ms);
        
        const actual = Date.now() - start;

        return {
          requested: `${ms}ms`,
          actual: `${actual}ms`,
          method: "Bun.sleep()",
        };
      })

      // 环境信息
      .get("/env", () => ({
        bun: {
          version: Bun.version,
          revision: Bun.revision,
          main: Bun.main,
        },
        process: {
          pid: process.pid,
          platform: process.platform,
          arch: process.arch,
          nodeVersion: process.version,
          cwd: process.cwd(),
        },
        memory: process.memoryUsage(),
        cpus: require("os").cpus().length,
      }))
  )

  // 挂载路由
  .use(authRoutes)
  .use(userRoutes)
  .use(todoRoutes)
  .use(uploadRoutes)
  .use(websocketRoutes)

  // 全局错误处理
  .onError(({ code, error, set }) => {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error(`❌ Error [${code}]:`, errorMessage);

    if (code === "VALIDATION") {
      set.status = 400;
      return { 
        success: false, 
        message: "请求参数验证失败", 
        error: errorMessage 
      };
    }

    if (code === "NOT_FOUND") {
      set.status = 404;
      return { success: false, message: "接口不存在" };
    }

    set.status = 500;
    return { success: false, message: "服务器内部错误" };
  })

  // 启动服务器
  .listen(config.port);

// 启动信息
console.log(`
╔══════════════════════════════════════════════════════════════════╗
║                                                                  ║
║   🚀 Bun Demo Server v2.0 已启动!                                ║
║                                                                  ║
║   📍 服务地址: http://${config.host}:${config.port}                          ║
║   📚 API 文档: http://${config.host}:${config.port}/swagger                   ║
║   💬 聊天室:   http://${config.host}:${config.port}/index.html                ║
║   💻 Bun 版本: ${Bun.version}                                          ║
║   🌍 环境:     ${config.nodeEnv}                                     ║
║                                                                  ║
║   功能模块:                                                       ║
║   ├── 🔐 认证: /auth (登录/注册/JWT)                              ║
║   ├── 👤 用户: /users (CRUD)                                     ║
║   ├── 📝 任务: /todos (Todo 管理)                                 ║
║   ├── 📤 上传: /upload (文件上传)                                 ║
║   ├── 💬 聊天: /ws/chat (WebSocket)                              ║
║   └── 🧪 演示: /demo/* (Bun 特性)                                 ║
║                                                                  ║
╚══════════════════════════════════════════════════════════════════╝
`);

export type App = typeof app;
