/**
 * JWT 认证中间件
 * 展示 Elysia 的认证机制
 */
import { Elysia } from "elysia";
import { config } from "../config/env";

// 简单的 JWT 实现（演示用，生产环境建议使用 @elysiajs/jwt）
export interface JWTPayload {
  userId: number;
  email: string;
  exp: number;
}

// Base64 URL 编码
function base64UrlEncode(str: string): string {
  return btoa(str).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
}

// Base64 URL 解码
function base64UrlDecode(str: string): string {
  str = str.replace(/-/g, "+").replace(/_/g, "/");
  while (str.length % 4) str += "=";
  return atob(str);
}

// 生成签名
function createSignature(header: string, payload: string, secret: string): string {
  const data = `${header}.${payload}`;
  const hash = new Bun.CryptoHasher("sha256")
    .update(data + secret)
    .digest("hex");
  return base64UrlEncode(hash);
}

// 生成 JWT Token
export function generateToken(userId: number, email: string): string {
  const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  
  const payload = base64UrlEncode(
    JSON.stringify({
      userId,
      email,
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 天过期
    })
  );

  const signature = createSignature(header, payload, config.jwtSecret);
  
  return `${header}.${payload}.${signature}`;
}

// 验证 JWT Token
export function verifyToken(token: string): JWTPayload | null {
  try {
    const [header, payload, signature] = token.split(".");
    
    // 验证签名
    const expectedSignature = createSignature(header, payload, config.jwtSecret);
    if (signature !== expectedSignature) {
      return null;
    }

    // 解析 payload
    const decoded = JSON.parse(base64UrlDecode(payload)) as JWTPayload;
    
    // 检查过期
    if (decoded.exp < Date.now()) {
      return null;
    }

    return decoded;
  } catch {
    return null;
  }
}

// 从请求中提取用户信息
export function getUserFromRequest(request: Request): JWTPayload | null {
  const authHeader = request.headers.get("Authorization");
  
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }

  const token = authHeader.slice(7);
  return verifyToken(token);
}

// 认证中间件（用于保护路由）
export const authMiddleware = new Elysia({ name: "auth" })
  .derive(({ request }) => {
    const user = getUserFromRequest(request);
    return { user };
  });
