import React, { useMemo, useState } from 'react';
import cronstrue from 'cronstrue';
import { CopyBtn } from './DataTools';

const inputCls =
  'w-full rounded border border-gridline bg-well px-3 py-2 font-mono text-xs text-ink placeholder:text-muted/70 focus:border-bp focus:outline-none';

export function CronTool() {
  const [expr, setExpr] = useState('*/15 9-17 * * 1-5');
  const human = useMemo(() => {
    try {
      return { text: cronstrue.toString(expr, { throwExceptionOnParseError: true }), err: '' };
    } catch (e) {
      return { text: '', err: e instanceof Error ? e.message : 'Invalid cron expression' };
    }
  }, [expr]);

  const presets = ['*/5 * * * *', '0 9 * * 1-5', '0 0 * * *', '30 2 1 * *', '0 */6 * * *'];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {presets.map((p) => (
          <button key={p} type="button" onClick={() => setExpr(p)} className="px-2.5 py-1 rounded border border-gridline bg-pane font-mono text-[11px] hover:border-bp cursor-pointer">
            {p}
          </button>
        ))}
      </div>
      <input value={expr} onChange={(e) => setExpr(e.target.value)} className={`${inputCls} text-base`} placeholder="* * * * *" />
      <div className="rounded border border-gridline bg-well p-5">
        <div className="font-mono text-[10px] uppercase text-muted mb-1">Human Schedule</div>
        <p className={`text-lg font-medium ${human.err ? 'text-red-500 text-sm font-mono' : 'text-bp'}`}>
          {human.text || human.err}
        </p>
        <p className="font-mono text-[11px] text-muted mt-3">Fields: minute · hour · day-of-month · month · day-of-week</p>
      </div>
    </div>
  );
}

export function URLTool() {
  const [raw, setRaw] = useState('https://hexaro.name.ng/tools/query?ref=hexakit&page=2&theme=blueprint#top');
  const parsed = useMemo(() => {
    try {
      const u = new URL(raw);
      return {
        ok: true,
        rows: [
          ['protocol', u.protocol],
          ['origin', u.origin],
          ['host', u.host],
          ['pathname', u.pathname],
          ['hash', u.hash || '—'],
        ],
        params: Array.from(u.searchParams.entries()),
      };
    } catch {
      return { ok: false, rows: [], params: [] };
    }
  }, [raw]);

  return (
    <div className="space-y-4">
      <input value={raw} onChange={(e) => setRaw(e.target.value)} className={inputCls} />
      {!parsed.ok ? (
        <p className="text-xs font-mono text-red-500">Enter a valid URL including protocol (https://).</p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded border border-gridline bg-well divide-y divide-gridline font-mono text-xs">
            {parsed.rows.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3 px-3 py-2">
                <span className="text-muted uppercase">{k}</span>
                <span className="text-ink break-all text-right">{v}</span>
              </div>
            ))}
          </div>
          <div className="rounded border border-gridline bg-well divide-y divide-gridline font-mono text-xs">
            <div className="px-3 py-2 text-[10px] uppercase text-bp font-semibold">Query Parameters ({parsed.params.length})</div>
            {parsed.params.length === 0 ? (
              <div className="px-3 py-3 text-muted italic">No query params.</div>
            ) : (
              parsed.params.map(([k, v], i) => (
                <div key={i} className="flex justify-between gap-3 px-3 py-2">
                  <span className="text-ink font-semibold">{k}</span>
                  <span className="text-muted break-all">{v}</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function TableTool() {
  const [rows, setRows] = useState<string[][]>([
    ['Tool', 'Category', 'Status'],
    ['HexaKit', 'Developer', 'Live'],
    ['CryptCore', 'Security', 'Live'],
    ['Cipher', 'Classical', 'Live'],
  ]);

  const md = useMemo(() => {
    if (!rows.length) return '';
    const line = (r: string[]) => `| ${r.map((c) => c || ' ').join(' | ')} |`;
    const sep = `| ${rows[0].map(() => '---').join(' | ')} |`;
    return [line(rows[0]), sep, ...rows.slice(1).map(line)].join('\n');
  }, [rows]);

  const updateCell = (r: number, c: number, val: string) => {
    setRows((prev) => prev.map((row, ri) => (ri === r ? row.map((cell, ci) => (ci === c ? val : cell)) : row)));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setRows((r) => [...r, Array(r[0].length).fill('')])} className="px-2.5 py-1 rounded border border-gridline bg-pane text-xs cursor-pointer">+ Row</button>
        <button type="button" onClick={() => setRows((r) => r.map((row) => [...row, '']))} className="px-2.5 py-1 rounded border border-gridline bg-pane text-xs cursor-pointer">+ Col</button>
        <div className="ml-auto"><CopyBtn text={md} label="Copy Markdown" /></div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <tbody>
            {rows.map((row, ri) => (
              <tr key={ri}>
                {row.map((cell, ci) => (
                  <td key={ci} className="p-0.5">
                    <input
                      value={cell}
                      onChange={(e) => updateCell(ri, ci, e.target.value)}
                      className={`w-full px-2.5 py-1.5 rounded border text-xs font-mono ${ri === 0 ? 'bg-bp-soft border-bp/30 font-semibold' : 'bg-well border-gridline'}`}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <pre className="rounded border border-gridline bg-well p-3 font-mono text-xs overflow-x-auto">{md}</pre>
    </div>
  );
}

export function HTMLEntityTool() {
  const [input, setInput] = useState('<div class="card">Hello & "Welcome"</div>');
  const [mode, setMode] = useState<'enc' | 'dec'>('enc');
  const out = useMemo(() => {
    if (mode === 'enc') {
      return input.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }
    return new DOMParser().parseFromString(input, 'text/html').documentElement.textContent ?? '';
  }, [input, mode]);

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div className="inline-flex rounded border border-gridline bg-well p-0.5 text-xs">
          <button type="button" onClick={() => setMode('enc')} className={`px-3 py-1 rounded-[3px] cursor-pointer ${mode === 'enc' ? 'bg-pane text-bp font-semibold border border-gridline-hi' : 'text-muted'}`}>Escape</button>
          <button type="button" onClick={() => setMode('dec')} className={`px-3 py-1 rounded-[3px] cursor-pointer ${mode === 'dec' ? 'bg-pane text-bp font-semibold border border-gridline-hi' : 'text-muted'}`}>Unescape</button>
        </div>
        <CopyBtn text={out} />
      </div>
      <textarea value={input} onChange={(e) => setInput(e.target.value)} rows={4} className={inputCls} />
      <textarea readOnly value={out} rows={4} className={inputCls} />
    </div>
  );
}

export function EntropyTool() {
  const [pw, setPw] = useState('');
  const pool =
    (/[a-z]/.test(pw) ? 26 : 0) +
    (/[A-Z]/.test(pw) ? 26 : 0) +
    (/[0-9]/.test(pw) ? 10 : 0) +
    (/[^a-zA-Z0-9]/.test(pw) ? 33 : 0);
  const bits = pw ? Math.round(pw.length * Math.log2(pool || 26)) : 0;
  const pct = Math.min(100, Math.round((bits / 100) * 100));
  const label = bits >= 80 ? 'Strong' : bits >= 56 ? 'Fair' : bits > 0 ? 'Weak' : 'Empty';

  return (
    <div className="space-y-4 max-w-xl">
      <input value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Type a password to estimate bits of entropy..." className={inputCls} />
      <div className="h-2 rounded-full bg-well border border-gridline overflow-hidden">
        <div className={`h-full transition-all ${bits >= 80 ? 'bg-emerald-500' : bits >= 56 ? 'bg-amber-500' : 'bg-red-500'}`} style={{ width: `${pct}%` }} />
      </div>
      <div className="grid grid-cols-3 gap-3 font-mono text-center">
        <div className="rounded border border-gridline bg-well p-3"><div className="text-[10px] text-muted uppercase">Bits</div><div className="text-xl font-semibold text-bp">{bits}</div></div>
        <div className="rounded border border-gridline bg-well p-3"><div className="text-[10px] text-muted uppercase">Pool</div><div className="text-xl font-semibold">{pool}</div></div>
        <div className="rounded border border-gridline bg-well p-3"><div className="text-[10px] text-muted uppercase">Rating</div><div className="text-sm font-semibold mt-1">{label}</div></div>
      </div>
    </div>
  );
}

const FIRST = ['Ada', 'Tunde', 'Maya', 'Kenji', 'Elena', 'Seyi', 'Nadia', 'Liam', 'Zara', 'Omar', 'Iris', 'Jude'];
const LAST = ['Okafor', 'Sato', 'Vance', 'Mensah', 'Chen', 'Reyes', 'Adebayo', 'Novak', 'Kerr', 'Ali'];
const ROLES = ['engineer', 'designer', 'analyst', 'maintainer', 'operator'];

export function MockTool() {
  const [count, setCount] = useState(8);
  const [seed, setSeed] = useState(1);

  const data = useMemo(() => {
    const out = [];
    for (let i = 0; i < count; i++) {
      const f = FIRST[(i * 7 + seed * 3) % FIRST.length];
      const l = LAST[(i * 5 + seed * 11) % LAST.length];
      out.push({
        id: crypto.randomUUID(),
        name: `${f} ${l}`,
        email: `${f.toLowerCase()}.${l.toLowerCase()}@example.org`,
        role: ROLES[(i + seed) % ROLES.length],
        active: (i + seed) % 4 !== 0,
      });
    }
    return JSON.stringify(out, null, 2);
  }, [count, seed]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <label className="text-xs font-mono">Rows: <input type="number" min={1} max={50} value={count} onChange={(e) => setCount(Math.max(1, Math.min(50, Number(e.target.value))))} className="w-16 ml-1 px-2 py-1 rounded border border-gridline bg-pane" /></label>
        <button type="button" onClick={() => setSeed((s) => s + 1)} className="px-3 py-1.5 rounded bg-bp text-white text-xs font-medium cursor-pointer">Regenerate</button>
        <div className="ml-auto"><CopyBtn text={data} label="Copy JSON" /></div>
      </div>
      <textarea readOnly value={data} rows={14} className={inputCls} />
    </div>
  );
}
