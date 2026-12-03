# Full-Stack Sales, Pipeline & Partner Commission CRM

An enterprise-style **CRM and Referral Partner Portal** built with **Django REST Framework** and **React + TypeScript (MUI & Recharts)** covering the end-to-end deal lifecycle:

> **Prospect -> Lead -> Qualification -> Opportunity -> Proposal -> Negotiation -> Won -> Payment -> Partner Commission**

> **Portfolio Case Study:** [Production Deployments & Platforms — Sharmila's Portfolio](https://sharmi262005.github.io/Sharmi-portfolio/#project-5)

---

## Key Capabilities

- **Lead & Pipeline Management:** Multi-stage Kanban pipeline, deal traceability (`Lead -> Opportunity -> Proposal -> Won -> Commission`), weighted forecasting, and opportunity aging.
- **Referral Partner Network:** Partner registration, referral submission/attribution, custom commission rules, payouts, and API-level tenant isolation (`get_queryset()` filtering per partner).
- **Role-Based Access Control (RBAC):** Distinct access rules for `SUPER_ADMIN`, Management, Sales Manager, Sales Executive, Finance, Partner Manager, and `REFERRAL_PARTNER`.
- **Immutable Audit Trail & Automation Engine:** `ThreadLocalUserMiddleware` + Django `pre_save` / `post_save` signals record field-level diffs (`old` vs `new` values) and trigger configurable `AutomationRule` workflows.
- **Executive Analytics & AI Assistant:** Recharts visualizations (revenue vs. forecast, pipeline by stage, lead sources, stage conversion) plus a query-backed CRM assistant widget.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| **Backend** | Python, Django, Django REST Framework, `SimpleJWT`, `django-filter`, `django-cors-headers`, `google-auth`, SQLite / PostgreSQL |
| **Frontend** | React 19, TypeScript, Vite 6, Material UI (`@mui/material`), React Router, Axios, Recharts |

---

## Repository Structure

```text
CRM/
├── backend/
│   ├── core/            # Django settings, URLs, ThreadLocalUserMiddleware
│   ├── users/           # Custom User model, JWT & Google OAuth login, RBAC permissions
│   ├── crm/             # Leads, Opportunities, Accounts, Contacts, Proposals, Analytics, Automation
│   ├── partners/        # Partner onboarding, referrals & isolated partner portal APIs
│   ├── commissions/     # Commission calculation & payout tracking
│   ├── audit/           # Immutable field-diff AuditLog
│   ├── support/         # Support tickets
│   ├── notifications/   # Notification templates & alerts
│   └── integrations/    # External integration hooks
└── frontend/
    └── src/
        ├── contexts/    # AuthContext (JWT session handling)
        ├── components/  # Layout, Sidebar, Chatbot widget
        └── pages/       # Dashboard, Leads, Pipeline, Opportunities, Partners, Commissions, AuditLogs, AutomationRules
```

---

## Core API Endpoints

| Endpoint | Methods | Purpose |
|---|---|---|
| `/api/v1/users/login/` | `POST` | Authenticate & issue JWT access/refresh tokens |
| `/api/v1/crm/leads/` | `GET, POST, PUT, DELETE` | Lead management & filtering |
| `/api/v1/crm/opportunities/` | `GET, POST, PUT, DELETE` | Opportunity & pipeline stage tracking |
| `/api/v1/crm/dashboard/` | `GET` | Aggregated pipeline, revenue & conversion metrics |
| `/api/v1/crm/chatbot/` | `POST` | Natural-language CRM query assistant |
| `/api/v1/crm/audit-logs/` | `GET` | Field-level audit history |
| `/api/v1/crm/automation-rules/` | `GET, POST, PATCH, DELETE` | Event-driven CRM automation rules |
| `/api/v1/partners/partners/` | `GET, POST` | Partner management |
| `/api/v1/partners/commissions/` | `GET` | Commission records & payouts |

---

## Local Setup

### 1. Backend (Django API)

```bash
cd backend
python -m venv venv
# Windows: venv\Scripts\activate | macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env  # Configure DJANGO_SECRET_KEY and optional SMTP settings
python manage.py migrate
python manage.py runserver
```

API runs at `http://127.0.0.1:8000` (Admin panel at `/admin/`).

### 2. Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
```

App runs at `http://localhost:3000`.
