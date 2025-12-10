/**
 * Todo 任务路由
 * 展示更复杂的 CRUD 操作和用户关联
 */
import { Elysia, t } from "elysia";
import { getUserFromRequest, type JWTPayload } from "../middleware/auth";

// Todo 类型
export interface Todo {
  id: string;
  userId: number | null;
  title: string;
  description: string;
  completed: boolean;
  priority: "low" | "medium" | "high";
  dueDate: string | null;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

// 内存存储（演示用）
const todos: Todo[] = [
  {
    id: "1",
    userId: 1,
    title: "学习 Bun",
    description: "了解 Bun 运行时的核心特性",
    completed: false,
    priority: "high",
    dueDate: null,
    tags: ["学习", "技术"],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "2",
    userId: 1,
    title: "尝试 Elysia 框架",
    description: "构建一个简单的 REST API",
    completed: true,
    priority: "medium",
    dueDate: null,
    tags: ["学习", "项目"],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "3",
    userId: null,
    title: "公共任务示例",
    description: "这是一个公共任务，所有人可见",
    completed: false,
    priority: "low",
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    tags: ["示例"],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const todoRoutes = new Elysia({ prefix: "/todos" })
  // 获取所有 Todo（支持过滤和分页）
  .get(
    "/",
    ({ query, request }) => {
      const user = getUserFromRequest(request);
      let result = [...todos];

      // 过滤：只看自己的或公共的
      if (query.mine === "true" && user) {
        result = result.filter((t) => t.userId === user.userId);
      }

      // 过滤：已完成/未完成
      if (query.completed !== undefined) {
        const isCompleted = query.completed === "true";
        result = result.filter((t) => t.completed === isCompleted);
      }

      // 过滤：优先级
      if (query.priority) {
        result = result.filter((t) => t.priority === query.priority);
      }

      // 过滤：标签
      if (query.tag) {
        result = result.filter((t) => t.tags.includes(query.tag!));
      }

      // 排序
      if (query.sort) {
        const [field, order] = query.sort.split(":");
        result.sort((a, b) => {
          const aVal = (a as any)[field];
          const bVal = (b as any)[field];
          const comparison = aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
          return order === "desc" ? -comparison : comparison;
        });
      }

      // 分页
      const page = Number(query.page) || 1;
      const limit = Number(query.limit) || 10;
      const start = (page - 1) * limit;
      const paged = result.slice(start, start + limit);

      return {
        success: true,
        data: paged,
        pagination: {
          page,
          limit,
          total: result.length,
          totalPages: Math.ceil(result.length / limit),
        },
      };
    },
    {
      query: t.Object({
        mine: t.Optional(t.String()),
        completed: t.Optional(t.String()),
        priority: t.Optional(t.Union([t.Literal("low"), t.Literal("medium"), t.Literal("high")])),
        tag: t.Optional(t.String()),
        sort: t.Optional(t.String()),
        page: t.Optional(t.String()),
        limit: t.Optional(t.String()),
      }),
    }
  )

  // 获取单个 Todo
  .get(
    "/:id",
    ({ params: { id }, set }) => {
      const todo = todos.find((t) => t.id === id);
      if (!todo) {
        set.status = 404;
        return { success: false, message: "任务不存在" };
      }
      return { success: true, data: todo };
    },
    {
      params: t.Object({
        id: t.String(),
      }),
    }
  )

  // 创建 Todo
  .post(
    "/",
    ({ body, request, set }) => {
      const user = getUserFromRequest(request);
      
      const newTodo: Todo = {
        id: crypto.randomUUID(),
        userId: user?.userId || null,
        title: body.title,
        description: body.description || "",
        completed: false,
        priority: body.priority || "medium",
        dueDate: body.dueDate || null,
        tags: body.tags || [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      todos.push(newTodo);
      set.status = 201;

      return {
        success: true,
        message: "任务创建成功",
        data: newTodo,
      };
    },
    {
      body: t.Object({
        title: t.String({ minLength: 1, maxLength: 200 }),
        description: t.Optional(t.String({ maxLength: 1000 })),
        priority: t.Optional(t.Union([t.Literal("low"), t.Literal("medium"), t.Literal("high")])),
        dueDate: t.Optional(t.String()),
        tags: t.Optional(t.Array(t.String())),
      }),
    }
  )

  // 更新 Todo
  .put(
    "/:id",
    ({ params: { id }, body, request, set }) => {
      const user = getUserFromRequest(request);
      const index = todos.findIndex((t) => t.id === id);
      
      if (index === -1) {
        set.status = 404;
        return { success: false, message: "任务不存在" };
      }

      const todo = todos[index];

      // 检查权限（只能修改自己的任务或公共任务）
      if (todo.userId !== null && todo.userId !== user?.userId) {
        set.status = 403;
        return { success: false, message: "没有权限修改此任务" };
      }

      // 更新字段
      todos[index] = {
        ...todo,
        ...body,
        updatedAt: new Date().toISOString(),
      };

      return {
        success: true,
        message: "任务更新成功",
        data: todos[index],
      };
    },
    {
      params: t.Object({
        id: t.String(),
      }),
      body: t.Object({
        title: t.Optional(t.String({ minLength: 1, maxLength: 200 })),
        description: t.Optional(t.String({ maxLength: 1000 })),
        completed: t.Optional(t.Boolean()),
        priority: t.Optional(t.Union([t.Literal("low"), t.Literal("medium"), t.Literal("high")])),
        dueDate: t.Optional(t.Union([t.String(), t.Null()])),
        tags: t.Optional(t.Array(t.String())),
      }),
    }
  )

  // 切换完成状态
  .patch(
    "/:id/toggle",
    ({ params: { id }, request, set }) => {
      const user = getUserFromRequest(request);
      const index = todos.findIndex((t) => t.id === id);
      
      if (index === -1) {
        set.status = 404;
        return { success: false, message: "任务不存在" };
      }

      const todo = todos[index];

      // 检查权限
      if (todo.userId !== null && todo.userId !== user?.userId) {
        set.status = 403;
        return { success: false, message: "没有权限修改此任务" };
      }

      todos[index] = {
        ...todo,
        completed: !todo.completed,
        updatedAt: new Date().toISOString(),
      };

      return {
        success: true,
        message: todos[index].completed ? "任务已完成" : "任务已重新打开",
        data: todos[index],
      };
    },
    {
      params: t.Object({
        id: t.String(),
      }),
    }
  )

  // 删除 Todo
  .delete(
    "/:id",
    ({ params: { id }, request, set }) => {
      const user = getUserFromRequest(request);
      const index = todos.findIndex((t) => t.id === id);
      
      if (index === -1) {
        set.status = 404;
        return { success: false, message: "任务不存在" };
      }

      const todo = todos[index];

      // 检查权限
      if (todo.userId !== null && todo.userId !== user?.userId) {
        set.status = 403;
        return { success: false, message: "没有权限删除此任务" };
      }

      todos.splice(index, 1);

      return { success: true, message: "任务删除成功" };
    },
    {
      params: t.Object({
        id: t.String(),
      }),
    }
  )

  // 批量操作
  .post(
    "/batch",
    ({ body, request }) => {
      const user = getUserFromRequest(request);
      const { action, ids } = body;
      let affected = 0;

      for (const id of ids) {
        const index = todos.findIndex((t) => t.id === id);
        if (index === -1) continue;

        const todo = todos[index];
        
        // 检查权限
        if (todo.userId !== null && todo.userId !== user?.userId) continue;

        switch (action) {
          case "complete":
            todos[index].completed = true;
            todos[index].updatedAt = new Date().toISOString();
            affected++;
            break;
          case "uncomplete":
            todos[index].completed = false;
            todos[index].updatedAt = new Date().toISOString();
            affected++;
            break;
          case "delete":
            todos.splice(index, 1);
            affected++;
            break;
        }
      }

      return {
        success: true,
        message: `批量操作完成，影响 ${affected} 个任务`,
        affected,
      };
    },
    {
      body: t.Object({
        action: t.Union([t.Literal("complete"), t.Literal("uncomplete"), t.Literal("delete")]),
        ids: t.Array(t.String()),
      }),
    }
  )

  // 获取统计信息
  .get("/stats", ({ request }) => {
    const user = getUserFromRequest(request);
    
    const userTodos = user
      ? todos.filter((t) => t.userId === user.userId || t.userId === null)
      : todos.filter((t) => t.userId === null);

    const completed = userTodos.filter((t) => t.completed).length;
    const pending = userTodos.filter((t) => !t.completed).length;

    const byPriority = {
      high: userTodos.filter((t) => t.priority === "high" && !t.completed).length,
      medium: userTodos.filter((t) => t.priority === "medium" && !t.completed).length,
      low: userTodos.filter((t) => t.priority === "low" && !t.completed).length,
    };

    const overdue = userTodos.filter((t) => {
      if (!t.dueDate || t.completed) return false;
      return new Date(t.dueDate) < new Date();
    }).length;

    return {
      success: true,
      data: {
        total: userTodos.length,
        completed,
        pending,
        overdue,
        byPriority,
        completionRate: userTodos.length > 0 
          ? Math.round((completed / userTodos.length) * 100) 
          : 0,
      },
    };
  });
