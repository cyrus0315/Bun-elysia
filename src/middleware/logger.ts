/**
 * 日志中间件
 * 记录请求信息和响应时间
 */
import { Elysia } from "elysia";

// 颜色代码
const colors = {
  reset: "\x1b[0m",
  bright: "\x1b[1m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  magenta: "\x1b[35m",
  cyan: "\x1b[36m",
  red: "\x1b[31m",
};

// 根据状态码获取颜色
function getStatusColor(status: number): string {
  if (status >= 500) return colors.red;
  if (status >= 400) return colors.yellow;
  if (status >= 300) return colors.cyan;
  if (status >= 200) return colors.green;
  return colors.reset;
}

// 根据方法获取颜色
function getMethodColor(method: string): string {
  const methodColors: Record<string, string> = {
    GET: colors.green,
    POST: colors.blue,
    PUT: colors.yellow,
    DELETE: colors.red,
    PATCH: colors.magenta,
  };
  return methodColors[method] || colors.reset;
}

export const loggerMiddleware = new Elysia({ name: "logger" })
  .derive(() => {
    return {
      startTime: Date.now(),
    };
  })
  .onAfterHandle(({ request, set, startTime }) => {
    const duration = Date.now() - startTime;
    const method = request.method;
    const url = new URL(request.url);
    const status = set.status || 200;

    const methodColor = getMethodColor(method);
    const statusColor = getStatusColor(Number(status));

    console.log(
      `${colors.bright}[${new Date().toLocaleTimeString()}]${colors.reset} ` +
        `${methodColor}${method.padEnd(7)}${colors.reset} ` +
        `${url.pathname} ` +
        `${statusColor}${status}${colors.reset} ` +
        `${colors.cyan}${duration}ms${colors.reset}`
    );
  })
  .onError(({ request, error, set }) => {
    const method = request.method;
    const url = new URL(request.url);
    const status = set.status || 500;
    const message = error instanceof Error ? error.message : String(error);

    console.log(
      `${colors.bright}[${new Date().toLocaleTimeString()}]${colors.reset} ` +
        `${colors.red}${method.padEnd(7)}${colors.reset} ` +
        `${url.pathname} ` +
        `${colors.red}${status} ERROR${colors.reset} ` +
        `${message}`
    );
  });
