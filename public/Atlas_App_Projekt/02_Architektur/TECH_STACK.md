# Atlas — Tech-Stack-Entscheidungen

Für jede Schicht: **gewählte Technologie + Alternative + Begründung**. Damit später nachvollziehbar ist, warum die Entscheidung so fiel.

---

## 1. Frontend (Mobile App)

| Aspekt | Wahl | Alternative | Begründung |
|---|---|---|---|
| **Framework** | React Native (Expo SDK 51) | Flutter, Native iOS+Android | Shared Codebase, JS-Ökosystem, schnelle Iteration, Expo macht Build/Deploy einfach |
| **Sprache** | TypeScript 5 | JavaScript | Typsicherheit, IDE-Auto-Complete, weniger Runtime-Bugs |
| **State** | Zustand 4 (Store) + React Query (Server-State) | Redux Toolkit, MobX | Zustand viel weniger Boilerplate, React Query macht API-Cache trivial |
| **Navigation** | React Navigation 6 (Stack + Tabs) | Expo Router | Reife Library, große Community |
| **Form-Inputs** | react-hook-form + zod | Formik | Performance (uncontrolled by default), zod-Validation |
| **Charts** | Victory Native XL | react-native-svg-charts | Aktiv gepflegt, Performance, React-Native-Reanimated-basiert |
| **Animationen** | React Native Reanimated 3 + Lottie | Animated-API | 60fps native, declarative |
| **Video** | expo-camera + expo-av | react-native-video | Expo-managed, plattformübergreifend |
| **Build/Deploy** | EAS Build + EAS Submit | Bare Workflow + Fastlane | Managed-CI, kein eigener Mac-Server für iOS-Build |

## 2. Backend (API)

| Aspekt | Wahl | Alternative | Begründung |
|---|---|---|---|
| **Framework** | FastAPI 0.115+ | Django, Flask | Async-First, Pydantic, OpenAPI-Auto-Doc, Performance |
| **Sprache** | Python 3.12 | TypeScript (Node) | KI-Libraries (MediaPipe, OpenCV) sind Python-First; Backend-Team-Skills |
| **ORM** | SQLAlchemy 2.0 (async, Mapped-Style) | Tortoise, Prisma-Python | Mature, transparent SQL, breite DB-Unterstützung |
| **Validation** | Pydantic v2 | marshmallow | FastAPI-Native, schneller dank Rust-Core |
| **Auth** | Supabase Auth (JWT) | Auth0, Firebase Auth | Bereits Teil von Supabase-Stack, OAuth-Apple/Google out-of-the-box |
| **Background Jobs** | Celery 5 + Redis Broker | RQ, Dramatiq | Form-Check ist Background-Task, Celery ist Industriestandard |
| **Tests** | pytest + httpx + pytest-asyncio | unittest | De-Facto-Standard, async-Support |
| **Code-Quality** | ruff + mypy + black | flake8+pylint | ruff ist 100x schneller, mypy für Typchecks |

## 3. Datenbank

| Aspekt | Wahl | Alternative | Begründung |
|---|---|---|---|
| **DB** | PostgreSQL 15 (via Supabase) | MySQL, MongoDB | Mature, JSONB für flexible Schemas, ACID, RLS |
| **Vector-Search** | pgvector (HNSW Index) | Pinecone, Weaviate | In gleicher DB → ein Backup, eine Transaction, keine zusätzliche Infra |
| **Migration-Tool** | Alembic | Drizzle (für Node) | SQLAlchemy-natives Tool |
| **Cache** | Redis 7 (Upstash Serverless) | Memcached, Hazelcast | Persistent, Pub-Sub, Free-Tier reicht für V1 |
| **Object Storage** | Supabase Storage (S3-API) | AWS S3, Cloudflare R2 | Bereits Teil des Supabase-Setups, weniger Konten |

## 4. KI-Stack

| Aspekt | Wahl | Alternative | Begründung |
|---|---|---|---|
| **Chat-LLM** | Claude Sonnet 4 (Anthropic) | GPT-4o, Gemini Pro | Beste Reasoning-Qualität für Coaching-Kontext, Prompt-Caching = günstig |
| **Schnelle LLM-Tasks** | Claude Haiku 4.5 (Auto-Beschreibung) | GPT-4o-mini | $0.80/M input, sehr schnell, ausreichend für Übungs-Klassifizierung |
| **Pose-Estimation** | MediaPipe Pose (Google) | OpenPose, MoveNet | 33 Landmarks, CPU-fähig, 30fps auf Mobile + Server |
| **Embeddings** | OpenAI text-embedding-3-small (1536d) | Voyage, Cohere | Bewährt, günstig ($0.02/M tokens), gute Multilingual |
| **Vector-Lib** | pgvector | FAISS | DB-integriert (siehe oben) |

## 5. Infrastruktur

| Aspekt | Wahl | Alternative | Begründung |
|---|---|---|---|
| **API-Hosting** | Google Cloud Run | AWS Fargate, Fly.io | Auto-Scale 0→N, pay-per-use, Container-Native |
| **DB-Hosting** | Supabase Managed (eu-central) | Self-host, AWS RDS | Managed, integriertes Auth + Storage + Functions |
| **Cache-Hosting** | Upstash Serverless Redis | AWS ElastiCache | Pay-per-request, Free-Tier reicht für V1 |
| **CDN** | Cloudflare | AWS CloudFront | Bessere Free-Tier, einfaches Setup |
| **CI/CD** | GitHub Actions | GitLab CI, CircleCI | Mit Repo am gleichen Ort, kostenlos |
| **Monitoring** | Sentry + Cloud Run Metrics | Datadog, New Relic | Sentry kostenlos bis 5k errors/month |
| **Analytics** | PostHog (self-hosted optional) | Mixpanel, Amplitude | DSGVO-konform self-hostbar |
| **Push** | Firebase Cloud Messaging | OneSignal | Free, plattformübergreifend |

## 6. Externe Services (Bezahlt)

| Service | Zweck | Kosten-Schätzung |
|---|---|---|
| **Anthropic API** | Coaching-Chat + Form-Feedback | $5–$15 / User / Monat (mit Caching) |
| **OpenAI Embeddings** | Wissens-Vektoren | $0.20 / User / Monat |
| **Supabase Pro** | DB + Auth + Storage | $25 / Monat (bis 100k MAU) |
| **Cloud Run** | API + Vision-Service | $10–$50 / Monat (bei 1k DAU) |
| **EAS Build** | iOS + Android Builds | $99 / Monat (Production-Tier) |
| **Apple Dev Program** | App Store | $99 / Jahr |
| **Google Play Console** | Play Store | $25 einmalig |
| **Domain + DNS** | atlas.app | $20 / Jahr |
| **Sentry** | Error-Monitoring | $0 (Free-Tier ≤5k errors/mo) |

**Geschätzte Monatskosten bei 1.000 aktiven Usern**: ~$200–$400 / Monat

## 7. Development-Tools

| Tool | Zweck |
|---|---|
| **VS Code** | Editor (Frontend + Backend) |
| **Enterprise Architect** | UML-Modellierung + Code-Gen |
| **Postman / Bruno** | API-Testing |
| **DBeaver** | DB-GUI |
| **Figma** | UI-Mockups, Design-System |
| **Excalidraw** | Whiteboard / Quick-Diagrams |
| **Linear** | Ticket-Tracking |
| **Notion / Confluence** | Wissens-DB / Docs |
| **GitHub** | Version Control + CI/CD |
| **Sentry** | Error-Tracking |

## 8. Sprachen-Verteilung im Repo

```
Backend (Python):         ~70% LoC (FastAPI, SQLAlchemy, Pydantic, Celery, Pytest)
Frontend (TypeScript):    ~25% LoC (React Native, Zustand, React Query)
SQL (Schema + Migrations): ~3%
Config (YAML/TOML/JSON):  ~2%
```
