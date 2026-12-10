#!/usr/bin/env node
/**
 * Virtual Tech Company — Zero-Overhead Duration & Token Metrics Reporter
 *
 * Reads:
 *   1) <companyDir>/ACTIVITY_LOG.jsonl (+ optional BACKLOG.json) for real [Measured] task durations
 *   2) Antigravity subagent transcript.jsonl logs (if present locally) for exact [Measured]
 *      input_tokens, cache_read_tokens, and output_tokens per worker slot.
 *
 * Usage:
 *   node scripts/metrics.mjs --project <PROJECT_ROOT> [options]
 *
 * Options:
 *   --project <dir>        Project root (default: ".")
 *   --company-dir <dir>    Explicit .company dir (e.g. .company/<feature>)
 *   --brain-dir <dir>      Antigravity brain dir (default: ~/.gemini/antigravity/brain)
 *   --conversation <id>    Filter subagents spawned by parent conversationId
 *   --since <iso>          Start time filter (ISO-8601)
 *   --until <iso>          End time filter (ISO-8601)
 *   --append-handover      Write/replace "## 5. Đo Lường Thời Gian & Token [Measured]" in HANDOVER.md
 *   --out <file>           Write Markdown (or JSON with --json) to file
 *   --json                 Emit JSON instead of Markdown
 *   --help, -h             Show help
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";

function parseArgs(argv) {
  const opts = {
    project: ".",
    companyDir: "",
    brainDir:
      process.env.ANTIGRAVITY_BRAIN_DIR ||
      path.join(os.homedir(), ".gemini", "antigravity", "brain"),
    conversation: "",
    since: "",
    until: "",
    appendHandover: false,
    out: "",
    json: false,
    help: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === "--help" || a === "-h") opts.help = true;
    else if (a === "--json") opts.json = true;
    else if (a === "--append-handover") opts.appendHandover = true;
    else if (a === "--project" && argv[i + 1]) opts.project = argv[++i];
    else if (a.startsWith("--project=")) opts.project = a.slice("--project=".length);
    else if (a === "--company-dir" && argv[i + 1]) opts.companyDir = argv[++i];
    else if (a.startsWith("--company-dir=")) opts.companyDir = a.slice("--company-dir=".length);
    else if (a === "--brain-dir" && argv[i + 1]) opts.brainDir = argv[++i];
    else if (a.startsWith("--brain-dir=")) opts.brainDir = a.slice("--brain-dir=".length);
    else if (a === "--conversation" && argv[i + 1]) opts.conversation = argv[++i];
    else if (a.startsWith("--conversation=")) opts.conversation = a.slice("--conversation=".length);
    else if (a === "--since" && argv[i + 1]) opts.since = argv[++i];
    else if (a.startsWith("--since=")) opts.since = a.slice("--since=".length);
    else if (a === "--until" && argv[i + 1]) opts.until = argv[++i];
    else if (a.startsWith("--until=")) opts.until = a.slice("--until=".length);
    else if (a === "--out" && argv[i + 1]) opts.out = argv[++i];
    else if (a.startsWith("--out=")) opts.out = a.slice("--out=".length);
  }
  return opts;
}

/**
 * Resilient JSON object splitter capable of parsing glued `}{` objects
 * in ACTIVITY_LOG.jsonl as well as standard line-delimited JSONL.
 */
function parseResilientJsonObjects(rawText) {
  const objects = [];
  let depth = 0;
  let inString = false;
  let escaped = false;
  let start = -1;

  for (let i = 0; i < rawText.length; i += 1) {
    const ch = rawText[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
      continue;
    }
    if (ch === "{") {
      if (depth === 0) start = i;
      depth += 1;
    } else if (ch === "}") {
      depth -= 1;
      if (depth === 0 && start !== -1) {
        const slice = rawText.slice(start, i + 1);
        try {
          objects.push(JSON.parse(slice));
        } catch {
          // Ignore malformed fragment rather than crashing telemetry report
        }
        start = -1;
      } else if (depth < 0) {
        depth = 0;
        start = -1;
      }
    }
  }
  return objects;
}

function parseIsoMs(value) {
  if (!value || typeof value !== "string") return NaN;
  const ms = Date.parse(value);
  return Number.isFinite(ms) ? ms : NaN;
}

function formatDuration(sec) {
  if (!Number.isFinite(sec) || sec < 0) return "-";
  if (sec < 60) return `${sec.toFixed(1)}s`;
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  return s === 0 ? `${m}m` : `${m}m ${s}s`;
}

function formatInt(n) {
  return Number(n || 0).toLocaleString("en-US");
}

function collectActivityMetrics(companyDir) {
  const logPath = path.join(companyDir, "ACTIVITY_LOG.jsonl");
  const backlogPath = path.join(companyDir, "BACKLOG.json");

  let events = [];
  if (fs.existsSync(logPath)) {
    const raw = fs.readFileSync(logPath, "utf8");
    events = parseResilientJsonObjects(raw);
  }

  let backlog = null;
  if (fs.existsSync(backlogPath)) {
    try {
      backlog = JSON.parse(fs.readFileSync(backlogPath, "utf8"));
    } catch {
      backlog = null;
    }
  }

  const spanMap = new Map();
  let minMs = Infinity;
  let maxMs = -Infinity;
  let blockedCount = 0;

  for (const ev of events) {
    const ms = parseIsoMs(ev.timestamp);
    if (Number.isFinite(ms)) {
      if (ms < minMs) minMs = ms;
      if (ms > maxMs) maxMs = ms;
    }
    const agent = ev.agent || "unknown";
    const status = String(ev.status || "").toLowerCase();
    if (status === "blocked") blockedCount += 1;

    const unit = ev.task_id || ev.phase || "general";
    const key = `${agent}::${unit}`;
    if (!spanMap.has(key)) {
      spanMap.set(key, {
        agent,
        unit,
        model: ev.model || "-",
        startMs: NaN,
        endMs: NaN,
        lastStatus: status || "-",
      });
    }
    const rec = spanMap.get(key);
    if (ev.model && rec.model === "-") rec.model = ev.model;
    if (status) rec.lastStatus = status;
    if (Number.isFinite(ms)) {
      if (status === "in_progress" && (!Number.isFinite(rec.startMs) || ms < rec.startMs)) {
        rec.startMs = ms;
      }
      if (status === "done" && (!Number.isFinite(rec.endMs) || ms > rec.endMs)) {
        rec.endMs = ms;
      }
    }
  }

  const tasks = [];
  for (const rec of spanMap.values()) {
    if (Number.isFinite(rec.startMs) && Number.isFinite(rec.endMs) && rec.endMs >= rec.startMs) {
      tasks.push({
        agent: rec.agent,
        unit: rec.unit,
        model: rec.model,
        durationSec: (rec.endMs - rec.startMs) / 1000,
        status: rec.lastStatus,
      });
    }
  }
  tasks.sort((a, b) => a.unit.localeCompare(b.unit) || a.agent.localeCompare(b.agent));

  return {
    eventCount: events.length,
    blockedCount,
    wallClockSec: Number.isFinite(minMs) && Number.isFinite(maxMs) ? (maxMs - minMs) / 1000 : NaN,
    minMs,
    maxMs,
    backlogSummary: backlog
      ? {
          projectName: backlog.project_name || path.basename(path.dirname(companyDir)),
          overallStatus: backlog.overall_status || "-",
          ticketsTotal: Array.isArray(backlog.tickets) ? backlog.tickets.length : 0,
          bugsTotal: Array.isArray(backlog.bugs) ? backlog.bugs.length : 0,
          selfHealingIterations: backlog.self_healing_iteration ?? 0,
          maxRetries: backlog.max_retries ?? 2,
        }
      : null,
    tasks,
  };
}

function inferWorkerMeta(contentText) {
  let sender = "";
  const senderMatch = contentText.match(/sender=([a-f0-9-]{8,})/i);
  if (senderMatch) sender = senderMatch[1];

  let slot = "";
  const slotPatterns = [
    /recorded on the board as #\d+ for @([a-z0-9_-]+)/i,
    /Assignment.*?for @([a-z0-9_-]+)/i,
    /You are [`*@]*([a-z0-9_-]+)/i,
    /@([a-z0-9_-]+)\s+Bạn là/i,
  ];
  for (const pat of slotPatterns) {
    const m = contentText.match(pat);
    if (m && m[1]) {
      slot = m[1].toLowerCase();
      break;
    }
  }

  let model = "";
  const modelMatch = contentText.match(/(Gemini\s+4\s+[A-Za-z]+(?:\s*\([^)]+\))?)/i);
  if (modelMatch) model = modelMatch[1];

  return { sender, slot, model };
}

function collectTranscriptMetrics({
  brainDir,
  projectRoot,
  conversationId,
  sinceMs,
  untilMs,
}) {
  if (!brainDir || !fs.existsSync(brainDir)) {
    return { available: false, reason: "brain_dir_not_found", workers: [], totals: null };
  }

  const projectNorm = path.resolve(projectRoot).toLowerCase().replace(/\\/g, "/");
  const projectBase = path.basename(projectNorm);
  const dirs = fs.readdirSync(brainDir, { withFileTypes: true }).filter((d) => d.isDirectory());

  const workers = [];
  for (const dir of dirs) {
    if (conversationId && dir.name === conversationId) continue; // parent coordinator excluded from worker list
    const logPath = path.join(brainDir, dir.name, ".system_generated", "logs", "transcript.jsonl");
    if (!fs.existsSync(logPath)) continue;

    let raw;
    try {
      raw = fs.readFileSync(logPath, "utf8");
    } catch {
      continue;
    }

    const lines = raw.split(/\r?\n/);
    let sender = "";
    let slot = "";
    let model = "";
    let mentionsProject = false;
    let firstCreatedMs = Infinity;
    let lastCreatedMs = -Infinity;
    let steps = 0;
    let inputTokens = 0;
    let cacheReadTokens = 0;
    let outputTokens = 0;

    for (let idx = 0; idx < lines.length; idx += 1) {
      const line = lines[idx];
      if (!line) continue;
      let entry;
      try {
        entry = JSON.parse(line);
      } catch {
        continue;
      }

      const tsMs = parseIsoMs(entry.created_at);
      if (Number.isFinite(tsMs)) {
        if (tsMs < firstCreatedMs) firstCreatedMs = tsMs;
        if (tsMs > lastCreatedMs) lastCreatedMs = tsMs;
      }

      if (entry.step_index <= 2 && typeof entry.content === "string") {
        const meta = inferWorkerMeta(entry.content);
        if (!sender && meta.sender) sender = meta.sender;
        if (!slot && meta.slot) slot = meta.slot;
        if (!model && meta.model) model = meta.model;
        const normContent = entry.content.toLowerCase().replace(/\\/g, "/");
        if (
          normContent.includes(projectNorm) ||
          (projectBase.length >= 3 &&
            (normContent.includes(`/${projectBase}/.company`) ||
              normContent.includes(`/${projectBase}\\.company`) ||
              normContent.includes(`${projectBase}/.worktrees`)))
        ) {
          mentionsProject = true;
        }
      }

      if (entry.type === "PLANNER_RESPONSE") {
        if (Number.isFinite(sinceMs) && Number.isFinite(tsMs) && tsMs < sinceMs) continue;
        if (Number.isFinite(untilMs) && Number.isFinite(tsMs) && tsMs > untilMs) continue;
        steps += 1;
        inputTokens += Number(entry.input_tokens || 0);
        cacheReadTokens += Number(entry.cache_read_tokens || 0);
        outputTokens += Number(entry.output_tokens || 0);
      }
    }

    if (steps === 0) continue;
    if (conversationId && sender !== conversationId) continue;
    if (!mentionsProject && !conversationId) continue;
    if (
      !conversationId &&
      Number.isFinite(sinceMs) &&
      Number.isFinite(untilMs) &&
      (lastCreatedMs < sinceMs || firstCreatedMs > untilMs)
    ) {
      continue;
    }

    // Re-compute window-scoped span if filtered
    workers.push({
      idShort: dir.name.slice(0, 8),
      slot: slot || "subagent",
      model: model || "-",
      steps,
      inputTokens,
      cacheReadTokens,
      outputTokens,
      spanSec:
        Number.isFinite(firstCreatedMs) && Number.isFinite(lastCreatedMs)
          ? Math.max(0, (lastCreatedMs - firstCreatedMs) / 1000)
          : NaN,
    });
  }

  workers.sort((a, b) => a.slot.localeCompare(b.slot) || b.outputTokens - a.outputTokens);

  const totals = workers.reduce(
    (acc, w) => {
      acc.steps += w.steps;
      acc.inputTokens += w.inputTokens;
      acc.cacheReadTokens += w.cacheReadTokens;
      acc.outputTokens += w.outputTokens;
      return acc;
    },
    { steps: 0, inputTokens: 0, cacheReadTokens: 0, outputTokens: 0 }
  );

  return {
    available: true,
    reason: workers.length > 0 ? "ok" : "no_matching_subagent_logs",
    workers,
    totals,
  };
}

function renderMarkdown(report) {
  const lines = [];
  const { activity, tokens } = report;

  lines.push("## Đo Lường Thời Gian & Token `[Measured]`");
  lines.push("");
  if (activity.backlogSummary) {
    const b = activity.backlogSummary;
    lines.push(
      `- **Dự án:** \`${b.projectName}\` | **Trạng thái:** \`${b.overallStatus}\` | **Tickets:** ${b.ticketsTotal} | **Bugs:** ${b.bugsTotal} | **Self-Healing:** ${b.selfHealingIterations}/${b.maxRetries} | **Blocked Events:** ${activity.blockedCount}`
    );
  }
  lines.push(
    `- **Tổng thời gian đồng hồ (\`ACTIVITY_LOG.jsonl\`):** ${formatDuration(activity.wallClockSec)} (${activity.eventCount} sự kiện telemetry)`
  );
  lines.push("");

  if (activity.tasks.length > 0) {
    lines.push("### 1. Thời Gian Thực Thi Từng Task / Phase (`[Measured]` từ `ACTIVITY_LOG.jsonl`)");
    lines.push("");
    lines.push("| Agent | Task / Phase | Model | Thời gian | Trạng thái |");
    lines.push("| :--- | :--- | :--- | :---: | :---: |");
    for (const t of activity.tasks) {
      lines.push(
        `| \`${t.agent}\` | \`${t.unit}\` | ${t.model} | ${formatDuration(t.durationSec)} | \`${t.status}\` |`
      );
    }
    lines.push("");
  } else {
    lines.push("- *Chưa có cặp mốc `in_progress` -> `done` hợp lệ trong `ACTIVITY_LOG.jsonl`.*");
    lines.push("");
  }

  lines.push("### 2. Token Thực Tế Theo Worker (`[Measured]` từ Antigravity `transcript.jsonl`)");
  lines.push("");
  if (tokens.available && tokens.workers.length > 0) {
    lines.push(
      "| Worker Slot | ID | Model | Steps | Input mới (uncached) | Cache Read | Output |"
    );
    lines.push("| :--- | :--- | :--- | :---: | :---: | :---: | :---: |");
    for (const w of tokens.workers) {
      lines.push(
        `| \`${w.slot}\` | \`${w.idShort}\` | ${w.model} | ${w.steps} | ${formatInt(w.inputTokens)} | ${formatInt(w.cacheReadTokens)} | ${formatInt(w.outputTokens)} |`
      );
    }
    lines.push(
      `| **Tổng Subagents (${tokens.workers.length})** | - | - | **${tokens.totals.steps}** | **${formatInt(tokens.totals.inputTokens)}** | **${formatInt(tokens.totals.cacheReadTokens)}** | **${formatInt(tokens.totals.outputTokens)}** |`
    );
    const totalInput = tokens.totals.inputTokens + tokens.totals.cacheReadTokens;
    const cacheRate = totalInput > 0 ? ((tokens.totals.cacheReadTokens / totalInput) * 100).toFixed(1) : "0.0";
    lines.push("");
    lines.push(
      `> *Ghi chú \`[Measured]\`: Tỷ lệ hit Prompt Cache trên subagents đạt **${cacheRate}%**. Các cột \`Input mới\`, \`Cache Read\`, \`Output\` được tách riêng theo đúng log hệ thống để phản ánh trung thực chi phí, không gộp chung hoặc suy đoán.*`
    );
  } else {
    lines.push(
      `- *Không có dữ liệu token cục bộ (\`${tokens.reason}\`) — chỉ giữ số đo thời gian từ \`ACTIVITY_LOG.jsonl\`.*`
    );
  }
  lines.push("");
  return lines.join("\n");
}

function upsertHandoverSection(handoverPath, sectionMd) {
  const startMarker = "<!-- VTC_METRICS_START -->";
  const endMarker = "<!-- VTC_METRICS_END -->";
  const block = `${startMarker}\n${sectionMd.trimEnd()}\n${endMarker}\n`;

  if (!fs.existsSync(handoverPath)) {
    fs.writeFileSync(handoverPath, `# Handover Metrics\n\n${block}`, "utf8");
    return;
  }
  const existing = fs.readFileSync(handoverPath, "utf8");
  const startIdx = existing.indexOf(startMarker);
  const endIdx = existing.indexOf(endMarker);
  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    const updated =
      existing.slice(0, startIdx) +
      block +
      existing.slice(endIdx + endMarker.length).replace(/^\r?\n/, "");
    fs.writeFileSync(handoverPath, updated, "utf8");
  } else {
    const sep = existing.endsWith("\n") ? "\n" : "\n\n";
    fs.writeFileSync(handoverPath, `${existing}${sep}${block}`, "utf8");
  }
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    console.log(
      "Usage: node scripts/metrics.mjs --project <dir> [--company-dir <dir>] [--conversation <id>] [--since <iso>] [--until <iso>] [--append-handover] [--out <file>] [--json]"
    );
    return;
  }

  const projectRoot = path.resolve(opts.project);
  const companyDir = opts.companyDir
    ? path.resolve(opts.companyDir)
    : path.join(projectRoot, ".company");

  if (!fs.existsSync(companyDir)) {
    console.error(`[ERROR] .company directory not found: ${companyDir}`);
    process.exit(1);
  }

  const activity = collectActivityMetrics(companyDir);

  const explicitSince = parseIsoMs(opts.since);
  const explicitUntil = parseIsoMs(opts.until);
  const marginMs = 15 * 60 * 1000;
  const sinceMs = Number.isFinite(explicitSince)
    ? explicitSince
    : Number.isFinite(activity.minMs)
      ? activity.minMs - marginMs
      : NaN;
  const untilMs = Number.isFinite(explicitUntil)
    ? explicitUntil
    : Number.isFinite(activity.maxMs)
      ? activity.maxMs + marginMs
      : NaN;

  const tokens = collectTranscriptMetrics({
    brainDir: opts.brainDir,
    projectRoot,
    conversationId: opts.conversation,
    sinceMs,
    untilMs,
  });

  const report = {
    generatedAt: new Date().toISOString(),
    projectName: activity.backlogSummary?.projectName || path.basename(projectRoot),
    activity,
    tokens,
  };

  const output = opts.json ? JSON.stringify(report, null, 2) : renderMarkdown(report);

  if (opts.appendHandover) {
    const handoverPath = path.join(companyDir, "HANDOVER.md");
    upsertHandoverSection(handoverPath, renderMarkdown(report));
    console.log(`[OK] Updated metrics section in ${handoverPath}`);
  }
  if (opts.out) {
    fs.mkdirSync(path.dirname(path.resolve(opts.out)), { recursive: true });
    fs.writeFileSync(path.resolve(opts.out), output + "\n", "utf8");
    console.log(`[OK] Wrote metrics report to ${path.resolve(opts.out)}`);
  }
  if (!opts.appendHandover && !opts.out) {
    console.log(output);
  }
}

main();
