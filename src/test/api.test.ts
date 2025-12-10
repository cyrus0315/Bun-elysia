/**
 * Bun 内置测试框架示例
 * 运行: bun test
 * 
 * Bun 的测试框架类似 Jest，但速度更快！
 */
import { describe, expect, test, beforeAll } from "bun:test";
import { initDatabase, getAllUsers, createUser, getUserById, deleteUser } from "../db/database";
import { generateToken, verifyToken } from "../middleware/auth";

// 在所有测试之前初始化数据库
beforeAll(() => {
  initDatabase();
});

describe("数据库操作测试", () => {
  test("应该能获取所有用户", () => {
    const users = getAllUsers();
    expect(users).toBeArray();
    expect(users.length).toBeGreaterThan(0);
  });

  test("应该能根据 ID 获取用户", () => {
    const user = getUserById(1);
    expect(user).not.toBeNull();
    expect(user?.id).toBe(1);
  });

  test("获取不存在的用户应返回 null", () => {
    const user = getUserById(9999);
    expect(user).toBeNull();
  });

  test("应该能创建新用户", () => {
    const email = `test-${Date.now()}@example.com`;
    const newUser = createUser("测试用户", email);
    expect(newUser).toHaveProperty("id");
    expect(newUser.name).toBe("测试用户");
    expect(newUser.email).toBe(email);
  });

  test("应该能删除用户", () => {
    // 先创建一个用户
    const email = `delete-${Date.now()}@example.com`;
    const user = createUser("待删除", email);
    expect(user.id).toBeDefined();

    // 删除用户
    const deleted = deleteUser(user.id);
    expect(deleted).toBe(true);

    // 确认已删除
    const found = getUserById(user.id);
    expect(found).toBeNull();
  });
});

describe("JWT 认证测试", () => {
  test("应该能生成有效的 Token", () => {
    const token = generateToken(1, "test@example.com");
    expect(token).toBeDefined();
    expect(typeof token).toBe("string");
    expect(token.split(".").length).toBe(3); // JWT 格式: header.payload.signature
  });

  test("应该能验证有效的 Token", () => {
    const token = generateToken(123, "user@test.com");
    const payload = verifyToken(token);
    
    expect(payload).not.toBeNull();
    expect(payload?.userId).toBe(123);
    expect(payload?.email).toBe("user@test.com");
  });

  test("无效 Token 应返回 null", () => {
    const payload = verifyToken("invalid.token.here");
    expect(payload).toBeNull();
  });

  test("被篡改的 Token 应返回 null", () => {
    const token = generateToken(1, "test@example.com");
    const [header, payload, signature] = token.split(".");
    const tamperedToken = `${header}.${payload}.tampered`;
    
    const result = verifyToken(tamperedToken);
    expect(result).toBeNull();
  });
});

describe("Bun 内置功能测试", () => {
  test("Bun.version 应该存在", () => {
    expect(Bun.version).toBeDefined();
    expect(typeof Bun.version).toBe("string");
  });

  test("Bun.hash 应该能生成哈希", () => {
    const hash1 = Bun.hash("hello");
    const hash2 = Bun.hash("hello");
    const hash3 = Bun.hash("world");

    // 相同输入应该产生相同哈希
    expect(hash1).toBe(hash2);
    // 不同输入应该产生不同哈希
    expect(hash1).not.toBe(hash3);
  });

  test("Bun.file 应该能读取文件", async () => {
    // 创建测试文件
    const testContent = "Bun 测试内容";
    await Bun.write("test-file.txt", testContent);

    // 读取文件
    const file = Bun.file("test-file.txt");
    const content = await file.text();

    expect(content).toBe(testContent);
    expect(file.size).toBe(Buffer.byteLength(testContent));

    // 清理测试文件
    const { unlink } = await import("fs/promises");
    await unlink("test-file.txt");
  });

  test("Bun.sleep 应该能暂停执行", async () => {
    const start = Date.now();
    await Bun.sleep(50);
    const elapsed = Date.now() - start;

    expect(elapsed).toBeGreaterThanOrEqual(45); // 允许小误差
  });

  test("CryptoHasher 应该支持多种算法", () => {
    const text = "test";
    
    const md5 = new Bun.CryptoHasher("md5").update(text).digest("hex");
    const sha1 = new Bun.CryptoHasher("sha1").update(text).digest("hex");
    const sha256 = new Bun.CryptoHasher("sha256").update(text).digest("hex");
    
    expect(md5.length).toBe(32);  // MD5 是 128 位 = 32 hex
    expect(sha1.length).toBe(40); // SHA1 是 160 位 = 40 hex
    expect(sha256.length).toBe(64); // SHA256 是 256 位 = 64 hex
  });

  test("Bun.password 应该能安全地哈希密码", async () => {
    const password = "securePassword123";
    
    // 哈希密码
    const hash = await Bun.password.hash(password);
    expect(hash).toBeDefined();
    expect(hash).not.toBe(password);
    
    // 验证正确密码
    const isValid = await Bun.password.verify(password, hash);
    expect(isValid).toBe(true);
    
    // 验证错误密码
    const isInvalid = await Bun.password.verify("wrongPassword", hash);
    expect(isInvalid).toBe(false);
  });

  test("Bun.nanoseconds 应该提供高精度计时", () => {
    const start = Bun.nanoseconds();
    
    // 做一些操作
    for (let i = 0; i < 1000; i++) {
      Math.random();
    }
    
    const end = Bun.nanoseconds();
    const elapsed = end - start;
    
    expect(elapsed).toBeGreaterThan(0);
    expect(typeof elapsed).toBe("number");
  });
});

describe("异步操作测试", () => {
  test("Promise 应该正常工作", async () => {
    const result = await Promise.resolve("success");
    expect(result).toBe("success");
  });

  test("async/await 应该正常工作", async () => {
    const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
    
    const start = Date.now();
    await delay(30);
    const elapsed = Date.now() - start;

    expect(elapsed).toBeGreaterThanOrEqual(25);
  });

  test("Promise.all 应该并行执行", async () => {
    const start = Date.now();
    
    await Promise.all([
      Bun.sleep(30),
      Bun.sleep(30),
      Bun.sleep(30),
    ]);
    
    const elapsed = Date.now() - start;
    
    // 并行执行应该在 ~30ms 完成，而非 90ms
    expect(elapsed).toBeLessThan(80);
  });
});

describe("JSON 处理测试", () => {
  test("应该正确序列化和反序列化 JSON", () => {
    const obj = {
      name: "测试",
      value: 123,
      nested: { a: 1, b: [2, 3] },
    };
    
    const json = JSON.stringify(obj);
    const parsed = JSON.parse(json);
    
    expect(parsed).toEqual(obj);
  });

  test("应该处理特殊字符", () => {
    const obj = {
      chinese: "中文测试",
      emoji: "🚀🎉",
      special: "a\nb\tc",
    };
    
    const json = JSON.stringify(obj);
    const parsed = JSON.parse(json);
    
    expect(parsed.chinese).toBe("中文测试");
    expect(parsed.emoji).toBe("🚀🎉");
  });
});
