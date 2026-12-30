# LearnSphere — AI-Powered Learning Management & Placement Preparation Platform

> Built according to **LearnSphere PRD Version 1.1** (December 2026).  
> **Scope Note:** Docker and Jenkins are intentionally excluded. Deployment targets **Vercel** (frontend), **Render or AWS** (backend), and **MongoDB Atlas** (`learnsphere_db`).

---

## Architecture Overview

- **Frontend:** React 18, Vite, JavaScript, Tailwind CSS, React Router DOM, Axios, Lucide React, Recharts
- **Backend:** Java 17 (runs on JDK 17/21), Spring Boot 3.4.5, Spring Security 6 (JWT + RBAC), Spring Data MongoDB, Bean Validation, Apache PDFBox, SpringDoc OpenAPI
- **Database:** MongoDB Atlas (database: `learnsphere_db`)
- **AI & RAG:** Configurable server-side OpenAI-compatible provider (`OPENAI_API_KEY`) with role/ownership-scoped RAG retrieval and honest local fallback mode when unconfigured
- **File Storage:** Local safe filesystem for dev (`./uploads`) behind `FileStorageService` interface (ready for S3-compatible storage)
- **Code Execution:** Isolated external HTTP runner service (`CODE_RUNNER_URL`). Untrusted code is **never** executed inside Spring Boot.

---

## Quick Start (Local Development)

### 1. Environment Variables
Copy `.env.example` to `.env` and fill in your credentials (never commit `.env`):
```bash
cp .env.example .env
```
Minimum required variables to run locally:
- `MONGODB_URI` (MongoDB Atlas connection string `mongodb+srv://...` or local `mongodb://localhost:27017/learnsphere_db`)
- `JWT_SECRET` (32+ random characters)
- Optional: `OPENAI_API_KEY` (enables live LLM chat & summarization; without it, LearnSphere uses local RAG/extractive fallback clearly marked in UI)
- Optional: `BOOTSTRAP_ADMIN_EMAIL` & `BOOTSTRAP_ADMIN_PASSWORD` (creates initial admin account if missing)

### 2. Run Backend (Spring Boot)
```powershell
cd backend
$env:MONGODB_URI = "mongodb+srv://<user>:<password>@<cluster>.mongodb.net/learnsphere_db"
$env:JWT_SECRET = "replace-with-strong-random-secret-key-at-least-32-chars"
mvn spring-boot:run
```
- Health check: `http://localhost:8080/api/v1/health`
- Swagger OpenAPI UI: `http://localhost:8080/swagger-ui.html`

### 3. Run Frontend (React + Vite)
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

---

## Running Automated Tests

### Backend (JUnit 5 + Mockito)
```powershell
cd backend
mvn test
```

### Frontend (Vitest + React Testing Library)
```powershell
cd frontend
npm test
```

### Production Build Check
```powershell
cd frontend
npm run build
```

---

## Deployment Guide (No Docker / No Jenkins)

### 1. Database — MongoDB Atlas
1. Create a free M0/M10 cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a dedicated database user with read/write access to `learnsphere_db`.
3. Configure Network Access IP allowlist (e.g., Render outbound IPs or temporary restricted demo access).
4. Copy the `mongodb+srv://...` URI and append `/learnsphere_db`.

### 2. Backend — Render (or AWS Elastic Beanstalk / EC2)
- Connect your GitHub repository to **Render** (uses included [`render.yaml`](./render.yaml)).
- Set root directory: `backend`
- Build command: `mvn -DskipTests package`
- Start command: `java -jar target/learnsphere-backend-1.1.0.jar`
- Health check path: `/api/v1/health`
- Configure environment variables:
  - `MONGODB_URI`
  - `MONGODB_DATABASE=learnsphere_db`
  - `JWT_SECRET`
  - `CORS_ALLOWED_ORIGINS=https://your-frontend.vercel.app`
  - `OPENAI_API_KEY` (optional)
  - `CODE_RUNNER_URL` (optional isolated runner)

### 3. Frontend — Vercel
1. Import your GitHub repository in **Vercel**.
2. Set **Root Directory** to `frontend`.
3. Build Command: `npm run build`, Output Directory: `dist`.
4. Add environment variable:
   - `VITE_API_BASE_URL=https://your-backend.onrender.com/api/v1`
5. `frontend/vercel.json` is preconfigured for SPA client-side routing.

---

## Documentation
- [API Reference](docs/API.md)
- [MongoDB Database Schema](docs/DATABASE.md)
- [Implementation Checklist](docs/CHECKLIST.md)
- [Postman Collection](docs/LearnSphere_Postman_Collection.json)

---

## Security & Responsible AI Notes
- Passwords hashed with BCrypt (cost 12).
- Public registration strictly blocks `ADMIN` role assignment.
- Exam correct answers and explanations are stripped during attempts and hidden until instructor releases results.
- RAG retrieval strictly filters `knowledge_documents` to `PLATFORM`, enrolled `COURSE`, and `PRIVATE_NOTE` owned by the current user.
- Code similarity scores are labeled as **instructor review signals**, never automatic verdicts of misconduct.
- Resume analysis compares extracted text keywords against curated job role profiles and explicitly warns that it does not verify actual skill mastery or guarantee placement.
