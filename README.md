# AutoInspect AI

AI-Powered Vehicle Damage Detection, Severity Assessment, and Repair Cost Prediction Platform — containerized with Docker, orchestrated via Docker Compose, and automated with GitHub Actions CI/CD, Docker Hub, and Ubuntu VM deployment.

---

## 1. Project Overview

AutoInspect AI provides a full-stack vehicle inspection platform featuring:
- **Authentication & RBAC**: Custom Argon2id password hashing + HS256 JWT Bearer authentication (`/api/auth/register`, `/api/auth/login`, `/api/auth/me`) with `customer` and `admin` roles.
- **Vehicle Management**: Multi-tenant CRUD operations (`/api/vehicles`) with ownership isolation and cascade deletion.
- **Inspection Management**: Vehicle inspection workflows, damage bounding-box records, severity ratings, and repair cost estimates (`/api/inspections`).
- **Security Hardening**: `TrustedHostMiddleware`, strict credentialed CORS, security headers, 15 MB request payload limit, and sliding-window authentication rate limiting.

---

## 2. Technology Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19, TypeScript 5.7, Vite 8, Tailwind CSS v4 |
| **Frontend Server / Proxy** | Nginx (`nginx:1.27-alpine`) |
| **Backend** | Python 3.13, FastAPI, Uvicorn, SQLAlchemy 2.0, Pydantic v2 |
| **Auth & Security** | Argon2id (`argon2-cffi`), PyJWT (`HS256`) |
| **Database (External)** | Supabase PostgreSQL (`psycopg` v3 driver, `sslmode=require`) |
| **Containerization** | Docker (multi-stage frontend build + slim Python backend), Docker Compose |
| **CI/CD & Registry** | GitHub Actions (`.github/workflows/ci-cd.yml`), Docker Hub |
| **Deployment Target** | Ubuntu 22.04 / 24.04 VM (Docker Engine + Docker Compose) |

---

## 3. Application Architecture

```text
+-------------------+        HTTP :80        +----------------------------------+
|   User Browser    | ---------------------> |  Frontend Container (Nginx)      |
+-------------------+                        |  - Serves Vite React SPA (/)     |
                                             |  - /nginx-health (200 OK)        |
                                             |  - Proxies /api/* & /health      |
                                             +----------------+-----------------+
                                                              |
                                                 Docker Bridge Network
                                                 (autoinspect-network)
                                                              |
                                                              v  HTTP :8000
                                             +----------------+-----------------+
                                             |  Backend Container (FastAPI)     |
                                             |  - Uvicorn ASGI Server           |
                                             |  - Auth, Vehicles, Inspections   |
                                             |  - /health DB connectivity check |
                                             +----------------+-----------------+
                                                              |
                                                 TLS / SSL (sslmode=require)
                                                              |
                                                              v
                                             +----------------------------------+
                                             |  External Supabase PostgreSQL    |
                                             |  (Session 5432 / Tx 6543 Pooler) |
                                             +----------------------------------+
```

- **Frontend-Backend Communication**: In Docker, the frontend is built with `VITE_API_BASE_URL=/`. The browser sends API calls to `/api/*` on the same origin, and Nginx (`code of UI/nginx.conf`) reverse-proxies `/api/*` and `/health` to `http://backend:8000` over the internal `autoinspect-network` bridge.
- **Database**: Supabase PostgreSQL remains an external managed database. No local PostgreSQL or SQLite container is created.

---

## 4. Repository Structure

```text
.
├── .github/workflows/ci-cd.yml   # GitHub Actions CI, Docker Hub push, and Ubuntu CD
├── .env.example                  # Root Docker Compose environment template
├── .gitignore                    # Excludes .env files, secrets, venvs, node_modules, dumps
├── docker-compose.yml            # Multi-container orchestration (frontend + backend)
├── deploy/
│   └── setup-ubuntu-vm.sh        # Bootstrap script for Ubuntu deployment server
├── code of UI/
│   ├── Dockerfile                # Multi-stage Vite build + Nginx server
│   ├── .dockerignore
│   ├── nginx.conf                # SPA routing + /api reverse proxy to FastAPI
│   ├── package.json
│   ├── src/                      # React + TypeScript UI source
│   ├── tests/                    # Node.js frontend unit & isolation tests
│   └── backend/
│       ├── Dockerfile            # Non-root Python 3.13-slim FastAPI image
│       ├── .dockerignore
│       ├── requirements.txt
│       ├── app/                  # FastAPI routers, models, schemas, security
│       ├── test_backend.py       # Backend unit & schema/route regression tests
│       └── test_security_hardening.py
├── AutoInspect-AI-Database/      # Database DDL, ER diagrams, backup/recovery scripts
└── PROJECT_DOCUMENTATION/        # Audit, security, and test reports
```

---

## 5. Docker Installation Requirements

- **Local Development (Windows / macOS / Linux)**:
  - [Docker Desktop](https://www.docker.com/products/docker-desktop/) (includes Docker Engine & Docker Compose v2)
  - Verify installation:
    ```bash
    docker --version
    docker compose version
    ```
- **Ubuntu Server (22.04 LTS / 24.04 LTS)**:
  - Docker Engine + Docker Compose plugin (`docker-compose-plugin`), or run `./deploy/setup-ubuntu-vm.sh`.

---

## 6. Running Locally with Docker Compose

1. **Create the root environment file** from the template (never commit `.env`):
   ```bash
   cp .env.example .env
   ```
2. **Edit `.env`** with your real Supabase PostgreSQL `DATABASE_URL` and a 32+ character `JWT_SECRET_KEY`:
   ```env
   DATABASE_URL=postgresql+psycopg://postgres.your_project_ref:your_password@aws-0-your_region.pooler.supabase.com:5432/postgres?sslmode=require
   JWT_SECRET_KEY=your_secure_random_jwt_secret_at_least_32_characters_long
   CORS_ORIGINS=http://localhost,http://127.0.0.1,http://localhost:80
   ALLOWED_HOSTS=localhost,127.0.0.1,backend
   VITE_API_BASE_URL=/
   ```
3. **Validate Compose configuration**:
   ```bash
   docker compose config
   ```
4. **Build and start containers**:
   ```bash
   docker compose up --build -d
   ```
5. **Verify running services and health**:
   ```bash
   docker compose ps
   curl http://localhost/nginx-health
   curl http://localhost/api/health
   ```
   - Frontend UI: `http://localhost` (or `http://localhost:${FRONTEND_PORT}`)
   - Backend API / Docs: `http://localhost:8000/health` and `http://localhost:8000/docs`
6. **Stop containers**:
   ```bash
   docker compose down
   ```

---

## 7. Required Environment Variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `DATABASE_URL` | Yes | — | Supabase PostgreSQL URL (`postgresql+psycopg://...?sslmode=require`) |
| `DB_DISABLE_PREPARED_STATEMENTS` | No | `false` | Set `true` if using custom transaction pooler ports other than `6543` |
| `JWT_SECRET_KEY` | Yes | — | Secret key for HS256 JWT signing (minimum 32 characters) |
| `JWT_ALGORITHM` | No | `HS256` | JWT signing algorithm |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | No | `60` | Access token lifetime in minutes |
| `CORS_ORIGINS` | No | `http://localhost,...` | Comma-separated allowed origins (wildcard `*` forbidden) |
| `ALLOWED_HOSTS` | No | `localhost,127.0.0.1,backend` | Comma-separated trusted `Host` headers (include VM public IP/domain in prod) |
| `RATE_LIMIT_ENABLED` | No | `true` | Enables auth route sliding-window rate limiting |
| `VITE_API_BASE_URL` | No | `/` | Frontend build-time API base URL (`/` for Nginx same-origin proxy) |
| `FRONTEND_PORT` | No | `80` | Host port mapped to Nginx container port `80` |
| `BACKEND_PORT` | No | `8000` | Host port mapped to FastAPI container port `8000` |
| `DOCKER_USERNAME` | CI/Prod | `autoinspect` | Docker Hub username/namespace for image tags |
| `IMAGE_TAG` | Prod | `latest` | Docker image tag to pull (`latest` or Git commit SHA) |

---

## 8. Testing Instructions (Without Docker)

### Frontend Tests & Build (`code of UI/`)
```bash
cd "code of UI"
npm ci
npx tsc --noEmit
npm test
npm run build
```
- Runs 55 unit & multi-tenant isolation tests via Node.js test runner (`tests/*.mjs`).

### Backend Tests (`code of UI/backend/`)
```bash
cd "code of UI/backend"
pip install -r requirements.txt
# Run security hardening suite (13 tests, uses FastAPI TestClient & mocked DB)
TESTING=1 DATABASE_URL="postgresql+psycopg://ci:ci@127.0.0.1:5432/test" JWT_SECRET_KEY="ci-test-only-jwt-secret-key-at-least-32-chars" python -m unittest test_security_hardening.py -v
# Run backend regression suite (5 offline tests pass; 5 live DB tests skip if DB unreachable)
TESTING=1 DATABASE_URL="postgresql+psycopg://ci:ci@127.0.0.1:5432/test" JWT_SECRET_KEY="ci-test-only-jwt-secret-key-at-least-32-chars" python -m unittest test_backend.py -v
```

---

## 9. CI/CD Pipeline Architecture & GitHub Actions

The workflow in [`.github/workflows/ci-cd.yml`](.github/workflows/ci-cd.yml) runs on every `push` and `pull_request` targeting `main`:

```text
Push / PR to main
  ├──► [1] backend-ci  (Python 3.13, pip install, import check, unittest suites)
  ├──► [2] frontend-ci (Node 22, npm ci, tsc --noEmit, npm test, vite build)
  │
  ▼ (only if both [1] and [2] succeed)
  ├──► [3] docker-build-and-push
  │        - Validates docker-compose.yml
  │        - Builds backend & frontend Docker images
  │        - On push to main ONLY: logs into Docker Hub & pushes:
  │            • <DOCKER_USERNAME>/autoinspect-backend:latest & :<git-sha>
  │            • <DOCKER_USERNAME>/autoinspect-frontend:latest & :<git-sha>
  │
  ▼ (only on push to main AND when repository variable ENABLE_CD == 'true')
  └──► [4] deploy-ubuntu-vm
           - Validates required secrets (fails fast if missing)
           - Copies docker-compose.yml & writes chmod-600 .env securely over SSH
           - Pulls new images & restarts containers via Docker Compose
           - Polls http://127.0.0.1:8000/health, /nginx-health, and /api/health
           - Fails loudly if any health check fails
```

---

## 10. Docker Hub & Deployment Secrets Setup

### Required GitHub Repository Secrets (`Settings -> Secrets and variables -> Actions -> Secrets`)

| Secret | Used By | Purpose |
|---|---|---|
| `DOCKER_USERNAME` | CI & CD | Docker Hub username owning `autoinspect-backend` and `autoinspect-frontend` |
| `DOCKER_PASSWORD` | CI & CD | Docker Hub Personal Access Token (recommended over account password) |
| `DEPLOY_HOST` | CD | Public IP or hostname of the Ubuntu VM |
| `DEPLOY_USER` | CD | SSH username on the Ubuntu VM (e.g., `ubuntu`) |
| `DEPLOY_SSH_KEY` | CD | Private SSH key matching `~/.ssh/authorized_keys` on the VM |
| `DEPLOY_PORT` | CD (optional) | SSH port (defaults to `22` if omitted) |
| `DATABASE_URL` | CD | Production Supabase PostgreSQL connection string |
| `DB_DISABLE_PREPARED_STATEMENTS` | CD (optional) | `true` or `false` (defaults to `false`) |
| `JWT_SECRET_KEY` | CD | Production 32+ char JWT signing secret |
| `CORS_ORIGINS` | CD (optional) | Comma-separated production origins (e.g., `http://<VM_IP>`) |
| `ALLOWED_HOSTS` | CD (optional) | Comma-separated trusted hosts (e.g., `<VM_IP>,localhost,127.0.0.1,backend`) |

### Required GitHub Repository Variables (`Settings -> Secrets and variables -> Actions -> Variables`)

| Variable | Default | Purpose |
|---|---|---|
| `ENABLE_CD` | unset (`false`) | Set to `true` only after provisioning the Ubuntu VM and configuring all CD secrets above |
| `DEPLOY_PATH` | `/opt/autoinspect` | Target directory on the Ubuntu VM |

---

## 11. Ubuntu VM Deployment Instructions

1. **Provision an Ubuntu 22.04 / 24.04 VM** (e.g., AWS EC2 `t2.small` / `t3.small` or Azure/GCP VM) and open firewall/security-group ports **TCP 22 (SSH)** and **TCP 80 (HTTP)**.
2. **Bootstrap Docker on the VM** by running [`deploy/setup-ubuntu-vm.sh`](deploy/setup-ubuntu-vm.sh):
   ```bash
   chmod +x deploy/setup-ubuntu-vm.sh
   ./deploy/setup-ubuntu-vm.sh
   ```
3. **Create the Docker Hub repositories** (`<DOCKER_USERNAME>/autoinspect-backend` and `<DOCKER_USERNAME>/autoinspect-frontend`) on [Docker Hub](https://hub.docker.com/).
4. **Add all GitHub Secrets** listed in Section 10, and set repository variable `ENABLE_CD=true`.
5. **Push to `main`** to trigger the end-to-end CI -> Docker Hub -> Ubuntu VM deployment pipeline.
