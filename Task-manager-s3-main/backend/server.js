// server.js — Task Manager API
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const { v4: uuidv4 } = require("uuid");
const s3 = require("./s3Service");

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({ origin: process.env.FRONTEND_URL || "*" }));
app.use(express.json());

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 }, // 25 MB max
});

// ─── Health Check ──────────────────────────────────────────────────────────────
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    s3Configured:
      !!process.env.AWS_ACCESS_KEY_ID &&
      process.env.AWS_ACCESS_KEY_ID !== "your_access_key_here",
    bucket: process.env.S3_BUCKET_NAME || "not set",
    timestamp: new Date().toISOString(),
  });
});

// ─── Tasks CRUD ────────────────────────────────────────────────────────────────

// GET all tasks
app.get("/api/tasks", async (req, res) => {
  try {
    const tasks = await s3.getTasks();
    res.json(tasks);
  } catch (err) {
    console.error("GET /api/tasks:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// POST create task
app.post("/api/tasks", async (req, res) => {
  try {
    const tasks = await s3.getTasks();
    const newTask = {
      id: uuidv4(),
      text: req.body.text,
      description: req.body.description || "",
      priority: req.body.priority || "Medium",
      dueDate: req.body.dueDate || null,
      tags: req.body.tags || [],
      completed: false,
      attachments: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    tasks.push(newTask);
    await s3.saveTasks(tasks);
    res.status(201).json(newTask);
  } catch (err) {
    console.error("POST /api/tasks:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// PUT update task
app.put("/api/tasks/:id", async (req, res) => {
  try {
    const tasks = await s3.getTasks();
    const idx = tasks.findIndex((t) => t.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: "Task not found" });

    tasks[idx] = {
      ...tasks[idx],
      ...req.body,
      id: tasks[idx].id,           // never overwrite id
      attachments: tasks[idx].attachments, // never overwrite attachments here
      createdAt: tasks[idx].createdAt,
      updatedAt: new Date().toISOString(),
    };
    await s3.saveTasks(tasks);
    res.json(tasks[idx]);
  } catch (err) {
    console.error("PUT /api/tasks/:id:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// DELETE task (also removes all its S3 attachments)
app.delete("/api/tasks/:id", async (req, res) => {
  try {
    const tasks = await s3.getTasks();
    const idx = tasks.findIndex((t) => t.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: "Task not found" });

    const task = tasks[idx];
    // Delete all attachments from S3
    for (const att of task.attachments || []) {
      try { await s3.deleteFile(att.key); } catch (_) {}
    }

    tasks.splice(idx, 1);
    await s3.saveTasks(tasks);
    res.json({ success: true });
  } catch (err) {
    console.error("DELETE /api/tasks/:id:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// PATCH toggle complete
app.patch("/api/tasks/:id/toggle", async (req, res) => {
  try {
    const tasks = await s3.getTasks();
    const idx = tasks.findIndex((t) => t.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: "Task not found" });

    tasks[idx].completed = !tasks[idx].completed;
    tasks[idx].updatedAt = new Date().toISOString();
    await s3.saveTasks(tasks);
    res.json(tasks[idx]);
  } catch (err) {
    console.error("PATCH /api/tasks/:id/toggle:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// ─── File Attachments ──────────────────────────────────────────────────────────

// POST upload attachment to a task
app.post("/api/tasks/:id/attachments", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file provided" });

    const tasks = await s3.getTasks();
    const idx = tasks.findIndex((t) => t.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: "Task not found" });

    const key = await s3.uploadFile(
      req.file.buffer,
      req.file.originalname,
      req.file.mimetype,
      req.params.id
    );

    const attachment = {
      key,
      name: req.file.originalname,
      size: req.file.size,
      mimeType: req.file.mimetype,
      uploadedAt: new Date().toISOString(),
    };

    tasks[idx].attachments = tasks[idx].attachments || [];
    tasks[idx].attachments.push(attachment);
    tasks[idx].updatedAt = new Date().toISOString();
    await s3.saveTasks(tasks);

    // Return presigned URL for immediate access
    const url = await s3.getPresignedUrl(key);
    res.status(201).json({ ...attachment, url });
  } catch (err) {
    console.error("POST /api/tasks/:id/attachments:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// GET presigned download URL for an attachment
app.get("/api/tasks/:id/attachments/:attachmentKey(*)", async (req, res) => {
  try {
    const url = await s3.getPresignedUrl(req.params.attachmentKey);
    res.json({ url });
  } catch (err) {
    console.error("GET attachment URL:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// DELETE attachment
app.delete("/api/tasks/:id/attachments/:attachmentKey(*)", async (req, res) => {
  try {
    const tasks = await s3.getTasks();
    const idx = tasks.findIndex((t) => t.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: "Task not found" });

    await s3.deleteFile(req.params.attachmentKey);
    tasks[idx].attachments = (tasks[idx].attachments || []).filter(
      (a) => a.key !== req.params.attachmentKey
    );
    tasks[idx].updatedAt = new Date().toISOString();
    await s3.saveTasks(tasks);
    res.json({ success: true });
  } catch (err) {
    console.error("DELETE attachment:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// ─── Stats ─────────────────────────────────────────────────────────────────────
app.get("/api/stats", async (req, res) => {
  try {
    const tasks = await s3.getTasks();
    const today = new Date().toISOString().split("T")[0];

    const stats = {
      total: tasks.length,
      completed: tasks.filter((t) => t.completed).length,
      pending: tasks.filter((t) => !t.completed).length,
      overdue: tasks.filter(
        (t) => !t.completed && t.dueDate && t.dueDate < today
      ).length,
      dueToday: tasks.filter(
        (t) => !t.completed && t.dueDate === today
      ).length,
      byPriority: {
        High: tasks.filter((t) => t.priority === "High").length,
        Medium: tasks.filter((t) => t.priority === "Medium").length,
        Low: tasks.filter((t) => t.priority === "Low").length,
      },
    };
    res.json(stats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── Start ─────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 Task Manager API running on http://localhost:${PORT}`);
  console.log(`📦 S3 Bucket: ${process.env.S3_BUCKET_NAME || "⚠️  NOT SET — check .env"}`);
  console.log(`🔑 AWS Key:   ${process.env.AWS_ACCESS_KEY_ID !== "your_access_key_here" ? "✅ Configured" : "⚠️  NOT SET — check .env"}\n`);
});
