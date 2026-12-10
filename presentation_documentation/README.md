# ArthaSense AI — Presentation & Technical Viva Documentation Suite

Welcome to the comprehensive technical documentation and defense preparation package for **ArthaSense AI** (AI-Powered Economic Intelligence & Decision Support Platform for India).

This directory contains 12 rigorous, code-verified markdown documents prepared for final-year project presentations, technical reviews, and external viva examinations. Every statement, formula, and architectural diagram is backed strictly by the actual implementation in the codebase.

---

## Documentation Index

| File | Document Title | Description & Core Topics |
|---|---|---|
| [01_project_overview.md](file:///e:/POME/Artha_Sense-AI/presentation_documentation/01_project_overview.md) | **Section 1: Project Overview** | Problem statement, motivation, objectives, proposed solution, target users, main features, and real-world economic applications. |
| [02_system_architecture.md](file:///e:/POME/Artha_Sense-AI/presentation_documentation/02_system_architecture.md) | **Section 2: Complete System Architecture** | Decoupled multi-tier architecture, Next.js 15 BFF layer, Python FastAPI intelligence service, PostgreSQL 18 persistence, AI/ML pipeline, and communication protocols. |
| [03_technology_stack.md](file:///e:/POME/Artha_Sense-AI/presentation_documentation/03_technology_stack.md) | **Section 3: Technology Stack** | Detailed breakdown of all 27 technologies, libraries, databases, and frameworks (What it is, Why it is used, Where it is used, and Specific responsibility). |
| [04_frontend_analysis.md](file:///e:/POME/Artha_Sense-AI/presentation_documentation/04_frontend_analysis.md) | **Section 4: Frontend Analysis** | Analysis of all 11 pages, UI component library, App Router navigation, `IndicatorDataProvider`, `SettingsProvider`, and accessibility standards. |
| [05_backend_analysis.md](file:///e:/POME/Artha_Sense-AI/presentation_documentation/05_backend_analysis.md) | **Section 5: Backend Analysis** | Next.js API route handlers, MoSPI MCP SSE client (`mcp-client.ts`), 6h TTL cache, FastAPI controllers, business logic services, dependency injection, and error handling. |
| [06_database_analysis.md](file:///e:/POME/Artha_Sense-AI/presentation_documentation/06_database_analysis.md) | **Section 6: Database Analysis & ER Diagram** | psycopg3 vs. SQLAlchemy architecture comparison, 8 versioned SQL migrations, table structures, constraints, composite indexes, and complete Mermaid ER diagram. |
| [07_ai_ml_analysis.md](file:///e:/POME/Artha_Sense-AI/presentation_documentation/07_ai_ml_analysis.md) | **Section 7: AI/ML Analysis** | Ground-truth audit of what was trained vs. what was not, 6 forecasting models, rolling-origin walk-forward validation, 4 anomaly detection algorithms, and grounded RAG verification. |
| [08_user_workflows.md](file:///e:/POME/Artha_Sense-AI/presentation_documentation/08_user_workflows.md) | **Section 8: Complete User Workflows** | End-to-end tracing of 5 major user operations with Mermaid sequence diagrams, exact filenames, and function calls. |
| [09_security_analysis.md](file:///e:/POME/Artha_Sense-AI/presentation_documentation/09_security_analysis.md) | **Section 9: Security Analysis** | Multi-tier defense-in-depth model, HttpOnly session cookies, constant-time Bearer token verification, domain whitelisting, and SQL injection prevention. |
| [10_deployment_guide.md](file:///e:/POME/Artha_Sense-AI/presentation_documentation/10_deployment_guide.md) | **Section 10: Deployment & Execution Guide** | Standalone zero-database vs. full platform deployment, Docker PostgreSQL container setup, Python venv, migration execution, and production build commands. |
| [11_project_status.md](file:///e:/POME/Artha_Sense-AI/presentation_documentation/11_project_status.md) | **Section 11: Project Status, Limitations & Gaps** | Strict audit of fully implemented vs. partially implemented vs. planned features, known technical boundaries, and future engineering roadmap. |
| [12_presentation_and_viva_guide.md](file:///e:/POME/Artha_Sense-AI/presentation_documentation/12_presentation_and_viva_guide.md) | **Section 12: Presentation & Technical Viva Guide** | 15-slide presentation structure with speaker script, 50 comprehensive technical viva Q&As, and 20 challenging questions from external evaluators with model answers. |

---

## Quick Reference: Core System Architecture

```
[ MoSPI MCP Server ] (https://mcp.mospi.gov.in/)
        │  (Server-Sent Events + JSON-RPC 2.0)
        ▼
[ Next.js 15 Server (Port 3000) ] ──── In-Memory 6h TTL Cache
   ├── Web UI (React 19, Tailwind CSS, Recharts, Framer Motion)
   ├── Indicator APIs (/api/gdp, /api/cpi, /api/wpi, /api/iip, /api/summary)
   └── Secure Internal BFF Gateway (Bearer Token & Session Cookies)
        │
        ▼  (HTTP REST with Bearer Token Authorization)
[ FastAPI Intelligence Service (Port 8000) ]
   ├── Econometric & ML Engine (ARIMA, SARIMA, Random Forest, XGBoost)
   ├── Anomaly Detection Engine (Z-Score, Isolation Forest, Seasonal Residuals)
   ├── Policy Shock Simulator (Empirical OLS Beta Elasticity Matrix)
   └── Grounded RAG Research Assistant (Cosine Scoring & Numeric Token Audit)
        │
        ▼  (psycopg3 Native Connection Pool)
[ PostgreSQL 18 Database (Port 55432 / 5432) ]
   ├── 8 Versioned Migrations (001_initial_schema.sql to 008_state_observation_refinements.sql)
   ├── Idempotent Economic Observations & Data Ingestion Logs
   ├── Model Registry, Walk-Forward Metrics & Forecasts
   ├── Anomaly Detection Records & Scenarios
   └── Document Chunks & Session-Scoped Research Conversations
```
