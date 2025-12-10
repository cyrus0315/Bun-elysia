/**
 * 认证路由
 * 登录、注册、获取当前用户信息
 */
import { Elysia, t } from "elysia";
import { generateToken, getUserFromRequest, type JWTPayload } from "../middleware/auth";
import { createUser, getAllUsers } from "../db/database";

// 简单的密码哈希（演示用）
function hashPassword(password: string): string {
  return new Bun.CryptoHasher("sha256")
    .update(password + "salt_demo")
    .digest("hex");
}

// 内存存储用户密码（演示用，实际应存数据库）
const userPasswords: Map<string, string> = new Map();

export const authRoutes = new Elysia({ prefix: "/auth" })
  // 注册
  .post(
    "/register",
    async ({ body, set }) => {
      const { name, email, password } = body;

      // 检查邮箱是否已存在
      const existingUsers = getAllUsers();
      if (existingUsers.some((u) => u.email === email)) {
        set.status = 400;
        return { success: false, message: "邮箱已被注册" };
      }

      try {
        // 创建用户
        const user = createUser(name, email);
        
        // 存储密码哈希
        userPasswords.set(email, hashPassword(password));

        // 生成 token
        const token = generateToken(user.id, user.email);

        set.status = 201;
        return {
          success: true,
          message: "注册成功",
          data: {
            user: { id: user.id, name: user.name, email: user.email },
            token,
          },
        };
      } catch (error) {
        set.status = 500;
        return { success: false, message: "注册失败" };
      }
    },
    {
      body: t.Object({
        name: t.String({ minLength: 2, maxLength: 50 }),
        email: t.String({ format: "email" }),
        password: t.String({ minLength: 6 }),
      }),
    }
  )

  // 登录
  .post(
    "/login",
    async ({ body, set }) => {
      const { email, password } = body;

      // 查找用户
      const users = getAllUsers();
      const user = users.find((u) => u.email === email);

      if (!user) {
        set.status = 401;
        return { success: false, message: "邮箱或密码错误" };
      }

      // 验证密码（演示：如果密码未在 Map 中，则任何密码都可以登录）
      const storedHash = userPasswords.get(email);
      if (storedHash && storedHash !== hashPassword(password)) {
        set.status = 401;
        return { success: false, message: "邮箱或密码错误" };
      }

      // 生成 token
      const token = generateToken(user.id, user.email);

      return {
        success: true,
        message: "登录成功",
        data: {
          user: { id: user.id, name: user.name, email: user.email },
          token,
        },
      };
    },
    {
      body: t.Object({
        email: t.String({ format: "email" }),
        password: t.String({ minLength: 1 }),
      }),
    }
  )

  // 获取当前用户信息（需要认证）
  .get("/me", ({ request, set }) => {
    const user = getUserFromRequest(request);
    
    if (!user) {
      set.status = 401;
      return { success: false, message: "请先登录" };
    }

    const users = getAllUsers();
    const currentUser = users.find((u) => u.id === user.userId);

    if (!currentUser) {
      set.status = 404;
      return { success: false, message: "用户不存在" };
    }

    return {
      success: true,
      data: {
        id: currentUser.id,
        name: currentUser.name,
        email: currentUser.email,
        created_at: currentUser.created_at,
      },
    };
  })

  // 刷新 Token
  .post("/refresh", ({ request, set }) => {
    const user = getUserFromRequest(request);
    
    if (!user) {
      set.status = 401;
      return { success: false, message: "Token 无效或已过期" };
    }

    const newToken = generateToken(user.userId, user.email);

    return {
      success: true,
      message: "Token 刷新成功",
      data: { token: newToken },
    };
  });
