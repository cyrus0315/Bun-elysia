/**
 * WebSocket 路由
 * 展示 Bun 原生 WebSocket 支持
 * 
 * 使用方法：
 * 1. 打开浏览器控制台
 * 2. const ws = new WebSocket('ws://localhost:3000/ws/chat?name=你的名字')
 * 3. ws.onmessage = (e) => console.log(JSON.parse(e.data))
 * 4. ws.send(JSON.stringify({ type: 'message', content: 'Hello!' }))
 */
import { Elysia, t } from "elysia";

// 存储所有连接的客户端
interface Client {
  name: string;
  ws: any;
  joinedAt: Date;
}

const clients = new Map<string, Client>();

// 广播消息给所有客户端
function broadcast(message: object, excludeId?: string) {
  const data = JSON.stringify(message);
  for (const [id, client] of clients) {
    if (id !== excludeId) {
      client.ws.send(data);
    }
  }
}

// 获取在线用户列表
function getOnlineUsers(): string[] {
  return Array.from(clients.values()).map((c) => c.name);
}

export const websocketRoutes = new Elysia({ prefix: "/ws" })
  // WebSocket 聊天室
  .ws("/chat", {
    // 连接时的查询参数验证
    query: t.Object({
      name: t.Optional(t.String()),
    }),

    // 消息体验证
    body: t.Object({
      type: t.Union([
        t.Literal("message"),
        t.Literal("typing"),
        t.Literal("ping"),
      ]),
      content: t.Optional(t.String()),
    }),

    // 客户端连接时
    open(ws) {
      const id = crypto.randomUUID();
      const name = ws.data.query.name || `用户${Math.floor(Math.random() * 1000)}`;

      // 存储客户端
      clients.set(id, {
        name,
        ws,
        joinedAt: new Date(),
      });

      // 存储 ID 到 ws 上下文
      (ws as any).clientId = id;
      (ws as any).clientName = name;

      console.log(`🔌 ${name} 加入聊天室 (在线: ${clients.size})`);

      // 发送欢迎消息
      ws.send(
        JSON.stringify({
          type: "system",
          content: `欢迎 ${name} 加入聊天室！`,
          onlineUsers: getOnlineUsers(),
          timestamp: new Date().toISOString(),
        })
      );

      // 广播加入消息
      broadcast(
        {
          type: "user_join",
          user: name,
          onlineCount: clients.size,
          timestamp: new Date().toISOString(),
        },
        id
      );
    },

    // 收到消息时
    message(ws, data) {
      const clientId = (ws as any).clientId;
      const clientName = (ws as any).clientName;

      switch (data.type) {
        case "message":
          // 广播消息
          broadcast({
            type: "message",
            from: clientName,
            content: data.content,
            timestamp: new Date().toISOString(),
          });
          break;

        case "typing":
          // 广播正在输入状态
          broadcast(
            {
              type: "typing",
              user: clientName,
              timestamp: new Date().toISOString(),
            },
            clientId
          );
          break;

        case "ping":
          // 响应 ping
          ws.send(
            JSON.stringify({
              type: "pong",
              timestamp: new Date().toISOString(),
            })
          );
          break;
      }
    },

    // 客户端断开时
    close(ws) {
      const clientId = (ws as any).clientId;
      const clientName = (ws as any).clientName;

      clients.delete(clientId);

      console.log(`👋 ${clientName} 离开聊天室 (在线: ${clients.size})`);

      // 广播离开消息
      broadcast({
        type: "user_leave",
        user: clientName,
        onlineCount: clients.size,
        timestamp: new Date().toISOString(),
      });
    },
  })

  // 获取聊天室状态（HTTP 接口）
  .get("/chat/status", () => ({
    onlineCount: clients.size,
    users: getOnlineUsers(),
    serverTime: new Date().toISOString(),
  }));

