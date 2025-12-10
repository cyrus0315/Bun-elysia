/**
 * 文件上传路由
 * 展示 Bun 的文件处理能力
 */
import { Elysia, t } from "elysia";
import { config } from "../config/env";
import { mkdir } from "fs/promises";
import { existsSync } from "fs";

// 确保上传目录存在
async function ensureUploadDir() {
  if (!existsSync(config.uploadDir)) {
    await mkdir(config.uploadDir, { recursive: true });
  }
}

// 生成唯一文件名
function generateFilename(originalName: string): string {
  const ext = originalName.split(".").pop() || "";
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  return `${timestamp}-${random}.${ext}`;
}

// 获取文件类型
function getFileType(mimeType: string): string {
  if (mimeType.startsWith("image/")) return "image";
  if (mimeType.startsWith("video/")) return "video";
  if (mimeType.startsWith("audio/")) return "audio";
  if (mimeType.includes("pdf")) return "pdf";
  if (mimeType.includes("json")) return "json";
  if (mimeType.includes("text")) return "text";
  return "other";
}

// 存储上传的文件信息
export interface UploadedFile {
  id: string;
  originalName: string;
  savedName: string;
  size: number;
  mimeType: string;
  type: string;
  path: string;
  uploadedAt: string;
}

const uploadedFiles: UploadedFile[] = [];

export const uploadRoutes = new Elysia({ prefix: "/upload" })
  // 单文件上传
  .post(
    "/single",
    async ({ body, set }) => {
      await ensureUploadDir();

      const file = body.file;
      
      // 检查文件大小
      if (file.size > config.maxFileSize) {
        set.status = 400;
        return {
          success: false,
          message: `文件大小超过限制 (最大 ${config.maxFileSize / 1024 / 1024}MB)`,
        };
      }

      // 生成文件名并保存
      const savedName = generateFilename(file.name);
      const filePath = `${config.uploadDir}/${savedName}`;

      // 使用 Bun 原生 API 保存文件
      await Bun.write(filePath, file);

      // 记录文件信息
      const fileInfo: UploadedFile = {
        id: crypto.randomUUID(),
        originalName: file.name,
        savedName,
        size: file.size,
        mimeType: file.type,
        type: getFileType(file.type),
        path: filePath,
        uploadedAt: new Date().toISOString(),
      };

      uploadedFiles.push(fileInfo);

      return {
        success: true,
        message: "文件上传成功",
        data: fileInfo,
      };
    },
    {
      body: t.Object({
        file: t.File(),
      }),
    }
  )

  // 多文件上传
  .post(
    "/multiple",
    async ({ body, set }) => {
      await ensureUploadDir();

      const files = body.files;
      const results: UploadedFile[] = [];
      const errors: string[] = [];

      for (const file of files) {
        // 检查文件大小
        if (file.size > config.maxFileSize) {
          errors.push(`${file.name}: 文件大小超过限制`);
          continue;
        }

        // 生成文件名并保存
        const savedName = generateFilename(file.name);
        const filePath = `${config.uploadDir}/${savedName}`;

        await Bun.write(filePath, file);

        const fileInfo: UploadedFile = {
          id: crypto.randomUUID(),
          originalName: file.name,
          savedName,
          size: file.size,
          mimeType: file.type,
          type: getFileType(file.type),
          path: filePath,
          uploadedAt: new Date().toISOString(),
        };

        uploadedFiles.push(fileInfo);
        results.push(fileInfo);
      }

      return {
        success: true,
        message: `成功上传 ${results.length} 个文件`,
        data: results,
        errors: errors.length > 0 ? errors : undefined,
      };
    },
    {
      body: t.Object({
        files: t.Files(),
      }),
    }
  )

  // 获取上传的文件列表
  .get("/list", () => ({
    success: true,
    data: uploadedFiles,
    total: uploadedFiles.length,
  }))

  // 获取文件信息
  .get(
    "/:id",
    ({ params: { id }, set }) => {
      const file = uploadedFiles.find((f) => f.id === id);
      if (!file) {
        set.status = 404;
        return { success: false, message: "文件不存在" };
      }
      return { success: true, data: file };
    },
    {
      params: t.Object({
        id: t.String(),
      }),
    }
  )

  // 下载文件
  .get(
    "/download/:id",
    async ({ params: { id }, set }) => {
      const fileInfo = uploadedFiles.find((f) => f.id === id);
      if (!fileInfo) {
        set.status = 404;
        return { success: false, message: "文件不存在" };
      }

      const file = Bun.file(fileInfo.path);
      if (!(await file.exists())) {
        set.status = 404;
        return { success: false, message: "文件已被删除" };
      }

      // 设置响应头
      set.headers["Content-Type"] = fileInfo.mimeType;
      set.headers["Content-Disposition"] = 
        `attachment; filename="${encodeURIComponent(fileInfo.originalName)}"`;

      return file;
    },
    {
      params: t.Object({
        id: t.String(),
      }),
    }
  )

  // 删除文件
  .delete(
    "/:id",
    async ({ params: { id }, set }) => {
      const index = uploadedFiles.findIndex((f) => f.id === id);
      if (index === -1) {
        set.status = 404;
        return { success: false, message: "文件不存在" };
      }

      const fileInfo = uploadedFiles[index];

      // 删除物理文件
      const file = Bun.file(fileInfo.path);
      if (await file.exists()) {
        const { unlink } = await import("fs/promises");
        await unlink(fileInfo.path);
      }

      // 从列表中移除
      uploadedFiles.splice(index, 1);

      return { success: true, message: "文件删除成功" };
    },
    {
      params: t.Object({
        id: t.String(),
      }),
    }
  );

