# Contributing to CollabAI

Thank you for your interest in contributing to CollabAI! We welcome improvements to the editor, real-time collaboration, AI assistance, accessibility, documentation, testing, and developer experience.

CollabAI is an open-source collaborative document editor built with a Next.js frontend, a FastAPI backend, PostgreSQL, and Yjs-based real-time synchronization.

Before starting, please read this guide and the instructions in the issue you plan to work on.

## 1. Ways to contribute

You can contribute by:

- Fixing a confirmed bug.
- Improving the editor experience, accessibility, or responsive layout.
- Improving real-time collaboration and reconnection behavior.
- Adding or improving backend API functionality.
- Improving AI-assisted writing features.
- Adding tests and improving reliability.
- Improving documentation and setup instructions.

For substantial changes, open or discuss an issue before writing code so the scope can be agreed upon.

## 2. Prerequisites

Install the following tools:

- Git
- Node.js 20 or later and npm
- Python 3.11 or later
- Docker Desktop (recommended for running local PostgreSQL)

You will also need a PostgreSQL database. The repository's Docker Compose configuration can start a local database. A hosted PostgreSQL database can be used if you configure its connection string securely.

## 3. Set up the project locally

### 3.1 Fork and clone

1. Fork the repository on GitHub.
2. Clone your fork:

```bash
git clone https://github.com/<your-github-username>/CollabAI.git
cd CollabAI
git remote add upstream https://github.com/praveshjainnn/CollabAI.git
```

If you already cloned the original repository, you can instead create a feature branch and follow your usual fork workflow.

### 3.2 Start PostgreSQL

From the repository root:

```bash
docker compose up -d postgres
```

Check that the database container is running:

```bash
docker compose ps
```

### 3.3 Configure and run the backend

Open a terminal in the repository root:

```bash
cd backend
python -m venv .venv
```

Activate the environment.

Windows PowerShell:

```powershell
.venv\Scripts\Activate.ps1
```

macOS/Linux:

```bash
source .venv/bin/activate
```

Install dependencies and create your local environment file:

```bash
pip install -r requirements.txt
```

Windows:

```powershell
Copy-Item .env.example .env
```

macOS/Linux:

```bash
cp .env.example .env
```

Edit `.env` and set a local PostgreSQL `DATABASE_URL` and a strong, random `JWT_SECRET`. Do not commit this file.

Start the backend:

```bash
uvicorn main:app --reload --port 4000
```

The backend health endpoint is available at `http://localhost:4000/health`, and the interactive API documentation is at `http://localhost:4000/docs`.

### 3.4 Configure and run the frontend

Open a second terminal from the repository root:

```bash
cd frontend
npm install
```

Create the local environment file.

Windows:

```powershell
Copy-Item .env.example .env.local
```

macOS/Linux:

```bash
cp .env.example .env.local
```

For local development, the frontend environment file should point to the local backend:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_WS_URL=ws://localhost:4000
```

Start the frontend:

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

### 3.5 AI provider keys

AI features require a supported provider API key. Configure the relevant variables in `backend/.env` if you are working on AI functionality:

- `GROQ_API_KEY`
- `GEMINI_API_KEY`

Do not put provider keys in frontend variables, source code, screenshots, issue comments, or pull requests. Never use production credentials for local development.

## 4. Project layout

The main areas of the repository are:

- `frontend/`: Next.js and TypeScript application.
- `backend/`: FastAPI application.
- `backend/app/routers/`: API route modules.
- `backend/app/models/`: database models.
- `backend/app/schemas/`: request and response schemas.
- `backend/app/core/`: application configuration, database setup, and shared core utilities.
- `backend/app/websocket/`: real-time collaboration server code.
- `images/`: project screenshots and visual assets.
- `docker-compose.yml`: local development services.
- `render.yaml`: Render deployment configuration.

Please keep changes focused and follow the existing structure and conventions.

## 5. Finding and claiming an issue

- Check the open issues before starting work.
- Choose an issue that matches your experience and the listed difficulty.
- Comment on the issue to ask to be assigned or to confirm that you are taking it.
- Wait for confirmation before doing substantial work. This avoids duplicate effort.
- If the issue is unclear, ask questions in the public issue discussion or the project's designated community channel.
- Do not claim several issues at once if you cannot actively work on them.

For Winter of Code Social (WOCS) contributions, follow the programme's current rules. Eligible issues and pull requests must carry the required `wocs` label and the appropriate difficulty label (`level 1`, `level 2`, or `level 3`) as instructed by the project admin. The programme's final scoring and eligibility rules take precedence over this guide.

## 6. Branch and commit conventions

Create a separate branch for each issue. Do not work directly on `main`.

Suggested branch names:

```text
feat/<short-description>
fix/<short-description>
docs/<short-description>
test/<short-description>
```

Use clear commit messages. Suggested prefixes:

- `feat:` for a feature
- `fix:` for a bug fix
- `docs:` for documentation
- `test:` for tests
- `refactor:` for refactoring
- `chore:` for maintenance

Keep commits focused and avoid including unrelated formatting or generated files.

## 7. Code and quality expectations

- Follow the style and patterns already used in the files you modify.
- Prefer small, readable, maintainable changes over broad rewrites.
- Handle errors explicitly and avoid exposing internal details or secrets in API responses.
- Validate user input at the appropriate application boundary.
- Consider authentication and authorization when changing document or collaboration functionality.
- Consider concurrent edits, reconnects, and multiple users when changing real-time features.
- Update documentation when behavior, configuration, or setup steps change.
- Add or update automated tests when practical and when the project has an appropriate test setup.
- Do not claim a test passed unless you actually ran it.

Before opening a pull request, run the relevant checks for the area you changed. At minimum, run the frontend build or lint checks for frontend changes and exercise the affected backend endpoint or workflow for backend changes. Include the exact checks you ran in your pull request description.

## 8. Pull request process

1. Push your branch to your fork.
2. Open a pull request against the repository's target branch specified in the issue or programme instructions.
3. Link the issue using `Closes #<issue-number>` when appropriate.
4. Describe what changed and why.
5. Include screenshots or a short recording for visible UI changes.
6. List tests and manual checks performed.
7. Mention any environment variables, migrations, or deployment considerations.
8. Respond constructively to review feedback and update your pull request.

A maintainer may request changes before merging. Do not merge your own pull request unless the project admin explicitly authorizes it.

### Pull request checklist

- [ ] The pull request addresses the agreed issue and stays within scope.
- [ ] The code is understandable and follows existing project conventions.
- [ ] Relevant tests or manual checks have been run and reported.
- [ ] No credentials, tokens, private URLs, or personal data are included.
- [ ] Documentation and example configuration are updated where needed.
- [ ] UI changes include screenshots where useful.
- [ ] The pull request is ready for review and does not contain unrelated changes.

## 9. AI-assisted development policy

AI coding tools such as ChatGPT, Claude, and GitHub Copilot may be used as development aids. They do not replace contributor responsibility.

If you use AI assistance:

- Understand the code you submit and be prepared to explain the implementation.
- Review generated code for correctness, security, licensing, and compatibility.
- Run relevant tests and verify the behavior yourself.
- Do not submit unreviewed AI-generated changes.
- Do not provide secrets, private user data, or confidential project information to AI tools.
- Disclose substantial AI-generated assistance in the pull request description, including what the tool helped with.
- Do not use AI to fabricate test results, issue progress, authorship, or review evidence.

The contributor remains responsible for every line of code in their pull request.

## 10. Security and responsible disclosure

Never commit passwords, API keys, database URLs containing credentials, JWT secrets, access tokens, or production environment files.

Use the example environment files as templates and keep real values in local environment files or the relevant hosting provider's secret manager.

If you discover a security vulnerability, do not publish exploit details in a public issue. Contact the repository maintainer privately through GitHub so the issue can be assessed and addressed responsibly.

## 11. Community guidelines

Be respectful, welcoming, and constructive. Assume good intent, explain feedback clearly, and help new contributors learn. Keep project-related technical discussion in the public repository or designated WOCS channels so that others can benefit.

Thank you for helping make CollabAI better!
