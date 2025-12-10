/**
 * Bun 内置 SQLite 数据库示例
 * Bun 原生支持 SQLite，无需安装额外依赖！
 */
import { Database } from "bun:sqlite";

// 创建内存数据库（也可以使用文件：new Database("mydb.sqlite")）
const db = new Database(":memory:");

// 定义用户类型
export interface User {
  id: number;
  name: string;
  email: string;
  created_at: string;
}

// 初始化数据库表
export function initDatabase() {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 插入一些示例数据
  const insertUser = db.prepare(
    "INSERT OR IGNORE INTO users (name, email) VALUES (?, ?)"
  );

  const sampleUsers = [
    ["张三", "zhangsan@example.com"],
    ["李四", "lisi@example.com"],
    ["王五", "wangwu@example.com"],
  ];

  for (const [name, email] of sampleUsers) {
    insertUser.run(name, email);
  }

  console.log("✅ 数据库初始化完成");
}

// 获取所有用户
export function getAllUsers(): User[] {
  return db.query("SELECT * FROM users").all() as User[];
}

// 根据 ID 获取用户
export function getUserById(id: number): User | null {
  return db.query("SELECT * FROM users WHERE id = ?").get(id) as User | null;
}

// 创建用户
export function createUser(name: string, email: string): User {
  const stmt = db.prepare(
    "INSERT INTO users (name, email) VALUES (?, ?) RETURNING *"
  );
  return stmt.get(name, email) as User;
}

// 更新用户
export function updateUser(
  id: number,
  name: string,
  email: string
): User | null {
  const stmt = db.prepare(
    "UPDATE users SET name = ?, email = ? WHERE id = ? RETURNING *"
  );
  return stmt.get(name, email, id) as User | null;
}

// 删除用户
export function deleteUser(id: number): boolean {
  const result = db.run("DELETE FROM users WHERE id = ?", [id]);
  return result.changes > 0;
}

export default db;

