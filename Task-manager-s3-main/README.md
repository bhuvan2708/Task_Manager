# ✅ TaskFlow — Student Task Manager

A full-stack task manager with **AWS S3 storage**, file attachments, charts, dark mode, and offline fallback.

---

## 🚀 Quick Start (3 Steps)

### Step 1 — Set up AWS S3

1. Go to [AWS Console → S3](https://s3.console.aws.amazon.com/)
2. Click **Create bucket**
   - Give it a unique name (e.g. `my-taskflow-2024`)
   - Choose your region (e.g. `us-east-1`)
   - **Uncheck** "Block all public access" (needed for static hosting later)
   - Click **Create bucket**
3. Go to **IAM → Users → Add User**
   - Username: `taskflow-user`
   - Attach policy: **AmazonS3FullAccess** (or a scoped policy — see below)
   - Create user → **Security credentials** tab → **Create access key**
   - Copy the **Access Key ID** and **Secret Access Key**

> **Minimal IAM policy** (more secure than full S3 access):
> ```json
> {
>   "Version": "2012-10-17",
>   "Statement": [{
>     "Effect": "Allow",
>     "Action": ["s3:GetObject","s3:PutObject","s3:DeleteObject","s3:ListBucket"],
>     "Resource": [
>       "arn:aws:s3:::YOUR-BUCKET-NAME",
>       "arn:aws:s3:::YOUR-BUCKET-NAME/*"
>     ]
>   }]
> }
> ```

### Step 2 — Configure the backend

Edit `backend/.env` and fill in your credentials:

```env
AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE
AWS_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY
AWS_REGION=us-east-1
S3_BUCKET_NAME=my-taskflow-2024
PORT=5000
FRONTEND_URL=http://localhost:5173
```

### Step 3 — Install & run

```bash
# Install all dependencies (run once)
npm run install:all

# Start both frontend + backend together
npm run dev
```

Open **http://localhost:5173** — you're live! 🎉

---

## 📁 Project Structure

```
taskflow/
├── backend/
│   ├── server.js          ← Express API (all routes)
│   ├── s3Service.js       ← All AWS S3 operations
│   ├── .env               ← 🔑 Your AWS keys go here
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── api/tasks.js         ← API calls + localStorage fallback
│   │   ├── context/TaskContext  ← Global state
│   │   ├── components/
│   │   │   ├── Header.jsx
│   │   │   ├── StatsBar.jsx
│   │   │   ├── FilterBar.jsx
│   │   │   ├── TaskCard.jsx
│   │   │   ├── TaskForm.jsx
│   │   │   ├── AttachmentPanel.jsx
│   │   │   ├── ChartsPanel.jsx
│   │   │   └── AlertBanner.jsx
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
└── package.json           ← Root scripts
```

---

## ✨ Features

| Feature | Description |
|---|---|
| ✅ Task CRUD | Create, edit, delete, complete tasks |
| 🏷️ Priority | High / Medium / Low with color coding |
| 📅 Due Dates | Overdue + due-today alerts |
| 🔖 Tags | Custom tags per task |
| 📎 File Attachments | Upload any file to S3, per task (25 MB max) |
| 📄 Document Tasks | Attach PDFs, Word docs, images to tasks |
| 🔍 Search & Filter | Filter by status, priority, or keyword |
| 📊 Charts | Pie (status) + Bar (priority) via Recharts |
| 🌙 Dark Mode | Auto-detects OS preference, toggleable |
| 💾 Offline Fallback | Works without backend using localStorage |
| ☁️ S3 Sync | All data and files synced to AWS S3 |

---

## 🔌 API Reference

| Method | Route | Description |
|---|---|---|
| GET | `/api/health` | Check server + S3 status |
| GET | `/api/tasks` | Get all tasks |
| POST | `/api/tasks` | Create task |
| PUT | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task + attachments |
| PATCH | `/api/tasks/:id/toggle` | Toggle complete |
| GET | `/api/stats` | Task statistics |
| POST | `/api/tasks/:id/attachments` | Upload file (multipart) |
| GET | `/api/tasks/:id/attachments/:key` | Get presigned download URL |
| DELETE | `/api/tasks/:id/attachments/:key` | Delete file from S3 |

---

## 🌐 Deploy to Production

### Frontend (Vite build → S3 static hosting)

```bash
cd frontend && npm run build
# Upload dist/ folder to S3 and enable Static Website Hosting
```

### Backend (EC2 / Railway / Render)

Set the same environment variables from `.env` in your hosting dashboard.
Update `FRONTEND_URL` to your production domain for CORS.

---

## 🛠️ Troubleshooting

**"Working offline" toast on load**
→ Backend isn't running. Start it with `npm run dev:backend` or check port 5000.

**S3 upload fails with 403**
→ Check your IAM user has S3 permissions for your bucket.

**CORS error in browser**
→ Make sure `FRONTEND_URL` in `.env` matches where your frontend runs.

**"NoSuchBucket" error**
→ Double-check `S3_BUCKET_NAME` in `.env` and that the bucket exists.
