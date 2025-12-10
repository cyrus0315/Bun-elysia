/**
 * 环境变量配置
 * Bun 原生支持 .env 文件，无需 dotenv 库
 */

export const config = {
  // 服务器配置
  port: Number(Bun.env.PORT) || 3000,
  host: Bun.env.HOST || "localhost",
  
  // JWT 配置
  jwtSecret: Bun.env.JWT_SECRET || "super-secret-key-change-in-production",
  jwtExpiry: Bun.env.JWT_EXPIRY || "7d",
  
  // 数据库配置
  dbPath: Bun.env.DB_PATH || ":memory:",
  
  // 上传配置
  uploadDir: Bun.env.UPLOAD_DIR || "./uploads",
  maxFileSize: Number(Bun.env.MAX_FILE_SIZE) || 10 * 1024 * 1024, // 10MB
  
  // 环境
  isDev: Bun.env.NODE_ENV !== "production",
  nodeEnv: Bun.env.NODE_ENV || "development",
};

// 打印配置（仅开发环境）
if (config.isDev) {
  console.log("📋 当前配置:", {
    port: config.port,
    host: config.host,
    nodeEnv: config.nodeEnv,
    dbPath: config.dbPath,
  });
}

