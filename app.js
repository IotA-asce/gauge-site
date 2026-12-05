'use strict';

(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ================================================================
     1. HOMEPAGE: 3-Mode Interactive Ledger Workbench
     ================================================================ */
  const provenanceBadge = $('#ledger-provenance-badge');
  const scenarioData = {
    'REC-1042': {
      title: 'Right-size document extraction',
      workflow: 'docs / extract · Synthetic Fixture',
      savings: '$420/mo',
      costDelta: '$0.143 -> $0.061 / run (-57.3%)',
      quality: '99.2% -> 99.0%',
      qualitySub: 'Within -0.5% floor',
      latency: '1,320 -> 980 ms',
      latencySub: '-25.8% p95',
      errors: '0.8% -> 0.9% (within +0.5% cap)',
      status: 'PASS · Canary 5% Ready',
      statusClass: 'good',
      noteClass: '',
      note: '1,240 schema-constrained replay cases pass field-level equivalence on compact-mini with frontier-large fallback.'
    },
    'REC-1048': {
      title: 'Cache support prompt prefix',
      workflow: 'support / resolve · Synthetic Fixture',
      savings: '$270/mo',
      costDelta: '$0.175 -> $0.112 / run (-36.0%)',
      quality: '98.6% -> 98.6%',
      qualitySub: 'Unchanged quality',
      latency: '1,620 -> 1,390 ms',
      latencySub: '-14.2% p95',
      errors: '1.4% -> 1.4% (unchanged)',
      status: 'PASS · Cache Prefix Validated',
      statusClass: 'good',
      noteClass: '',
      note: 'Reordering [instructions, request, history] stabilizes the cached prefix without altering model weights or output quality.'
    },
    'REC-1054': {
      title: 'Trim duplicated retrieval context',
      workflow: 'research / brief · Synthetic Fixture',
      savings: '$95/mo est.',
      costDelta: '$0.098 -> $0.071 / run (-27.6%)',
      quality: '97.7% -> 96.6%',
      qualitySub: '-1.1% · BELOW FLOOR',
      latency: '1,160 -> 940 ms',
      latencySub: '-19.0% p95',
      errors: '2.3% -> 3.4% (+1.1% · EXCEEDS CAP)',
      status: 'BLOCKED · Failed Quality Gate',
      statusClass: 'bad',
      noteClass: 'bad',
      note: 'Gate triggered: aggressive retrieval limit drops citations on longer cases. Gauge blocks rollout before production regression.'
    }
  };

  function renderScenario(id) {
    const out = $('#agent-scenario-output');
    const s = scenarioData[id];
    if (!out || !s) return;
    out.innerHTML = `
      <div class="wb-head">
        <div>
          <div class="wb-title">${s.title}</div>
          <div class="wb-sub">${s.workflow}</div>
        </div>
        <span class="status-tag ${s.statusClass}"><span class="status-dot"></span>${s.status}</span>
      </div>
      <div class="wb-metrics">
        <div class="wb-metric">
          <small>Estimated Impact</small>
          <strong>${s.savings}</strong>
          <span class="good">${s.costDelta}</span>
        </div>
        <div class="wb-metric">
          <small>Replay Quality</small>
          <strong>${s.quality}</strong>
          <span class="${s.statusClass === 'bad' ? 'bad' : 'good'}">${s.qualitySub}</span>
        </div>
        <div class="wb-metric">
          <small>p95 Latency</small>
          <strong>${s.latency}</strong>
          <span class="good">${s.latencySub}</span>
        </div>
      </div>
      <div class="wb-rows">
        <div class="wb-row"><span class="wb-row-k">Error budget check</span><span class="wb-row-v">${s.errors}</span></div>
        <div class="wb-row"><span class="wb-row-k">Provenance</span><span class="wb-row-v">Synthetic paired replay fixture</span></div>
      </div>
      <div class="wb-note ${s.noteClass}">${s.note}</div>
    `;
  }

  const harnessCohort = {
    all: {
      turns: '36 labeled turns',
      receipts: '83 receipts',
      spend: '$0.023712528',
      breakdown: [
        ['Simple Rules Classifier', '33 / 36 (91.7%) · $0 wrong ($0.001938042 abstained)'],
        ['Self-Hosted Laya (INT4)', '21 / 36 (58.3%) · 87,640 tokens ($0.008546784) wrong'],
        ['Prompt Text Logged', '0 / 36 turns (0%) · local redaction enforced']
      ],
      note: 'Fixed Nov 29, 2026 sample: 36 labeled turns and 83 matched OpenRouter receipts. Explicit labels remain authoritative.'
    },
    'claude-code': {
      turns: 'OTLP loopback',
      receipts: 'PostToolUse ops',
      spend: 'prompt_logging=false',
      breakdown: [
        ['Captured Signals', 'test-run, file-edit, search (paths stripped)'],
        ['Auth & Identity', 'Pseudonymous session ID via GAUGE_INGEST_KEY'],
        ['Safety Guardrail', 'Rejects batch on any unredacted prompt marker']
      ],
      note: 'Forces OTLP HTTP/JSON to an authenticated loopback receiver while stripping GAUGE_INGEST_KEY from child env.'
    },
    codex: {
      turns: 'codex.sse_event',
      receipts: 'Warmups skipped',
      spend: 'otel.log_user_prompt=false',
      breakdown: [
        ['Token Normalization', '4 buckets from response.completed'],
        ['Operation Projection', 'exec_command, apply_patch reduced locally'],
        ['Config Lock', 'Rejects -c otel.* overrides cleanly']
      ],
      note: 'Normalizes completed OpenAI Responses token buckets and skips websocket warmup pings without storing prompt text.'
    },
    antigravity: {
      turns: 'Native Hooks',
      receipts: 'fcntl.flock safe',
      spend: 'Keychain secret',
      breakdown: [
        ['Workspace Binding', 'Project slug or explicit __bau per directory'],
        ['Subagent Turns', 'SYSTEM_MESSAGE split; cross-midnight UTC preserved'],
        ['Zero Duplicates', 'Post-I/O ack state merge for concurrent runs']
      ],
      note: 'Zero per-session wrappers: install once via install.sh, store key in Keychain, and bind repositories.'
    }
  };

  function renderHarness(key) {
    const out = $('#harness-preview-output');
    const h = harnessCohort[key];
    if (!out || !h) return;
    out.innerHTML = `
      <div class="wb-metrics">
        <div class="wb-metric"><small>Capture Unit</small><strong>${h.turns}</strong></div>
        <div class="wb-metric"><small>Verification</small><strong>${h.receipts}</strong></div>
        <div class="wb-metric"><small>Guardrail / Spend</small><strong>${h.spend}</strong></div>
      </div>
      <div class="wb-rows">
        ${h.breakdown
          .map(([k, v]) => `<div class="wb-row"><span class="wb-row-k">${k}</span><span class="wb-row-v">${v}</span></div>`)
          .join('')}
      </div>
      <div class="wb-note">${h.note}</div>
    `;
  }

  function renderActionPreview(mode) {
    const out = $('#action-preview-output');
    if (!out) return;
    const complete = mode === 'complete';
    out.innerHTML = `
      <div class="wb-head">
        <div>
          <div class="wb-title">Action: Enable Prefix Cache on Extraction (Synthetic)</div>
          <div class="wb-sub">Synthetic Closed UTC Windows: Nov 10–16 vs. Nov 18–24</div>
        </div>
        <span class="status-tag ${complete ? 'good' : 'warn'}"><span class="status-dot"></span>${complete ? 'Synthetic Example · Eligible' : 'Synthetic Example · Held'}</span>
      </div>
      <div class="wb-metrics">
        <div class="wb-metric">
          <small>Receipt Coverage</small>
          <strong>${complete ? '100% (412/412)' : '72% (297/412)'}</strong>
          <span class="${complete ? 'good' : 'bad'}">${complete ? 'Eligible for comparison' : 'Waiting for receipts'}</span>
        </div>
        <div class="wb-metric">
          <small>Observed Spend Delta</small>
          <strong>${complete ? '-$184.20' : 'Suppressed'}</strong>
          <span>${complete ? 'At after volume: -$201.40' : 'ADR 0003 blocks unverified claim'}</span>
        </div>
        <div class="wb-metric">
          <small>KPI &amp; Quality</small>
          <strong>99.4% OK</strong>
          <span class="good">+0.1% vs baseline · p95 -19%</span>
        </div>
      </div>
      <div class="wb-note ${complete ? '' : 'warn'}">
        ${complete
          ? 'Both non-overlapping closed UTC windows hold positive denominators and 100% matched provider receipts. Safe to report net savings.'
          : 'ADR 0003 invariant: when matched provider receipt coverage is incomplete, Gauge withholds verified savings claims until late receipts settle.'}
      </div>
    `;
  }

  const modeTabs = $$('[data-mode]');
  if (modeTabs.length > 0) {
    modeTabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.mode;
        modeTabs.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', String(active));
        });
        $$('.tab-pane').forEach((p) => p.classList.toggle('active', p.id === `pane-${mode}`));
        if (provenanceBadge) {
          if (mode === 'agents') {
            provenanceBadge.innerHTML = '<span class="status-dot"></span>Synthetic Demo Fixture';
            provenanceBadge.className = 'status-tag warn';
          } else if (mode === 'harnesses') {
            provenanceBadge.innerHTML = '<span class="status-dot"></span>Fixed Nov 29 Pilot Sample';
            provenanceBadge.className = 'status-tag good';
          } else {
            provenanceBadge.innerHTML = '<span class="status-dot"></span>Synthetic ADR 0003 Example';
            provenanceBadge.className = 'status-tag warn';
          }
        }
      });
    });

    $$('#scenario-pills .filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        $$('#scenario-pills .filter-btn').forEach((b) => b.classList.toggle('active', b === btn));
        renderScenario(btn.dataset.scenario);
      });
    });

    $$('#harness-pills .filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        $$('#harness-pills .filter-btn').forEach((b) => b.classList.toggle('active', b === btn));
        renderHarness(btn.dataset.harness);
      });
    });

    $$('#receipt-pills .filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        $$('#receipt-pills .filter-btn').forEach((b) => b.classList.toggle('active', b === btn));
        renderActionPreview(btn.dataset.coverage);
      });
    });

    renderScenario('REC-1042');
    renderHarness('all');
    renderActionPreview('complete');
  }

  /* ================================================================
     2. DOCS / SDKs: 8-Language Polyglot Switcher
     ================================================================ */
  const sdkCodeEl = $('#sdk-code-content');
  if (sdkCodeEl) {
    const snippets = {
      python: {
        framework: 'FastAPI / Starlette ASGI, Flask WSGI, Django 5.2, plus optional SQLite durable spool',
        path: 'sdks/python/README.md',
        code: `import os
from gauge_finops import Client, Instrument, normalize_openai_usage

gauge = Client(
    endpoint="https://your-gauge-host/v1/telemetry",
    project="documents",
    environment="production",
    api_key=os.environ["GAUGE_INGEST_KEY"],
)
fields = Instrument("document.fields.extracted", "counter", "1")

run = gauge.execution("extract")
run.usage(
    provider="openai",
    model="example-model",
    tokens=normalize_openai_usage(response.usage.model_dump(), api="responses"),
    status="success",
)
run.measure(fields, 7)
run.finish("success")
while gauge.pending:
    gauge.flush()`
      },
      node: {
        framework: 'Express 4/5 & Fastify 5 with ESM, CommonJS, and full TypeScript types',
        path: 'sdks/javascript/README.md',
        code: `import { Client, instrument, normalizeAnthropicUsage } from 'gauge-finops';

const gauge = new Client({
  endpoint: 'https://your-gauge-host/v1/telemetry',
  project: 'documents',
  environment: 'production',
  apiKey: process.env.GAUGE_INGEST_KEY,
});
const fields = instrument('document.fields.extracted', 'counter', '1');
const run = gauge.execution('extract');

run.usage({
  provider: 'anthropic',
  model: message.model,
  provider_request_id: message.id,
  tokens: normalizeAnthropicUsage(message.usage),
  status: 'success',
});
run.measure(fields, 7);
run.finish('success');
while (gauge.pending) await gauge.flush();`
      },
      go: {
        framework: 'net/http & chi v5 middleware · Go 1.25+',
        path: 'sdks/go/README.md',
        code: `sdk, err := gauge.New(gauge.Config{
    Endpoint:    "https://your-gauge-host/v1/telemetry",
    Project:     "documents",
    Environment: "production",
    APIKey:      os.Getenv("GAUGE_INGEST_KEY"),
})
middleware, err := gauge.HTTPMiddleware(sdk, "documents.http")
handler := middleware(mux)

// Inside HTTP handler:
tokens, err := gauge.NormalizeOpenAIUsage(rawUsage, "responses")
exec := gauge.FromRequest(request)
_, err = exec.Usage(gauge.Usage{
    Provider:   "openai",
    Model:      "example-model",
    TokenUsage: tokens,
    Status:     gauge.Success,
})`
      },
      dotnet: {
        framework: 'ASP.NET Core middleware & minimal APIs · .NET 10',
        path: 'sdks/dotnet/README.md',
        code: `var sdk = new GaugeClient(new ClientOptions
{
    Endpoint = new Uri("https://your-gauge-host/v1/telemetry"),
    Project = "documents",
    Environment = "production",
    ApiKey = Environment.GetEnvironmentVariable("GAUGE_INGEST_KEY")
});
var extracted = new Instrument("document.fields.extracted", MetricKind.Counter, "{field}");

app.UseGauge(sdk, "documents.http");
app.MapPost("/extract", (HttpContext ctx) =>
{
    ctx.GetGaugeExecution()?.Measure(extracted, 7);
    return Results.NoContent();
});`
      },
      jvm: {
        framework: 'Java 17+ & Kotlin with Spring Boot MVC (Jakarta Servlet 6+)',
        path: 'sdks/jvm/README.md',
        code: `@Bean
GaugeServletFilter gaugeFilter(GaugeClient sdk) {
    return new GaugeServletFilter(sdk, "documents.http");
}

// Kotlin execution API:
val run = sdk.start("extract")
run.measure(Execution.Instrument("document.fields.extracted", Execution.MetricKind.COUNTER, "{field}"), 7.0)
run.finish(Execution.Outcome.SUCCESS)`
      },
      ruby: {
        framework: 'Rack 3 middleware & standalone execution client · Ruby 3.1+',
        path: 'sdks/ruby/README.md',
        code: `gauge = GaugeFinOps::Client.new(
  endpoint: "https://your-gauge-host/v1/telemetry",
  project: "documents",
  environment: "production",
  api_key: ENV.fetch("GAUGE_INGEST_KEY")
)
app = GaugeFinOps::RackMiddleware.new(app, client: gauge, workflow: "documents.http")`
      },
      php: {
        framework: 'PSR-15 middleware (verified on Slim 4) · PHP 8.3+',
        path: 'sdks/php/README.md',
        code: `$gauge = new Client(
    endpoint: 'https://your-gauge-host/v1/telemetry',
    project: 'documents',
    environment: 'production',
    apiKey: getenv('GAUGE_INGEST_KEY') ?: null,
);
$run = $gauge->execution('extract');
$run->usage('openai', 'example-model', OpenAiUsage::normalize($rawUsage, 'responses'), status: 'success');
$run->finish('success');`
      },
      rust: {
        framework: 'Axum 0.8 Tower layer & bounded async queue · Rust 1.87+',
        path: 'sdks/rust/README.md',
        code: `let gauge = Client::new(
    ClientOptions::new("https://your-gauge-host/v1/telemetry", "documents", "production")
        .with_api_key(std::env::var("GAUGE_INGEST_KEY")?)
)?;
let app = Router::new()
    .route("/extract", post(handler))
    .layer(gauge_finops::axum::GaugeLayer::new(gauge.clone(), "documents.http")?);`
      }
    };

    function renderSdk(id) {
      const s = snippets[id];
      if (!s) return;
      sdkCodeEl.textContent = s.code;
      $('#sdk-meta-framework').textContent = s.framework;
      $('#sdk-meta-path').textContent = s.path;
    }

    $$('#sdk-tabs .tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        $$('#sdk-tabs .tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
        renderSdk(btn.dataset.sdk);
      });
    });
    renderSdk('python');
  }

  /* ================================================================
     3. DOCS / HARNESSES: 3-Adapter Switcher
     ================================================================ */
  const harnessCodeEl = $('#harness-code-content');
  if (harnessCodeEl) {
    const harnessSnippets = {
      claude: {
        meta: 'OTLP HTTP/JSON loopback receiver + PostToolUse allowlisted operation projection',
        path: 'harnesses/claude_code.py',
        code: `export GAUGE_HARNESS_ORIGIN="https://your-private-gauge-host"
# GAUGE_INGEST_KEY read from secret store and stripped from Claude Code's child env

python3 -m harnesses.claude_code --project atlas --activity testing
python3 -m harnesses.claude_code --project beacon --activity documentation -- -p 'Draft release note.'
python3 -m harnesses.claude_code --bau --activity communication`
      },
      codex: {
        meta: 'Enforces -c otel.log_user_prompt=false; normalizes codex.sse_event (response.completed)',
        path: 'harnesses/codex.py',
        code: `export GAUGE_HARNESS_ORIGIN="https://your-private-gauge-host"
# Rejects -c otel.* overrides; skips websocket warmup pings cleanly

python3 -m harnesses.codex --project atlas --activity testing -- exec --ephemeral 'Run unit tests.'
python3 -m harnesses.codex --bau --activity documentation`
      },
      antigravity: {
        meta: 'Native Antigravity plugin with Keychain credentials & automatic PostInvocation + Stop hooks',
        path: 'plugins/antigravity-gauge/README.md',
        code: `bash plugins/antigravity-gauge/scripts/install.sh
python3 ~/.gemini/config/plugins/gauge/scripts/gauge_plugin.py connect \\
  --origin https://your-private-gauge-host --key-stdin < /path/to/ingest-key
python3 ~/.gemini/config/plugins/gauge/scripts/gauge_plugin.py bind \\
  --workspace "$PWD" --project atlas --activity implementation

# Explicit Business-As-Usual bucket:
python3 ~/.gemini/config/plugins/gauge/scripts/gauge_plugin.py bind \\
  --workspace "$PWD" --bau --activity communication`
      }
    };

    function renderHarnessSnippet(id) {
      const h = harnessSnippets[id];
      if (!h) return;
      harnessCodeEl.textContent = h.code;
      $('#harness-meta-desc').textContent = h.meta;
      $('#harness-meta-path').textContent = h.path;
    }

    $$('#harness-adapter-tabs .tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        $$('#harness-adapter-tabs .tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
        renderHarnessSnippet(btn.dataset.adapter);
      });
    });
    renderHarnessSnippet('claude');
  }

  /* ================================================================
     4. DOCS / PRIVACY: Local vs Collector Payload Inspector
     ================================================================ */
  const privacyLocalEl = $('#privacy-local-json');
  if (privacyLocalEl) {
    const privacySamples = {
      harness: {
        local: `{
  "user_prompt": "Fix the race condition in collector/auth.py lines 40-72...",
  "assistant_response": "I inspected auth.py and updated the lock...",
  "tool_command": "pytest test/tenant_isolation_checks.py -k session",
  "raw_file_paths": ["/workspace/repo/secret_env.json"],
  "api_keys": ["GAUGE_INGEST_KEY stripped before child spawn"]
}`,
        collector: `{
  "tenant": "<resolved server-side from SHA-256 ingest key>",
  "harness": "claude-code",
  "project": "documents",
  "activity": "testing",
  "session_id": "pseudo_9a41f0c2",
  "turn_id": "turn_04",
  "model": "anthropic/claude-sonnet-4",
  "tokens": { "fresh_input": 1420, "cache_read": 18400, "cache_write": 640, "output": 385 },
  "operation_codes": ["file-edit", "test-run"],
  "prompt_logging": false
}`
      },
      agent: {
        local: `{
  "document_pdf_bytes": "<customer invoice PDF text & PII>",
  "system_prompt": "Extract vendor, tax_id, and line_items strictly as JSON...",
  "model_completion": "{ \\"vendor\\": \\"Northwind Traders\\", \\"total\\": 4820.00 }",
  "provider_credentials": "sk-live-*** (never leaves application host)"
}`,
        collector: `{
  "tenant": "<resolved server-side from SHA-256 ingest key>",
  "project": "documents",
  "environment": "production",
  "workflow": "extract",
  "execution_id": "EX-10482",
  "provider": "openai",
  "model": "compact-mini",
  "tokens": { "fresh_input": 100, "cached_read": 20, "cache_write": 0, "output": 12 },
  "metrics": [{ "name": "document.fields.extracted", "value": 7, "unit": "1" }],
  "outcome": "success",
  "latency_ms": 980
}`
      }
    };

    function renderPrivacy(kind) {
      const p = privacySamples[kind];
      if (!p) return;
      privacyLocalEl.textContent = p.local;
      $('#privacy-collector-json').textContent = p.collector;
    }

    $$('#privacy-pills .filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        $$('#privacy-pills .filter-btn').forEach((b) => b.classList.toggle('active', b === btn));
        renderPrivacy(btn.dataset.privacy);
      });
    });
    renderPrivacy('harness');
  }

  /* ================================================================
     5. QUICKSTART: Deployment Mode & First Surface Switchers
     ================================================================ */
  const deployTabs = $$('#deploy-mode-tabs .tab-btn');
  if (deployTabs.length > 0) {
    const deployModes = {
      compose: {
        label: 'deploy/prepare.py + deploy/compose.yml (PostgreSQL 17 + Caddy TLS)',
        note: 'Requires Docker Compose v2 + Python 3.11+. Writes ingest, read, and manage keys mode 0600 outside the repo.',
        code: `export GAUGE_PILOT_CONFIG_DIR="$PWD/.gauge-pilot"
python3 deploy/prepare.py "$GAUGE_PILOT_CONFIG_DIR" --tenant pilot
docker compose -f deploy/compose.yml up --build --detach --wait
docker compose -f deploy/compose.yml exec -T collector python -m collector doctor

# Export Caddy local CA & verify health
docker compose -f deploy/compose.yml cp \\
  proxy:/data/caddy/pki/authorities/local/root.crt "$GAUGE_PILOT_CONFIG_DIR/localhost-ca.crt"
curl --cacert "$GAUGE_PILOT_CONFIG_DIR/localhost-ca.crt" https://localhost:9443/readyz
# Sign in at https://localhost:9443 with the read or manage key in tokens.json`
      },
      native: {
        label: 'Local Python 3.13 + PostgreSQL binary setup (Loopback HTTP mode)',
        note: 'Ideal for SDK development and running PostgreSQL-backed integration tests locally.',
        code: `uv venv .venv && uv pip sync --require-hashes collector/requirements.txt
. .venv/bin/activate

export GAUGE_DATABASE_URL="postgresql://gauge@localhost/gauge"
python -m collector migrate
python -m collector keygen my-workspace ingest
python -m collector keygen my-workspace read
python -m collector keygen my-workspace manage

export GAUGE_KEYS_FILE=/absolute/path/to/keys.json
export GAUGE_SESSION_SECRET="$(python -c 'import secrets; print(secrets.token_urlsafe(32))')"
export GAUGE_PUBLIC_ORIGIN="http://127.0.0.1:9000"
export GAUGE_LOCAL_HTTP=1
python -m collector doctor && python -m collector serve`
      }
    };

    function renderDeploy(id) {
      const m = deployModes[id];
      if (!m) return;
      $('#deploy-code-content').textContent = m.code;
      $('#deploy-meta-label').textContent = m.label;
      $('#deploy-meta-note').textContent = m.note;
    }

    deployTabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        deployTabs.forEach((b) => b.classList.toggle('active', b === btn));
        renderDeploy(btn.dataset.deploy);
      });
    });
    renderDeploy('compose');
  }

  /* ================================================================
     6. GUIDES: Dec 4 Field Experiment Interactive Explorer
     ================================================================ */
  const expTabs = $$('#exp-tabs .tab-btn');
  if (expTabs.length > 0) {
    const expData = {
      exp1: {
        title: 'Experiment 1 · Prompt-Prefix Ordering (gauge-exp-prefix)',
        provenance: 'n = 8 paired runs · deepseek/deepseek-v4.1-flash-1017',
        m1Label: 'Unit Cost / Success',
        m1Val: '-46.00%',
        m1Sub: '$0.0000699 -> $0.0000378',
        m2Label: 'Cache Hit Share',
        m2Val: '82.73%',
        m2Sub: '94.6% steady-state (calls 2–8)',
        m3Label: 'Replay Gate',
        m3Val: '8 / 8 exact',
        m3Sub: 'gates_pass: true (0.00 pp drop)',
        rows: [
          ['Baseline (volatile-prefix-v1)', '11,944 input (0% cached), 259 output · p95 1,145 ms · $0.000559484'],
          ['Candidate (stable-prefix-v1)', '11,914 input (9,856 cached), 259 output · p95 1,194 ms · $0.000302148'],
          ['OpenRouter Receipt Divergence', '$0.000000000000 across all 16 receipts']
        ],
        note: 'Placing volatile request_id and timestamp metadata above the ~1,450-token classification rubric prevented DeepSeek KV cache reuse (>= 1,024 tokens). Reordering unlocked 94.6% steady-state cache reads.'
      },
      exp2: {
        title: 'Experiment 2 · Output-Schema Tightening (gauge-exp-output)',
        provenance: 'n = 8 paired runs · Warm Prefix Cache',
        m1Label: 'Unit Cost / Success',
        m1Val: '-80.30%',
        m1Sub: '$0.0001538 -> $0.0000303',
        m2Label: 'Output Tokens',
        m2Val: '-89.7%',
        m2Sub: '2,177 -> 224 total output tokens',
        m3Label: 'p95 Latency',
        m3Val: '-52.3%',
        m3Sub: '2,565 -> 1,224 ms (8/8 exact)',
        rows: [
          ['Baseline (verbose-json-v1)', '11,986 input (92.91% cached), 2,177 output · $0.001230460'],
          ['Candidate (compact-json-v1)', '11,666 input (95.46% cached), 224 output · $0.000242440'],
          ['Pricing Asymmetry Exploited', '$0.500/1M output vs $0.010/1M cache read (50x ratio)']
        ],
        note: 'Under asymmetric OpenRouter Wafer US pricing (50x output vs cached read), stripping unused prose JSON fields delivered an 80.30% unit cost drop and cut p95 latency in half without accuracy loss.'
      },
      exp3: {
        title: 'Experiment 3 · Multi-Harness Self-Telemetry',
        provenance: '376 live PostgreSQL calls · prompt_logging=False',
        m1Label: 'Total Cached Reads',
        m1Val: '89.8%',
        m1Sub: '100% complete token buckets',
        m2Label: 'Captured Harness Events',
        m2Val: '376 calls',
        m2Sub: '264 Antigravity · 98 Claude · 14 Codex',
        m3Label: 'Prompt Text Persisted',
        m3Val: '0 bytes',
        m3Sub: 'Metadata & op codes only',
        rows: [
          ['Antigravity (264 calls)', '6,694,143 uncached · 60,009,222 cache reads (90.0%) · 348,884 output'],
          ['Claude Code (98 calls)', '109,762 uncached · 148,576 cache reads (57.5%) · $0.023712528 matched'],
          ['Codex CLI (14 calls)', '69,679 uncached · 257,152 cache reads (78.7%) · 745 output']
        ],
        note: 'All three engineering harnesses report into one tenant-scoped ledger while workspace bindings and session labels remain strictly metadata-only.'
      }
    };

    function renderExp(id) {
      const e = expData[id];
      const out = $('#exp-output');
      if (!e || !out) return;
      out.innerHTML = `
        <div class="wb-head">
          <div>
            <div class="wb-title">${e.title}</div>
            <div class="wb-sub">${e.provenance}</div>
          </div>
          <span class="status-tag good"><span class="status-dot"></span>Private Pilot Verified</span>
        </div>
        <div class="wb-metrics">
          <div class="wb-metric"><small>${e.m1Label}</small><strong>${e.m1Val}</strong><span class="good">${e.m1Sub}</span></div>
          <div class="wb-metric"><small>${e.m2Label}</small><strong>${e.m2Val}</strong><span class="good">${e.m2Sub}</span></div>
          <div class="wb-metric"><small>${e.m3Label}</small><strong>${e.m3Val}</strong><span class="good">${e.m3Sub}</span></div>
        </div>
        <div class="wb-rows">
          ${e.rows.map(([k, v]) => `<div class="wb-row"><span class="wb-row-k">${k}</span><span class="wb-row-v">${v}</span></div>`).join('')}
        </div>
        <div class="wb-note">${e.note}</div>
      `;
    }

    expTabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        expTabs.forEach((b) => b.classList.toggle('active', b === btn));
        renderExp(btn.dataset.exp);
      });
    });
    renderExp('exp1');
  }

  /* ================================================================
     7. DOCS / API: Endpoint Category Filter
     ================================================================ */
  const apiFilterBtns = $$('#api-filter-pills .filter-btn');
  if (apiFilterBtns.length > 0) {
    apiFilterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.dataset.apiCat;
        apiFilterBtns.forEach((b) => b.classList.toggle('active', b === btn));
        $$('#api-endpoint-rows tr').forEach((row) => {
          row.style.display = (cat === 'all' || row.dataset.cat === cat) ? '' : 'none';
        });
      });
    });
  }
})();
