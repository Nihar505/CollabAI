<div align="center">

# ✍️ CollabAI
<h2 align="center">🌐 Live Demo Website: https://collabai-nine.vercel.app/</h2>
# Real-Time Collaborative Document Editor with AI

**Write together. Think together. Ship together.**

[![Live Demo](https://img.shields.io/badge/🚀_Live_Demo-Visit_App-e3f988?style=for-the-badge)](https://collabai-nine.vercel.app/)
[![GitHub Stars](https://img.shields.io/github/stars/praveshjainnn/CollabAI?style=for-the-badge&color=e3f988)](https://github.com/praveshjainnn/CollabAI/stargazers)
[![License: MIT](https://img.shields.io/badge/License-MIT-e3f988?style=for-the-badge)](https://opensource.org/licenses/MIT)

[![Next.js](https://img.shields.io/badge/Next.js_16-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![Python](https://img.shields.io/badge/Python_FastAPI-3776AB?style=flat-square&logo=python&logoColor=white)](https://fastapi.tiangolo.com/)
[![Yjs CRDT](https://img.shields.io/badge/Yjs-CRDT_Sync-orange?style=flat-square)](https://yjs.dev/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon_Free_Tier-336791?style=flat-square&logo=postgresql&logoColor=white)](https://neon.tech/)
[![Render](https://img.shields.io/badge/Render-Web_Service-46E3B7?style=flat-square&logo=render&logoColor=black)](https://render.com/)
[![Vercel](https://img.shields.io/badge/Vercel-Hobby-black?style=flat-square&logo=vercel)](https://vercel.com/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker&logoColor=white)](https://www.docker.com/)

</div>

---

## 🎯 What Is CollabAI?

**CollabAI** is a full-stack collaborative document editor — think Google Docs, built with a Python FastAPI backend, Next.js frontend, Yjs CRDT real-time sync, and built-in AI assistance.

Multiple users can edit the **same document simultaneously** in real time, with zero conflicts. Changes appear instantly across connected devices because it uses **CRDT mathematics (Yjs)** to merge concurrent edits automatically.

> **Built by [Pravesh Jain](https://github.com/praveshjainnn)** · Full-stack project · Open Source · MIT License

<h2>Home Page</h2>
<p align="center">
  <img src="images/Home.png" width="1000">
</p>

<h2>How It Works</h2>
<p align="center">
  <img src="images/features.png" width="1000">
</p>

<h2>Tech Stack</h2>
<p align="center">
  <img src="images/tech-stack.png" width="1000">
</p>

---
![CollabAI Architecture](https://github.com/praveshjainnn/CollabAI/blob/main/collab_editor_architecture_lime_cream.svg?raw=true)

## ✨ Key Features

### 🔄 Real-Time Collaboration
- **Zero-conflict syncing** via Yjs CRDTs and `pycrdt-websocket`
- **Live cursors** with teammate names and colors
- **Presence bar** showing online collaborators
- **Offline support** via `y-indexeddb` with automatic sync on reconnect

### 🤖 Built-In AI Assistant
- Type **`/`** anywhere in the document to open the command menu
- **AI commands**: Summarize, Refine, Continue Writing, Brainstorm, Fix Grammar
- Powered by **Groq (Llama 3.3)** as primary LLM with **Google Gemini** fallback

### 📝 Professional Editor
- **Rich formatting**: Bold, italic, headings (H1–H3), lists, task lists, blockquotes, tables, code blocks with syntax highlighting
- **Slash commands**: `/h1`, `/table`, `/code`, `/ai-summarize`
- **Comments**: Highlight text, add comments, resolve them
- **Revision history**: Browse and restore any previous version
- **Export**: Download directly as **PDF** or **Microsoft Word (.docx)** (streamed from backend, no external object storage required)

### 🔐 Secure by Design
- JWT authentication (`Authorization: Bearer` + HTTP-only cookie) with bcrypt password hashing
- Role-based access: **Owner**, **Editor**, **Viewer**
- Shareable invite links with expiry

---

## 🛠️ Tech Stack & Free-Tier Hosting

| Layer | Technology | Hosting (Free Tier) |
|:---|:---|:---|
| **Frontend** | Next.js 16, TypeScript, Tailwind CSS, Tiptap v3 | Vercel Hobby |
| **Real-time Sync** | Yjs + `y-websocket` + `pycrdt-websocket` | Render Web Service |
| **Backend** | Python FastAPI + SQLAlchemy Async + `asyncpg` | Render Web Service |
| **Database** | PostgreSQL 16 (5 tables, auto-initialized on startup) | Neon Free PostgreSQL (or Docker locally) |
| **Auth** | JWT (`python-jose`) + `bcrypt` | Built-in |
| **AI** | Groq API (primary) + Google Gemini API (fallback) | Free-tier API keys |
| **Export** | `html2pdf.js` (browser PDF) + `python-docx` (direct DOCX stream) | Built-in |

---

## 🚀 Quick Start (Run Locally)

### Prerequisites
- **Docker Desktop** (for local PostgreSQL)
- **Python 3.11+**
- **Node.js 20+**

### 1. Clone the Repo
```bash
git clone https://github.com/praveshjainnn/CollabAI.git
cd CollabAI
```

### 2. Start Local PostgreSQL
```bash
docker compose up -d postgres
```

### 3. Start the Backend
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate         # Windows
# source .venv/bin/activate    # Mac/Linux

pip install -r requirements.txt
copy .env.example .env         # Windows (or: cp .env.example .env)
uvicorn main:app --reload --port 4000
```
On startup, the backend automatically verifies the database connection and creates all required tables on a fresh database.
- API: `http://localhost:4000`
- Health: `http://localhost:4000/health`
- Docs: `http://localhost:4000/docs`

### 4. Start the Frontend
```bash
# In a new terminal
cd frontend
npm install
copy .env.example .env.local   # Windows (or: cp .env.example .env.local)
npm run dev
```
- App: `http://localhost:3000`

### Optional: Add AI Keys
Edit `backend/.env` and configure at least one:
```env
GROQ_API_KEY=gsk_...
AI_MODEL=llama-3.3-70b-versatile

GEMINI_API_KEY=AIza...
GEMINI_MODEL=gemini-2.0-flash-lite
```
Without API keys, the entire app still works — AI endpoints return HTTP `503` with a clear configuration message.

---

## 📁 Project Structure

```
CollabAI/
├── frontend/                  # Next.js application
│   ├── .env.example
│   └── src/
│       ├── app/               # Pages (landing, login, register, dashboard, editor)
│       ├── components/        # Editor, toolbar, modals, sidebar components
│       ├── contexts/          # Auth context (JWT)
│       └── lib/               # API client (axios)
│
├── backend/                   # Python FastAPI application
│   ├── .env.example
│   ├── main.py                # App entry point, CORS, DB schema init, WS mount
│   └── app/
│       ├── routers/           # auth.py, documents.py, ai.py, health.py
│       ├── models/            # SQLAlchemy ORM models
│       ├── schemas/           # Pydantic request/response schemas
│       ├── core/              # Config, DB engine (conditional SSL), JWT deps, DOCX generator
│       ├── middleware/        # Global error handlers
│       └── websocket/         # pycrdt-websocket CRDT sync server
│
├── docker-compose.yml         # Local PostgreSQL (+ optional full stack profile)
└── render.yaml                # Render Blueprint for backend deployment
```

---

## 🤝 Contributing

Pull requests are welcome! For major changes, open an issue first.

```bash
# Fork → Clone → Create a branch → Commit → Open a PR
```

## 📄 License

MIT License — see [LICENSE](LICENSE).
