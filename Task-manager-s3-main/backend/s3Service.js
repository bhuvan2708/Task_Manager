// s3Service.js — All S3 operations in one place
const {
  S3Client,
  GetObjectCommand,
  PutObjectCommand,
  DeleteObjectCommand,
  ListObjectsV2Command,
} = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");

const s3 = new S3Client({
  region: process.env.AWS_REGION || "us-east-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

const BUCKET = process.env.S3_BUCKET_NAME;

// ─── Task Data (stored as JSON in S3) ─────────────────────────────────────────

const TASKS_KEY = "tasks/tasks.json";

async function getTasks() {
  try {
    const cmd = new GetObjectCommand({ Bucket: BUCKET, Key: TASKS_KEY });
    const response = await s3.send(cmd);
    const body = await response.Body.transformToString();
    return JSON.parse(body);
  } catch (err) {
    if (err.name === "NoSuchKey" || err.Code === "NoSuchKey") {
      return []; // first run — no tasks yet
    }
    throw err;
  }
}

async function saveTasks(tasks) {
  const cmd = new PutObjectCommand({
    Bucket: BUCKET,
    Key: TASKS_KEY,
    Body: JSON.stringify(tasks, null, 2),
    ContentType: "application/json",
  });
  await s3.send(cmd);
}

// ─── File Attachments ──────────────────────────────────────────────────────────

async function uploadFile(fileBuffer, fileName, mimeType, taskId) {
  const key = `attachments/${taskId}/${Date.now()}_${fileName}`;
  const cmd = new PutObjectCommand({
    Bucket: BUCKET,
    Key: key,
    Body: fileBuffer,
    ContentType: mimeType,
  });
  await s3.send(cmd);
  return key;
}

async function deleteFile(key) {
  const cmd = new DeleteObjectCommand({ Bucket: BUCKET, Key: key });
  await s3.send(cmd);
}

async function getPresignedUrl(key, expiresIn = 3600) {
  const cmd = new GetObjectCommand({ Bucket: BUCKET, Key: key });
  return getSignedUrl(s3, cmd, { expiresIn });
}

async function listAttachments(taskId) {
  const cmd = new ListObjectsV2Command({
    Bucket: BUCKET,
    Prefix: `attachments/${taskId}/`,
  });
  const response = await s3.send(cmd);
  return (response.Contents || []).map((obj) => obj.Key);
}

module.exports = {
  getTasks,
  saveTasks,
  uploadFile,
  deleteFile,
  getPresignedUrl,
  listAttachments,
};
