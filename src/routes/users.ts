/**
 * 用户路由模块
 * 展示 Elysia 的路由分组和类型安全特性
 */
import { Elysia, t } from "elysia";
import {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
} from "../db/database";

// 用户路由插件
export const userRoutes = new Elysia({ prefix: "/users" })
  // 获取所有用户
  .get("/", () => {
    const users = getAllUsers();
    return {
      success: true,
      data: users,
      total: users.length,
    };
  })

  // 根据 ID 获取用户
  .get(
    "/:id",
    ({ params: { id }, set }) => {
      const user = getUserById(Number(id));
      if (!user) {
        set.status = 404;
        return { success: false, message: "用户不存在" };
      }
      return { success: true, data: user };
    },
    {
      params: t.Object({
        id: t.String(),
      }),
    }
  )

  // 创建用户
  .post(
    "/",
    ({ body, set }) => {
      try {
        const user = createUser(body.name, body.email);
        set.status = 201;
        return { success: true, data: user, message: "用户创建成功" };
      } catch (error) {
        set.status = 400;
        return { success: false, message: "邮箱已存在或数据无效" };
      }
    },
    {
      // 请求体验证 - Elysia 的类型安全特性
      body: t.Object({
        name: t.String({ minLength: 1, maxLength: 50 }),
        email: t.String({ format: "email" }),
      }),
    }
  )

  // 更新用户
  .put(
    "/:id",
    ({ params: { id }, body, set }) => {
      try {
        const user = updateUser(Number(id), body.name, body.email);
        if (!user) {
          set.status = 404;
          return { success: false, message: "用户不存在" };
        }
        return { success: true, data: user, message: "用户更新成功" };
      } catch (error) {
        set.status = 400;
        return { success: false, message: "更新失败" };
      }
    },
    {
      params: t.Object({
        id: t.String(),
      }),
      body: t.Object({
        name: t.String({ minLength: 1, maxLength: 50 }),
        email: t.String({ format: "email" }),
      }),
    }
  )

  // 删除用户
  .delete(
    "/:id",
    ({ params: { id }, set }) => {
      const deleted = deleteUser(Number(id));
      if (!deleted) {
        set.status = 404;
        return { success: false, message: "用户不存在" };
      }
      return { success: true, message: "用户删除成功" };
    },
    {
      params: t.Object({
        id: t.String(),
      }),
    }
  );

