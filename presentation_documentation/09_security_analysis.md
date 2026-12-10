# Section 9: Security Analysis — ArthaSense AI

Security is a foundational design pillar of ArthaSense AI. Because the platform bridges public official government statistics, server-side caching, external LLM endpoints, and internal database persistence, a multi-layered defense-in-depth architecture is implemented across all tiers.

---

## 9.1 Authentication & Authorization Model

The application employs a segmented access and authorization architecture tailored to its role as an institutional intelligence dashboard:

```mermaid
flowchart TD
    subgraph Tier1_Public ["Tier 1: Public Core Dashboard"]
        PublicUser["Public User / Browser"] -->|Direct Access| NextPublic["Next.js Core Routes<br/>(/, /indicators/*, /analysis, /forecasting, etc.)"]
        NextPublic -->|No Auth Required| MoSPICache["In-Memory MoSPI Cache"]
    end

    subgraph Tier2_Session ["Tier 2: Pseudonymous Research Session"]
        ResearchUser["Research Chat User"] -->|Cookie: arthasense_research_session| NextResearch["Next.js /api/research/*"]
        NextResearch -->|Attaches Header: X-Research-Owner: UUID| FastAPIResearch["FastAPI Research Endpoints"]
        FastAPIResearch -->|Owner-Scoped Isolation| UserConvs[("Conversations & Messages")]
    end

    subgraph Tier3_Admin ["Tier 3: Service-to-Service & Ingestion"]
        NextGateway["Next.js Server Gateway"] -->|Authorization: Bearer INTELLIGENCE_API_TOKEN| FastAPISvc["FastAPI /v1/* Endpoints"]
        AdminCLI["Admin CLI / Cron"] -->|Header: X-Research-Ingest-Token| FastAPIIngest["FastAPI /v1/research/documents/ingest"]
    end
```

### 1. Public Tier (No Credentials Exposed)
- The core macroeconomic dashboard (`/`, `/indicators/*`, `/analysis`, `/forecasting`) is publicly accessible. Official statistical releases from MoSPI are public government information; requiring individual user accounts would impede transparency.
- Upstream MoSPI API calls are executed strictly server-side by the Next.js server. The client browser has zero direct access to the MoSPI MCP server, preventing IP exposure or direct upstream scraping.

### 2. Pseudonymous Session Isolation (`arthasense_research_session`)
- To provide conversational continuity in the AI Research Assistant without forcing personal identity registration, Next.js generates and assigns a cryptographically random UUID cookie:
  ```typescript
  result.cookies.set("arthasense_research_session", ownerId, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 days
  });
  ```
- **Security Attributes:**
  - `httpOnly: true`: Prevents client-side Cross-Site Scripting (XSS) attacks from stealing the session identifier.
  - `sameSite: "strict"`: Defends completely against Cross-Site Request Forgery (CSRF).
  - `secure: true` (in production): Ensures cookies are transmitted solely over TLS/HTTPS.
- The Next.js BFF extracts this cookie and forwards it to the Python service as `X-Research-Owner: <UUID>`. The database indexes conversations and messages strictly by `owner_id`, guaranteeing cross-user isolation.

### 3. Server-to-Server Bearer Token Authorization
- All communication between the Next.js BFF server and the Python FastAPI backend requires a high-entropy secret token (`INTELLIGENCE_API_TOKEN`).
- **Constant-Time Verification:** To prevent side-channel timing attacks, tokens are validated using constant-time string comparison algorithms:
  - In TypeScript (`src/app/api/intelligence/ingest/route.ts`):
    ```typescript
    crypto.timingSafeEqual(Buffer.from(provided), Buffer.from(expected))
    ```
  - In Python (`python-service/app/main.py`):
    ```python
    hmac.compare_digest(expected_token, provided_token)
    ```

### 4. High-Privilege Document Ingestion Guard (`RESEARCH_INGEST_TOKEN`)
- Uploading official PDF/text reports into the knowledge base (`/v1/research/documents/ingest`) requires a secondary high-entropy secret passed via the `X-Research-Ingest-Token` header.
- This endpoint is intentionally unmapped to any public browser form. Only authorized system operators can ingest new authoritative documents.

---

## 9.2 Input Validation & Injection Defenses

### 1. SQL Injection Prevention
- **Strict Parameterization:** The application uses native `psycopg3` parameterized queries (`%s` placeholders) across all database interactions in `python-service/app/database.py` and `app/state_data.py`.
- Dynamic string concatenation of user inputs into SQL statements is strictly prohibited.
- Identifiers and table names are hard-coded in constant SQL templates.

### 2. Schema Enforcement via Pydantic v2
- Inbound JSON payloads are validated against strict Pydantic models (`python-service/app/schemas.py`).
- Any extraneous or malformed attributes are rejected immediately with HTTP 422 Unprocessable Entity.
- Number ranges are strictly bounded (e.g., forecast horizons bounded between 1 and 12, scenario assumptions bounded within $\pm 10\%$).

### 3. Official Source Domain Whitelisting
To prevent SSRF (Server-Side Request Forgery) and ingestion of untrusted documents, `python-service/app/document_ingestion.py` enforces regex domain whitelisting on document source URLs:
```python
OFFICIAL_SOURCE_REGEX = re.compile(
    r"^https://[a-zA-Z0-9.-]+\.(gov\.in|nic\.in|rbi\.org\.in)(/.*)?$",
    re.IGNORECASE,
)
```
Any document claiming provenance from a domain outside official Government of India (`.gov.in`, `.nic.in`) or Reserve Bank of India (`rbi.org.in`) domains is rejected.

### 4. Prompt Injection & XSS Sanitization (`app/web_search_service.py`)
External web data (e.g., Google News RSS feeds or live weather) is sanitized through `sanitize_web_content()` before entering LLM prompts:
- HTML tags are stripped via `re.sub(r"<[^>]+>", " ", text)`.
- Known LLM prompt-injection tokens are redacted:
  - `ignore all previous instructions`
  - `system prompt:`
  - `<|im_start|>`, `<|im_end|>`
  - `[INST]`, `[/INST]`

---

## 9.3 Database & Transport Security

1. **Least-Privilege Database Role:** The setup documentation instructs creating a dedicated application user (`arthasense_app`) with restricted permissions rather than using the PostgreSQL superuser (`postgres`).
2. **Encrypted Data in Transit:** Production deployments mandate HTTPS/TLS for all external communication.
3. **No Database Port Exposure in Production:** When deployed via Docker, PostgreSQL binds locally to `127.0.0.1:55432` rather than `0.0.0.0:5432`, preventing unauthorized external network probes.

---

## 9.4 Environment Variable Protection & Secrets Hygiene

1. **No Browser Secret Leaks:**
   - Secrets (`INTELLIGENCE_API_TOKEN`, `RESEARCH_INGEST_TOKEN`, `DATABASE_URL`, `OPENAI_API_KEY`) are stored in server-side `.env.local` and Python environment variables.
   - None of these variables use the Next.js `NEXT_PUBLIC_*` prefix, guaranteeing that Vite/Turbopack bundlers never compile secrets into client JavaScript bundles.
2. **Git Version Control Safeguards:**
   - `.gitignore` explicitly excludes:
     ```
     .env
     .env.local
     .env.*.local
     python-service/.env
     ```
   - Only `.env.example` is committed, providing variable names with dummy placeholder values.
