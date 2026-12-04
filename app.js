'use strict';

(() => {
  const $ = (sel) => document.querySelector(sel);
  const toastEl = $('#site-toast');
  let toastTimer = null;

  function notify(msg) {
    if (!toastEl) return;
    clearTimeout(toastTimer);
    toastEl.textContent = msg;
    toastTimer = setTimeout(() => { toastEl.textContent = ''; }, 2600);
  }

  /* 1. Theme Persistence */
  const themeSelect = $('#theme-select');
  function applyTheme(mode) {
    const dark = mode === 'dark' || (mode === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (dark) document.documentElement.dataset.theme = 'dark';
    else delete document.documentElement.dataset.theme;
  }

  try {
    const param = new URLSearchParams(window.location.search).get('theme');
    const saved = (param === 'light' || param === 'dark') ? param : (localStorage.getItem('gauge-site-theme') || 'system');
    applyTheme(saved);
    if (themeSelect) {
      themeSelect.value = saved;
      themeSelect.addEventListener('change', () => {
        localStorage.setItem('gauge-site-theme', themeSelect.value);
        applyTheme(themeSelect.value);
      });
    }
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      if ((localStorage.getItem('gauge-site-theme') || 'system') === 'system') {
        applyTheme('system');
      }
    });
  } catch { /* Safe fallback without localStorage */ }

  /* 2. Hero Interactive Ledger Workbench */
  const provenanceBadge = $('#ledger-provenance-badge');
  const scenarioData = {
    'REC-1042': {
      title: 'Right-size document extraction',
      workflow: 'docs / extract · Synthetic Fixture',
      savings: '$420/mo',
      costDelta: '$0.143 → $0.061 / run (-57.3%)',
      quality: '99.2% → 99.0% (within -0.5% floor)',
      latency: '1,320 ms → 980 ms p95 (-25.8%)',
      errors: '0.8% → 0.9% (within +0.5% cap)',
      status: 'PASS · Canary 5% Ready',
      statusClass: 'green',
      noteClass: '',
      note: '1,240 schema-constrained replay cases pass field-level equivalence on compact-mini with frontier-large fallback.'
    },
    'REC-1048': {
      title: 'Cache support prompt prefix',
      workflow: 'support / resolve · Synthetic Fixture',
      savings: '$270/mo',
      costDelta: '$0.175 → $0.112 / run (-36.0%)',
      quality: '98.6% → 98.6% (unchanged)',
      latency: '1,620 ms → 1,390 ms p95 (-14.2%)',
      errors: '1.4% → 1.4% (unchanged)',
      status: 'PASS · Cache Prefix Validated',
      statusClass: 'green',
      noteClass: '',
      note: 'Reordering [instructions, request, history] stabilizes the cached prefix without altering model weights or output quality.'
    },
    'REC-1054': {
      title: 'Trim duplicated retrieval context',
      workflow: 'research / brief · Synthetic Fixture',
      savings: '$95/mo est.',
      costDelta: '$0.098 → $0.071 / run (-27.6%)',
      quality: '97.7% → 96.6% (-1.1% · BELOW FLOOR)',
      latency: '1,160 ms → 940 ms p95 (-19.0%)',
      errors: '2.3% → 3.4% (+1.1% · EXCEEDS CAP)',
      status: 'BLOCKED · Failed Quality Gate',
      statusClass: 'red',
      noteClass: 'danger',
      note: 'Gate triggered: aggressive retrieval limit drops citations on longer cases. Gauge blocks auto-rollout before production regression.'
    }
  };

  function renderScenario(id) {
    const s = scenarioData[id];
    const out = $('#agent-scenario-output');
    if (!s || !out) return;
    out.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px;">
        <div>
          <strong style="font-size:14.5px;">${s.title}</strong>
          <div class="mono" style="font-size:11.5px;color:var(--muted);">${s.workflow}</div>
        </div>
        <span class="badge ${s.statusClass}">${s.status}</span>
      </div>
      <div class="metric-row">
        <div class="metric-card">
          <small>Estimated Impact</small>
          <strong>${s.savings}</strong>
          <div class="delta good">${s.costDelta}</div>
        </div>
        <div class="metric-card">
          <small>Replay Quality</small>
          <strong>${s.quality.split('(')[0].trim()}</strong>
          <div class="delta ${s.statusClass === 'red' ? 'bad' : 'good'}">${s.quality.split('(')[1].replace(')', '')}</div>
        </div>
        <div class="metric-card">
          <small>p95 Latency</small>
          <strong>${s.latency.split('(')[0].trim()}</strong>
          <div class="delta good">${s.latency.split('(')[1].replace(')', '')}</div>
        </div>
      </div>
      <div class="gate-list">
        <div class="gate-row"><span>Error budget check</span><span class="mono">${s.errors}</span></div>
        <div class="gate-row"><span>Provenance</span><span class="mono">Synthetic paired replay fixture</span></div>
      </div>
      <div class="ledger-note ${s.noteClass}">${s.note}</div>
    `;
  }

  const harnessCohort = {
    all: {
      badge: 'Fixed Nov 29 Pilot Sample (36 turns)',
      turns: '36 labeled turns',
      receipts: '83 matched receipts',
      spend: '$0.023712528',
      breakdown: [
        ['Simple Rules Classifier', '33 / 36 (91.7%)', '$0 misattributed · $0.001938042 abstained'],
        ['Self-Hosted Laya (INT4)', '21 / 36 (58.3%)', '87,640 tokens ($0.008546784) wrong'],
        ['Prompt Text Logged', '0 / 36 turns (0%)', 'All prompt markers redacted locally']
      ],
      note: 'Explicit project & BAU labels stay authoritative. Shadow rules and local Laya are graded against matched OpenRouter receipts.'
    },
    'claude-code': {
      badge: 'Claude Code · OTLP + PostToolUse',
      turns: 'OTLP loopback + hooks',
      receipts: 'Allowlisted ops only',
      spend: 'prompt_logging=false',
      breakdown: [
        ['Captured Signals', 'test-run, file-edit, search', 'Tool paths & args stripped on device'],
        ['Auth & Identity', 'Pseudonymous session ID', 'Scoped via GAUGE_INGEST_KEY'],
        ['Safety Guardrail', 'Reject on unredacted text', 'Halts batch capture immediately']
      ],
      note: 'Wrapper forces OTLP HTTP/JSON to an authenticated loopback receiver while stripping GAUGE_INGEST_KEY from child env.'
    },
    codex: {
      badge: 'Codex CLI · Responses Normalization',
      turns: 'codex.sse_event + tool_result',
      receipts: 'Warmup pings skipped',
      spend: 'otel.log_user_prompt=false',
      breakdown: [
        ['Token Normalization', '4 buckets from response.completed', 'Skips websocket prewarm noise'],
        ['Operation Projection', 'exec_command, apply_patch', 'Reduced locally on loopback'],
        ['Config Lock', 'Rejects -c otel.* overrides', 'Guarantees prompt logging stays off']
      ],
      note: 'Verified across parallel multi-turn Codex runs: zero prompt text persisted, full token bucket normalization.'
    },
    antigravity: {
      badge: 'Antigravity · Zero-Wrapper Native Plugin',
      turns: 'PostToolUse + Stop hooks',
      receipts: 'fcntl.flock process-safe',
      spend: 'macOS Keychain credential',
      breakdown: [
        ['Workspace Binding', 'Project slug or explicit __bau', 'Bound once per directory'],
        ['Subagent Turns', 'SYSTEM_MESSAGE boundary split', 'Cross-midnight UTC preserved'],
        ['Zero Duplicates', 'Post-I/O ack state merge', 'Safe under concurrent sessions']
      ],
      note: 'Install once via install.sh, run connect --key-stdin, and bind repositories with zero per-session CLI wrappers.'
    }
  };

  function renderHarness(key) {
    const h = harnessCohort[key];
    const out = $('#harness-preview-output');
    if (!h || !out) return;
    out.innerHTML = `
      <div class="metric-row">
        <div class="metric-card"><small>Capture Unit</small><strong style="font-size:14.5px;">${h.turns}</strong></div>
        <div class="metric-card"><small>Verification</small><strong style="font-size:14.5px;">${h.receipts}</strong></div>
        <div class="metric-card"><small>Guardrail / Spend</small><strong style="font-size:14.5px;">${h.spend}</strong></div>
      </div>
      <div class="gate-list">
        ${h.breakdown.map(([k, v, sub]) => `
          <div class="gate-row">
            <div><strong>${k}</strong><div style="font-size:11.5px;color:var(--muted);">${sub}</div></div>
            <span class="mono">${v}</span>
          </div>
        `).join('')}
      </div>
      <div class="ledger-note">${h.note}</div>
    `;
  }

  function renderActionPreview(mode) {
    const out = $('#action-preview-output');
    if (!out) return;
    const complete = mode === 'complete';
    out.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px;">
        <div>
          <strong style="font-size:14.5px;">Action: Enable Prefix Cache on Extraction (Synthetic)</strong>
          <div class="mono" style="font-size:11.5px;color:var(--muted);">Synthetic UTC Windows: Nov 10–16 vs. Nov 18–24</div>
        </div>
        <span class="badge ${complete ? 'green' : 'amber'}">${complete ? 'Synthetic Example · Eligible' : 'Synthetic Example · Held'}</span>
      </div>
      <div class="metric-row">
        <div class="metric-card">
          <small>Receipt Coverage</small>
          <strong>${complete ? '100% (412/412)' : '72% (297/412)'}</strong>
          <div class="delta ${complete ? 'good' : 'bad'}">${complete ? 'Eligible for actual comparison' : 'Waiting for late receipts'}</div>
        </div>
        <div class="metric-card">
          <small>Observed Spend Delta</small>
          <strong>${complete ? '-$184.20' : 'Suppressed'}</strong>
          <div class="delta">${complete ? 'Volume-adjusted: -$201.40' : 'ADR 0003 blocks unverified claim'}</div>
        </div>
        <div class="metric-card">
          <small>KPI &amp; Quality Check</small>
          <strong>99.4% OK</strong>
          <div class="delta good">+0.1% vs baseline · p95 -19%</div>
        </div>
      </div>
      <div class="ledger-note ${complete ? '' : 'warn'}">
        ${complete
          ? 'Both non-overlapping closed UTC windows hold positive denominators and 100% matched provider receipts. Safe to report net savings.'
          : 'ADR 0003 invariant: when matched provider receipt coverage is incomplete, Gauge withholds verified savings claims until late receipts settle.'}
      </div>
    `;
  }

  const modeTabs = document.querySelectorAll('[data-mode]');
  modeTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.mode;
      modeTabs.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      document.querySelectorAll('.tab-pane').forEach((p) => p.classList.toggle('active', p.id === `pane-${mode}`));
      if (provenanceBadge) {
        if (mode === 'agents') {
          provenanceBadge.textContent = 'Synthetic Demo Fixture';
          provenanceBadge.className = 'badge amber';
        } else if (mode === 'harnesses') {
          provenanceBadge.textContent = 'Fixed Nov 29 Pilot Sample';
          provenanceBadge.className = 'badge emerald';
        } else {
          provenanceBadge.textContent = 'Synthetic ADR 0003 Example';
          provenanceBadge.className = 'badge amber';
        }
      }
    });
  });

  document.querySelectorAll('#scenario-pills .pill-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#scenario-pills .pill-btn').forEach((b) => b.classList.toggle('active', b === btn));
      renderScenario(btn.dataset.scenario);
    });
  });

  document.querySelectorAll('#harness-pills .pill-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#harness-pills .pill-btn').forEach((b) => b.classList.toggle('active', b === btn));
      renderHarness(btn.dataset.harness);
    });
  });

  document.querySelectorAll('#receipt-pills .pill-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#receipt-pills .pill-btn').forEach((b) => b.classList.toggle('active', b === btn));
      renderActionPreview(btn.dataset.coverage);
    });
  });

  renderScenario('REC-1042');
  renderHarness('all');
  renderActionPreview('complete');

  /* 3. Polyglot SDK & Harness Snippets */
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
      framework: 'Express 4/5 & Fastify 5 with ESM, CommonJS, and TypeScript types',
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
    Environment = "production"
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
      code: `let gauge = Client::new(ClientOptions::new("https://your-gauge-host/v1/telemetry", "documents", "production"))?;
let app = Router::new()
    .route("/extract", post(handler))
    .layer(gauge_finops::axum::GaugeLayer::new(gauge.clone(), "documents.http")?);`
    },
    claude: {
      framework: 'Claude Code OTLP loopback receiver + PostToolUse allowlisted operation projection',
      path: 'harnesses/claude_code.py',
      code: `export GAUGE_HARNESS_ORIGIN="https://your-private-gauge-host"
# GAUGE_INGEST_KEY loaded from secret store (removed from Claude Code's own environment)

python3 -m harnesses.claude_code --project documents --activity implementation
python3 -m harnesses.claude_code --bau --activity communication`
    },
    codex: {
      framework: 'Codex CLI OTLP wrapper with enforced otel.log_user_prompt=false',
      path: 'harnesses/codex.py',
      code: `export GAUGE_HARNESS_ORIGIN="https://your-private-gauge-host"
# Rejects -c otel.* overrides; normalizes codex.sse_event (response.completed) tokens

python3 -m harnesses.codex --project documents --activity testing -- exec --ephemeral 'Run test suite.'
python3 -m harnesses.codex --bau --activity documentation`
    },
    antigravity: {
      framework: 'Native Antigravity plugin with Keychain auth & lifecycle hooks (no wrapper)',
      path: 'plugins/antigravity-gauge/README.md',
      code: `bash plugins/antigravity-gauge/scripts/install.sh
python3 ~/.gemini/config/plugins/gauge/scripts/gauge_plugin.py connect \\
  --origin https://your-private-gauge-host --key-stdin < /path/to/ingest-key
python3 ~/.gemini/config/plugins/gauge/scripts/gauge_plugin.py bind \\
  --workspace "$PWD" --project documents --activity implementation`
    }
  };

  function renderSdk(id) {
    const s = snippets[id];
    if (!s) return;
    $('#sdk-code-content').textContent = s.code;
    $('#sdk-meta-framework').textContent = s.framework;
    $('#sdk-meta-path').textContent = s.path;
  }

  document.querySelectorAll('#sdk-tabs .tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#sdk-tabs .tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
      renderSdk(btn.dataset.sdk);
    });
  });
  renderSdk('python');

  /* 4. Privacy & Tenant Isolation Inspector */
  const privacySamples = {
    harness: {
      local: `{
  "user_prompt": "Fix the race condition in collector/auth.py lines 40-72...",
  "assistant_response": "I inspected auth.py and updated the lock...",
  "tool_command": "pytest test/tenant_isolation_checks.py -k session",
  "raw_file_paths": ["/Users/alice/workspace/repo/secret_env.json"],
  "api_keys": ["GAUGE_INGEST_KEY redacted before child spawn"]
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
    $('#privacy-local-json').textContent = p.local;
    $('#privacy-collector-json').textContent = p.collector;
  }

  document.querySelectorAll('#privacy-pills .pill-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#privacy-pills .pill-btn').forEach((b) => b.classList.toggle('active', b === btn));
      renderPrivacy(btn.dataset.privacy);
    });
  });
  renderPrivacy('harness');

  /* 5. Copy Helpers & Pilot Intake Modal */
  async function copyText(text, label) {
    try {
      await navigator.clipboard.writeText(text);
      notify(`${label} copied to clipboard.`);
    } catch {
      notify('Clipboard unavailable — select and copy text manually.');
    }
  }

  $('#copy-sdk-btn')?.addEventListener('click', () => {
    copyText($('#sdk-code-content').textContent, 'Integration snippet');
  });

  $('#copy-pilot-btn')?.addEventListener('click', () => {
    copyText($('#pilot-commands').textContent, 'Pilot commands');
  });

  const dialog = $('#intake-dialog');
  ['#open-intake-btn', '#open-intake-btn-2'].forEach((sel) => {
    $(sel)?.addEventListener('click', () => dialog?.showModal());
  });

  $('#intake-form')?.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const form = new FormData(ev.currentTarget);
    const brief = [
      'GAUGE DESIGN PARTNER PILOT BRIEF (2-WEEK EVALUATION)',
      `Team: ${form.get('company')}`,
      `Primary Surface: ${form.get('surface')}`,
      `Stack & Scale: ${form.get('stack')}`,
      `Target Outcome: ${form.get('goal') || 'Baseline AI unit economics & metadata-only harness attribution'}`,
      'Privacy Posture: prompt_logging=false, self-hosted PostgreSQL + Caddy Docker Compose kit'
    ].join('\n');
    const pre = $('#generated-brief');
    if (pre) {
      pre.textContent = brief;
      pre.style.display = 'block';
    }
    await copyText(brief, 'Pilot brief');
  });
})();
