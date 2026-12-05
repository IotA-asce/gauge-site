'use strict';

window.GAUGE_SEARCH_INDEX = [
  {
    title: 'Overview & Live Ledger Workbench',
    section: 'Product',
    href: 'index.html',
    keywords: 'home overview deployed agents harness spend manager actions telemetry',
    summary: 'Two telemetry surfaces, interactive ledger workbench, and field optimization results.'
  },
  {
    title: '5-Minute Self-Hosted Quickstart',
    section: 'Quickstart',
    href: 'quickstart.html',
    keywords: 'docker compose deploy prepare.py caddy tls readyz tokens.json pilot fixture',
    summary: 'Boot PostgreSQL 17, Caddy TLS proxy, and collector with one script on localhost.'
  },
  {
    title: 'Install Python SDK & Send Fixture',
    section: 'Quickstart',
    href: 'quickstart.html#first-telemetry',
    keywords: 'venv-pilot pip install sdks/python send_fixture.py GAUGE_INGEST_KEY',
    summary: 'Verify metadata-only ingestion using examples/document-extraction/send_fixture.py.'
  },
  {
    title: 'Two-Week Design Partner Milestones',
    section: 'Quickstart',
    href: 'quickstart.html#milestones',
    keywords: 'design partner pilot brief evaluation milestones day 1 week 1 week 2',
    summary: 'Day 1 privacy health, >= 80% attribution baseline, and 1 closed UTC optimization action.'
  },
  {
    title: 'Field Case Study: -46% & -80.3% Unit Cost Reductions',
    section: 'Guides',
    href: 'guides.html#case-study',
    keywords: 'deepseek openrouter wafer us prompt prefix cache output schema tightening p95 latency',
    summary: 'Verified Dec 4 experiments on n=8 pairs with $0.002334532 matched receipts and $0 divergence.'
  },
  {
    title: 'Experiment 1: Stabilizing Prompt Prefix Ordering',
    section: 'Guides',
    href: 'guides.html#case-study',
    keywords: 'prefix cache 82.73% 94.6% steady state 45.995% volatile header',
    summary: 'Move volatile fields below static instructions to reach 94.6% steady-state cache reads.'
  },
  {
    title: 'Experiment 2: Output-Schema Tightening',
    section: 'Guides',
    href: 'guides.html#case-study',
    keywords: 'output tokens -89.7% compact json 80.297% p95 latency -52.3%',
    summary: 'Strip unconsumed JSON prose to cut unit cost by 80.30% and p95 latency by 52.3%.'
  },
  {
    title: 'Manager Optimization & Closed UTC Windows (ADR 0003)',
    section: 'Guides',
    href: 'guides.html#manager-optimization',
    keywords: 'planned in_progress complete and measure after_through utc closed receipt coverage',
    summary: 'Compare non-overlapping closed UTC dates with complete matched receipts and workload denominators.'
  },
  {
    title: 'Guided Tours & Honest Verification Matrix',
    section: 'Guides',
    href: 'guides.html#tours',
    keywords: 'tours synthetic demo fixture ci verified roadmap verification matrix',
    summary: 'Three 5-minute interactive sandbox tours plus exact scope of proven vs roadmap items.'
  },
  {
    title: 'Architecture & Accepted Decisions (ADRs 0001–0003)',
    section: 'Docs',
    href: 'docs/index.html',
    keywords: 'architecture adr 0001 0002 0003 two surfaces postgresql mermaid',
    summary: 'System data flow from deployed SDKs and developer harnesses into tenant-scoped PostgreSQL.'
  },
  {
    title: 'Polyglot SDKs (8 Languages)',
    section: 'Docs · SDKs',
    href: 'docs/sdks.html',
    keywords: 'python fastapi django flask node express fastify go chi dotnet 10 jvm spring kotlin ruby rack php slim rust axum',
    summary: 'Minimal middleware and execution examples across Python, Node/TS, Go, .NET 10, JVM, Ruby, PHP, Rust.'
  },
  {
    title: 'Telemetry Batch v1 Contract',
    section: 'Docs · SDKs',
    href: 'docs/sdks.html#contract',
    keywords: 'telemetry-v1 schema 100 events 256 kib idempotency deduplication 4 token buckets null vs 0',
    summary: '4 input/output token semantics, W3C trace correlation, HTTP outcome mapping, and retry queue.'
  },
  {
    title: 'Employee Coding Harnesses (Claude, Codex, Antigravity)',
    section: 'Docs · Harnesses',
    href: 'docs/harnesses.html',
    keywords: 'claude code codex cli antigravity plugin otlp posttooluse sync hooks keychain',
    summary: 'Zero-prompt attribution via redacted OTLP loopback launchers and native Antigravity Keychain plugin.'
  },
  {
    title: 'Shadow Activity Evaluation & Laya Scorecard',
    section: 'Docs · Harnesses',
    href: 'docs/harnesses.html#shadow-evaluation',
    keywords: 'laya int4 onnx simple rules 36 labeled turns 83 matched openrouter receipts $0.023712528 nov 29',
    summary: 'Compare simple rules (91.7%, 0 wrong) vs self-hosted INT4 Laya (58.3%) on the fixed Nov 29 sample.'
  },
  {
    title: 'Privacy Boundary & Tenant Isolation (ADR 0002)',
    section: 'Docs · Privacy',
    href: 'docs/privacy.html',
    keywords: 'prompt_logging false sha256 ingest read manage tenant isolation fail closed otlp',
    summary: 'Credential-derived tenant scoping, three role keys, and local rejection of unredacted prompt markers.'
  },
  {
    title: 'Collector CLI, REST API & Billing Reconciliation',
    section: 'Docs · API',
    href: 'docs/api.html',
    keywords: 'collector migrate keygen import-rates replace-budgets openrouter billing alert resend csv reconcile',
    summary: 'Operator commands, rate cards, /api/v1/* endpoints, OpenRouter receipt matching, and budgets.'
  },
  {
    title: 'Interactive Synthetic Sandbox',
    section: 'Live Demo',
    href: 'demo.html',
    keywords: 'offline dashboard synthetic data rec-1042 rec-1048 rec-1054 simulator audit log',
    summary: 'Full offline dashboard in your browser with simulated projects, token buckets, and replay gates.'
  }
];
