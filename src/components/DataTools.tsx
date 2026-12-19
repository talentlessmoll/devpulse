import React, { useMemo, useState } from 'react';
import { format as formatSql } from 'sql-formatter';
import { diffLines } from 'diff';
import { Check, Copy } from 'lucide-react';

export function CopyBtn({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      type="button"
      disabled={!text}
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setOk(true);
        window.setTimeout(() => setOk(false), 1400);
      }}
      className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-gridline-hi bg-pane text-[11px] font-mono text-ink hover:border-bp hover:text-bp cursor-pointer disabled:opacity-40"
    >
      {ok ? <Check className="w-3 h-3 text-bp" /> : <Copy className="w-3 h-3" />}
      {ok ? 'Copied' : label}
    </button>
  );
}

const inputCls =
  'w-full rounded border border-gridline bg-well px-3 py-2 font-mono text-xs text-ink placeholder:text-muted/70 focus:border-bp focus:outline-none';

function sortKeysDeep(val: unknown): unknown {
  if (Array.isArray(val)) return val.map(sortKeysDeep);
  if (val && typeof val === 'object') {
    const out: Record<string, unknown> = {};
    for (const k of Object.keys(val as Record<string, unknown>).sort()) {
      out[k] = sortKeysDeep((val as Record<string, unknown>)[k]);
    }
    return out;
  }
  return val;
}

export function JSONTool() {
  const [raw, setRaw] = useState('{"name":"HexaKit","version":2,"local":true,"tools":["json","sql","jwt"]}');
  const [indent, setIndent] = useState(2);
  const [sorted, setSorted] = useState(false);

  const parsed = useMemo(() => {
    try {
      const obj = JSON.parse(raw);
      const finalObj = sorted ? sortKeysDeep(obj) : obj;
      return {
        ok: true,
        pretty: JSON.stringify(finalObj, null, indent),
        mini: JSON.stringify(finalObj),
        error: '',
      };
    } catch (e) {
      return { ok: false, pretty: '', mini: '', error: e instanceof Error ? e.message : 'Invalid JSON' };
    }
  }, [raw, indent, sorted]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => parsed.ok && setRaw(parsed.pretty)} className="px-3 py-1.5 rounded bg-bp text-white text-xs font-medium cursor-pointer">Beautify</button>
        <button type="button" onClick={() => parsed.ok && setRaw(parsed.mini)} className="px-3 py-1.5 rounded border border-gridline-hi bg-pane text-xs font-medium cursor-pointer">Minify</button>
        <select value={indent} onChange={(e) => setIndent(Number(e.target.value))} className="px-2 py-1.5 rounded border border-gridline bg-pane text-xs font-mono">
          <option value={2}>2 spaces</option>
          <option value={4}>4 spaces</option>
        </select>
        <label className="inline-flex items-center gap-1.5 text-xs text-muted cursor-pointer ml-1">
          <input type="checkbox" checked={sorted} onChange={(e) => setSorted(e.target.checked)} className="accent-bp" />
          Sort keys
        </label>
        <span className={`ml-auto font-mono text-[11px] ${parsed.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}`}>
          {parsed.ok ? `VALID · ${parsed.mini.length} B` : parsed.error}
        </span>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <div className="flex justify-between items-center"><span className="font-mono text-[10px] uppercase tracking-wider text-muted">Input</span></div>
          <textarea value={raw} onChange={(e) => setRaw(e.target.value)} rows={12} className={inputCls} />
        </div>
        <div className="space-y-1.5">
          <div className="flex justify-between items-center">
            <span className="font-mono text-[10px] uppercase tracking-wider text-muted">Formatted Output</span>
            <CopyBtn text={parsed.pretty} />
          </div>
          <textarea readOnly value={parsed.pretty || parsed.error} rows={12} className={inputCls} />
        </div>
      </div>
    </div>
  );
}

export function SQLTool() {
  const [raw, setRaw] = useState("SELECT u.id, u.name, COUNT(o.id) AS orders FROM users u LEFT JOIN orders o ON o.user_id = u.id WHERE u.active = 1 GROUP BY u.id ORDER BY orders DESC LIMIT 25;");
  const [lang, setLang] = useState<'sql' | 'postgresql' | 'mysql' | 'sqlite'>('sql');
  const [upper, setUpper] = useState(true);

  const formatted = useMemo(() => {
    try {
      return { text: formatSql(raw, { language: lang, keywordCase: upper ? 'upper' : 'preserve' }), err: '' };
    } catch (e) {
      return { text: '', err: e instanceof Error ? e.message : 'Formatting error' };
    }
  }, [raw, lang, upper]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <select value={lang} onChange={(e) => setLang(e.target.value as 'sql' | 'postgresql' | 'mysql' | 'sqlite')} className="px-2.5 py-1.5 rounded border border-gridline bg-pane text-xs font-mono">
          <option value="sql">Standard SQL</option>
          <option value="postgresql">PostgreSQL</option>
          <option value="mysql">MySQL</option>
          <option value="sqlite">SQLite</option>
        </select>
        <label className="inline-flex items-center gap-1.5 text-xs text-muted cursor-pointer">
          <input type="checkbox" checked={upper} onChange={(e) => setUpper(e.target.checked)} className="accent-bp" />
          Uppercase keywords
        </label>
        <div className="ml-auto"><CopyBtn text={formatted.text} /></div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <textarea value={raw} onChange={(e) => setRaw(e.target.value)} rows={10} className={inputCls} />
        <textarea readOnly value={formatted.text || formatted.err} rows={10} className={inputCls} />
      </div>
    </div>
  );
}

export function RegexTool() {
  const [pattern, setPattern] = useState('\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}\\b');
  const [flags, setFlags] = useState('g');
  const [text, setText] = useState('Reach out to dev@hexaro.name.ng or support@vive.name.ng today.');

  const analysis = useMemo(() => {
    try {
      const safeFlags = flags.includes('g') ? flags : flags + 'g';
      const re = new RegExp(pattern, safeFlags);
      const matches: { match: string; index: number; groups: string[] }[] = [];
      let m: RegExpExecArray | null;
      let guard = 0;
      while ((m = re.exec(text)) !== null && guard < 200) {
        matches.push({ match: m[0], index: m.index, groups: m.slice(1) });
        if (m[0].length === 0) re.lastIndex++;
        guard++;
      }
      return { matches, err: '' };
    } catch (e) {
      return { matches: [], err: e instanceof Error ? e.message : 'Invalid regex' };
    }
  }, [pattern, flags, text]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-9">
          <span className="block font-mono text-[10px] uppercase text-muted mb-1">Pattern</span>
          <input value={pattern} onChange={(e) => setPattern(e.target.value)} className={inputCls} />
        </div>
        <div className="sm:col-span-3">
          <span className="block font-mono text-[10px] uppercase text-muted mb-1">Flags</span>
          <input value={flags} onChange={(e) => setFlags(e.target.value)} placeholder="gim" className={inputCls} />
        </div>
      </div>
      {analysis.err && <p className="text-xs font-mono text-red-500">{analysis.err}</p>}
      <div>
        <span className="block font-mono text-[10px] uppercase text-muted mb-1">Test String</span>
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={5} className={inputCls} />
      </div>
      <div className="rounded border border-gridline bg-well p-3 space-y-2">
        <div className="font-mono text-[10px] uppercase text-muted">
          Matches ({analysis.matches.length})
        </div>
        {analysis.matches.length === 0 ? (
          <p className="text-xs text-muted italic">No matches found.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {analysis.matches.map((m, i) => (
              <span key={i} className="px-2 py-1 rounded border border-bp/40 bg-bp-soft font-mono text-xs text-ink">
                <span className="text-bp mr-1">@{m.index}</span>
                {m.match}
                {m.groups.length > 0 && <span className="text-muted ml-1">({m.groups.join(', ')})</span>}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function DiffTool() {
  const [a, setA] = useState('host: hexaro.name.ng\nport: 443\ntheme: legacy-dark\ncache: false');
  const [b, setB] = useState('host: hexaro.name.ng\nport: 443\ntheme: blueprint-v2\ncache: true\nedge: cloudflare');

  const parts = useMemo(() => diffLines(a, b), [a, b]);
  const stats = useMemo(() => {
    let added = 0, removed = 0;
    for (const p of parts) {
      const n = p.value.split('\n').filter((l, i, arr) => i < arr.length - 1 || l !== '').length;
      if (p.added) added += n;
      if (p.removed) removed += n;
    }
    return { added, removed };
  }, [parts]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <span className="block font-mono text-[10px] uppercase text-muted mb-1">Original (A)</span>
          <textarea value={a} onChange={(e) => setA(e.target.value)} rows={6} className={inputCls} />
        </div>
        <div>
          <span className="block font-mono text-[10px] uppercase text-muted mb-1">Modified (B)</span>
          <textarea value={b} onChange={(e) => setB(e.target.value)} rows={6} className={inputCls} />
        </div>
      </div>
      <div className="rounded border border-gridline bg-well overflow-hidden">
        <div className="px-3 py-2 border-b border-gridline flex items-center justify-between font-mono text-[11px]">
          <span className="uppercase text-muted">Unified Diff</span>
          <span className="space-x-3">
            <span className="text-emerald-600 dark:text-emerald-400">+{stats.added}</span>
            <span className="text-red-500">−{stats.removed}</span>
          </span>
        </div>
        <pre className="p-3 font-mono text-xs overflow-x-auto leading-relaxed">
          {parts.map((p, i) => (
            <div
              key={i}
              className={`px-2 whitespace-pre-wrap ${
                p.added
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : p.removed
                  ? 'bg-red-500/15 text-red-700 dark:text-red-300'
                  : 'text-muted'
              }`}
            >
              {p.value.split('\n').filter((l, idx, arr) => idx < arr.length - 1 || l !== '').map((l, j) => (
                <div key={j}>{p.added ? '+ ' : p.removed ? '- ' : '  '}{l}</div>
              ))}
            </div>
          ))}
        </pre>
      </div>
    </div>
  );
}

export function JWTTool() {
  const [token, setToken] = useState(
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJvc2F5dWtpIiwicm9sZSI6ImJ1aWxkZXIiLCJpYXQiOjE3OTc2ODcyMDAsImV4cCI6MTg5NzY4NzIwMH0.signature-placeholder',
  );

  const decoded = useMemo(() => {
    const parts = token.trim().split('.');
    if (parts.length < 2) return { err: 'JWT must have at least header.payload segments.' };
    try {
      const dec = (s: string) => {
        const b = s.replace(/-/g, '+').replace(/_/g, '/');
        return JSON.parse(decodeURIComponent(escape(atob(b + '='.repeat((4 - (b.length % 4)) % 4)))));
      };
      const header = dec(parts[0]);
      const payload = dec(parts[1]);
      const exp = typeof payload.exp === 'number' ? payload.exp * 1000 : null;
      const expired = exp ? Date.now() > exp : null;
      return { header, payload, signature: parts[2] || '', exp, expired, err: '' };
    } catch {
      return { err: 'Could not decode Base64URL JSON segments.' };
    }
  }, [token]);

  return (
    <div className="space-y-4">
      <div>
        <span className="block font-mono text-[10px] uppercase text-muted mb-1">JWT Token (decoded 100% locally)</span>
        <textarea value={token} onChange={(e) => setToken(e.target.value)} rows={4} className={inputCls} />
      </div>
      {decoded.err ? (
        <p className="text-xs font-mono text-red-500">{decoded.err}</p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded border border-gridline bg-well p-3 space-y-2">
            <div className="flex justify-between items-center">
              <span className="font-mono text-[10px] uppercase text-bp font-semibold">Header</span>
              <CopyBtn text={JSON.stringify(decoded.header, null, 2)} />
            </div>
            <pre className="font-mono text-xs text-ink overflow-x-auto">{JSON.stringify(decoded.header, null, 2)}</pre>
          </div>
          <div className="rounded border border-gridline bg-well p-3 space-y-2">
            <div className="flex justify-between items-center">
              <span className="font-mono text-[10px] uppercase text-bp font-semibold">Payload</span>
              <div className="flex items-center gap-2">
                {decoded.exp && (
                  <span className={`font-mono text-[10px] px-1.5 py-0.5 rounded border ${decoded.expired ? 'border-red-500/40 text-red-500' : 'border-emerald-500/40 text-emerald-600 dark:text-emerald-400'}`}>
                    {decoded.expired ? 'EXPIRED' : 'ACTIVE'} · {new Date(decoded.exp).toISOString().slice(0, 10)}
                  </span>
                )}
                <CopyBtn text={JSON.stringify(decoded.payload, null, 2)} />
              </div>
            </div>
            <pre className="font-mono text-xs text-ink overflow-x-auto">{JSON.stringify(decoded.payload, null, 2)}</pre>
          </div>
        </div>
      )}
    </div>
  );
}

function inferTs(val: unknown, name = 'Root'): string {
  if (val === null) return 'null';
  if (Array.isArray(val)) return val.length ? `${inferTs(val[0], name)}[]` : 'unknown[]';
  if (typeof val === 'object') {
    const lines = Object.entries(val as Record<string, unknown>).map(
      ([k, v]) => `  ${/^[a-zA-Z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)}: ${inferTs(v, k)};`,
    );
    return `{\n${lines.join('\n')}\n}`;
  }
  return typeof val;
}

function inferZod(val: unknown): string {
  if (val === null) return 'z.null()';
  if (Array.isArray(val)) return val.length ? `z.array(${inferZod(val[0])})` : 'z.array(z.unknown())';
  if (typeof val === 'object') {
    const lines = Object.entries(val as Record<string, unknown>).map(
      ([k, v]) => `  ${/^[a-zA-Z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)}: ${inferZod(v)},`,
    );
    return `z.object({\n${lines.join('\n')}\n})`;
  }
  if (typeof val === 'string') return 'z.string()';
  if (typeof val === 'number') return 'z.number()';
  if (typeof val === 'boolean') return 'z.boolean()';
  return 'z.unknown()';
}

export function SchemaTool() {
  const [raw, setRaw] = useState('{"id":1,"username":"osayuki","active":true,"roles":["admin","builder"],"score":98.5}');
  const [kind, setKind] = useState<'ts' | 'zod'>('ts');

  const out = useMemo(() => {
    try {
      const obj = JSON.parse(raw);
      return kind === 'ts' ? `export interface Root ${inferTs(obj)}` : `import { z } from 'zod';\n\nexport const RootSchema = ${inferZod(obj)};`;
    } catch (e) {
      return e instanceof Error ? `// ${e.message}` : '// Invalid JSON';
    }
  }, [raw, kind]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="inline-flex rounded border border-gridline bg-well p-0.5 text-xs">
          <button type="button" onClick={() => setKind('ts')} className={`px-3 py-1 rounded-[3px] cursor-pointer ${kind === 'ts' ? 'bg-pane text-bp font-semibold border border-gridline-hi' : 'text-muted'}`}>TypeScript</button>
          <button type="button" onClick={() => setKind('zod')} className={`px-3 py-1 rounded-[3px] cursor-pointer ${kind === 'zod' ? 'bg-pane text-bp font-semibold border border-gridline-hi' : 'text-muted'}`}>Zod Schema</button>
        </div>
        <CopyBtn text={out} />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <textarea value={raw} onChange={(e) => setRaw(e.target.value)} rows={10} className={inputCls} />
        <textarea readOnly value={out} rows={10} className={inputCls} />
      </div>
    </div>
  );
}
