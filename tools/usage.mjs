// Token/cost report per Claude Code chat of this repo (workflow overhaul stage 0; see docs/token-baseline.md).
//
//   node tools/usage.mjs                    # every chat, oldest first
//   node tools/usage.mjs --since 2026-10-13 # first prompt on/after this date
//   node tools/usage.mjs --md               # markdown table, to paste into docs/token-baseline.md
//
// Cost ($) comes from ccusage (pinned below), which already folds subagent transcripts into their parent chat.
// Every other column is read from the transcripts in ~/.claude/projects/<this repo>* (main + subagents/,
// deduped by message id):
//   turns  = prompts typed in the chat            calls = API requests (main + subagents)
//   ctx    = start / average / max context per request in k tokens (cache read + cache write + input). Every
//            request re-reads the whole context, so avg ctx x calls ~ cache-read tokens, the biggest cost line.
//   cw M   = cache-write tokens (a pause longer than the cache lifetime rewrites the whole context)
//   docs   = ~k tokens of doc text pulled into context (Read of .md/.txt/.json, cat/sed/head/grep of them), chars/4
//   proto  = ~k tokens pulled in from prototypes/*.html (Read, Grep, cat/sed/head/grep), chars/4
//   html w = Write/Edit calls on prototypes/*.html (whole-file writes count once each)

import { execSync } from 'node:child_process';
import { createReadStream, existsSync, readdirSync, statSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { homedir } from 'node:os';
import { join } from 'node:path';

const CCUSAGE = 'ccusage@20.0.30';
const PROJECT_RE = /^E--Documents-My-Docs-GameDev-Brainstorm-Frogxel3D-HTML/;
const ROOT = join(homedir(), '.claude', 'projects');
const DOC_EXT = /\.(md|txt|json)\b/i;
const PROTO = /prototypes[\\/][^\s"']*\.html/i;
const SHELL_READ = /\b(cat|sed|head|tail|grep|rg|awk|Get-Content|Select-String)\b/;

const args = process.argv.slice(2);
const opt = { md: args.includes('--md'), since: args.includes('--since') ? args[args.indexOf('--since') + 1] : '' };

function ccusageSessions() {
  const out = execSync(`npx -y ${CCUSAGE} claude session --json`, { encoding: 'utf8', maxBuffer: 1 << 28 });
  const res = new Map();
  for (const s of JSON.parse(out).sessions) {
    const parts = s.projectPath.split(/[\\/]/);
    if (!PROJECT_RE.test(parts[0])) continue;
    const sid = parts.length > 1 ? parts[1] : s.sessionId;
    const r = res.get(sid) ?? { cost: 0, first: s.firstActivity, dir: parts[0] };
    r.cost += s.totalCost;
    if (s.firstActivity < r.first) r.first = s.firstActivity;
    res.set(sid, r);
  }
  return res;
}

const textOf = c => typeof c === 'string' ? c
  : Array.isArray(c) ? c.filter(x => x && typeof x === 'object').map(x => textOf(x.text ?? x.content ?? '')).join(' ')
  : '';

function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap(n => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : n.endsWith('.jsonl') ? [p] : [];
  });
}

// seen = message keys already counted, shared across chats: a forked/resumed chat repeats its parent's messages
// and ccusage counts them once, for the chat it saw first, so chats are scanned in firstActivity order.
async function scan(dir, sid, seen) {
  const main = join(ROOT, dir, sid + '.jsonl');
  const files = [main, ...walk(join(ROOT, dir, sid, 'subagents'))];
  const st = { title: '', prompt: '', first: '', turns: 0, calls: 0, ctxSum: 0, ctxMax: 0, ctxStart: 0, cr: 0, cw: 0,
    out: 0, docChars: 0, protoChars: 0, htmlWrites: 0, models: new Set() };
  const docTools = new Set(), protoTools = new Set();
  for (const f of files) {
    const isMain = f === main;
    for await (const line of createInterface({ input: createReadStream(f, 'utf8'), crlfDelay: Infinity })) {
      let e;
      try { e = JSON.parse(line); } catch { continue; }
      const t = e.type;
      if ((t === 'custom-title' || t === 'ai-title') && isMain && (t === 'custom-title' || !st.title))
        st.title = e.customTitle || e.aiTitle || st.title;
      const msg = e.message || {};
      if (t === 'assistant') {
        for (const c of msg.content || []) {
          if (!c || c.type !== 'tool_use') continue;
          const inp = c.input || {};
          const path = inp.file_path || inp.path || '';
          const cmd = inp.command || '';
          if ((c.name === 'Write' || c.name === 'Edit') && PROTO.test(path)) st.htmlWrites++;
          if ((c.name === 'Read' || c.name === 'Grep') && PROTO.test(path)) protoTools.add(c.id);
          else if ((c.name === 'Bash' || c.name === 'PowerShell') && SHELL_READ.test(cmd) && PROTO.test(cmd)) protoTools.add(c.id);
          else if (c.name === 'Read' && DOC_EXT.test(path)) docTools.add(c.id);
          else if ((c.name === 'Bash' || c.name === 'PowerShell') && SHELL_READ.test(cmd) && DOC_EXT.test(cmd)) docTools.add(c.id);
        }
        const u = msg.usage;
        const key = `${msg.id}|${e.requestId}`;
        if (!u || seen.has(key)) continue;
        seen.add(key);
        const ctx = (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0);
        st.calls++;
        if (isMain && !st.ctxStart) st.ctxStart = ctx;
        st.ctxSum += ctx;
        st.ctxMax = Math.max(st.ctxMax, ctx);
        st.cr += u.cache_read_input_tokens || 0;
        st.cw += u.cache_creation_input_tokens || 0;
        st.out += u.output_tokens || 0;
        if ((msg.model || '').startsWith('claude')) st.models.add(msg.model.replace('claude-', ''));
      } else if (t === 'user') {
        const content = msg.content;
        if (Array.isArray(content)) {
          for (const c of content) {
            if (!c || c.type !== 'tool_result') continue;
            if (protoTools.has(c.tool_use_id)) st.protoChars += textOf(c.content).length;
            else if (docTools.has(c.tool_use_id)) st.docChars += textOf(c.content).length;
          }
        }
        if (!isMain || e.isMeta || e.isSidechain) continue;
        if (Array.isArray(content) && content.some(c => c && c.type === 'tool_result')) continue;
        const txt = textOf(content).trim();
        if (!txt || (txt.startsWith('<') && !txt.includes('<command-name>') && !txt.includes('<pasted_content'))) continue;
        const pk = 'prompt|' + e.uuid;
        if (seen.has(pk)) continue;
        seen.add(pk);
        st.turns++;
        if (!st.prompt) { st.prompt = txt.split(/\s+/).join(' '); st.first = e.timestamp || ''; }
      }
    }
  }
  return st;
}

const costs = ccusageSessions();
const rows = [], seen = new Set();
const order = [...costs.keys()].filter(s => existsSync(join(ROOT, costs.get(s).dir, s + '.jsonl')))
  .sort((a, b) => costs.get(a).first.localeCompare(costs.get(b).first));
for (const sid of order) {
  const c = costs.get(sid);
  const st = await scan(c.dir, sid, seen);
  const first = st.first || c.first;
  if (first.slice(0, 10) < opt.since) continue;
  rows.push({ first, sid, cost: c.cost, st });
}
rows.sort((a, b) => a.first.localeCompare(b.first));

const head = ['date', 'chat', 'model', '$', 'turns', 'calls', 'start ctx k', 'avg ctx k', 'max ctx k', 'cache rd M',
  'cw M', 'out k', 'docs ~k', 'proto ~k', 'html w', 'title'];
let tot = 0;
const lines = rows.map(({ first, sid, cost, st }) => {
  tot += cost;
  const calls = Math.max(st.calls, 1);
  return [first.slice(0, 10), sid.slice(0, 8), [...st.models].sort().join(',') || '-', cost.toFixed(2), String(st.turns),
    String(st.calls), (st.ctxStart / 1e3).toFixed(0), (st.ctxSum / calls / 1e3).toFixed(0), (st.ctxMax / 1e3).toFixed(0),
    (st.cr / 1e6).toFixed(1), (st.cw / 1e6).toFixed(1), (st.out / 1e3).toFixed(0), (st.docChars / 4e3).toFixed(0),
    (st.protoChars / 4e3).toFixed(0), String(st.htmlWrites), (st.title || st.prompt).slice(0, 60)];
});
if (opt.md) {
  console.log('| ' + head.join(' | ') + ' |');
  console.log('|' + head.map(() => '---').join('|') + '|');
  for (const r of lines) console.log('| ' + r.map(x => x.replaceAll('|', '/')).join(' | ') + ' |');
} else {
  const w = head.map((_, i) => Math.max(...[head, ...lines].map(r => r[i].length)));
  for (const r of [head, ...lines])
    console.log(r.map((x, i) => [0, 1, 2, 15].includes(i) ? x.padEnd(w[i]) : x.padStart(w[i])).join('  '));
}
console.error(`\n${rows.length} chats, $${tot.toFixed(2)} (ccusage)`);
