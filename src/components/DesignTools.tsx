import React, { useMemo, useState } from 'react';
import { CopyBtn } from './DataTools';

const inputCls =
  'w-full rounded border border-gridline bg-well px-3 py-2 font-mono text-xs text-ink placeholder:text-muted/70 focus:border-bp focus:outline-none';

function hexToRgb(hex: string): [number, number, number] | null {
  const c = hex.replace('#', '').trim();
  const full = c.length === 3 ? c.split('').map((x) => x + x).join('') : c;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
  return [parseInt(full.slice(0, 2), 16), parseInt(full.slice(2, 4), 16), parseInt(full.slice(4, 6), 16)];
}

function luminance([r, g, b]: [number, number, number]): number {
  const f = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

export function UnitTool() {
  const [px, setPx] = useState(16);
  const [base, setBase] = useState(16);
  const [fg, setFg] = useState('#0f172a');
  const [bg, setBg] = useState('#f4f7fb');

  const ratio = useMemo(() => {
    const a = hexToRgb(fg);
    const b = hexToRgb(bg);
    if (!a || !b) return null;
    const l1 = luminance(a);
    const l2 = luminance(b);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }, [fg, bg]);

  const fgRgb = hexToRgb(fg);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="rounded border border-gridline bg-well p-4 space-y-3">
        <div className="font-mono text-[10px] uppercase text-bp font-semibold">PX ↔ REM Calculator</div>
        <div className="grid grid-cols-2 gap-3">
          <label className="text-xs space-y-1">
            <span className="text-muted font-mono">Pixels</span>
            <input type="number" value={px} onChange={(e) => setPx(Number(e.target.value))} className={inputCls} />
          </label>
          <label className="text-xs space-y-1">
            <span className="text-muted font-mono">Root Base (px)</span>
            <input type="number" value={base} onChange={(e) => setBase(Math.max(1, Number(e.target.value)))} className={inputCls} />
          </label>
        </div>
        <div className="rounded border border-gridline bg-pane p-3 font-mono text-sm flex justify-between">
          <span>{(px / base).toFixed(4)}rem</span>
          <CopyBtn text={`${(px / base).toFixed(4)}rem`} />
        </div>
      </div>

      <div className="rounded border border-gridline bg-well p-4 space-y-3">
        <div className="font-mono text-[10px] uppercase text-bp font-semibold">Color &amp; WCAG Contrast</div>
        <div className="grid grid-cols-2 gap-3">
          <label className="text-xs space-y-1">
            <span className="text-muted font-mono">Foreground</span>
            <div className="flex gap-2">
              <input type="color" value={fg} onChange={(e) => setFg(e.target.value)} className="w-9 h-8 rounded border border-gridline cursor-pointer" />
              <input value={fg} onChange={(e) => setFg(e.target.value)} className={inputCls} />
            </div>
          </label>
          <label className="text-xs space-y-1">
            <span className="text-muted font-mono">Background</span>
            <div className="flex gap-2">
              <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="w-9 h-8 rounded border border-gridline cursor-pointer" />
              <input value={bg} onChange={(e) => setBg(e.target.value)} className={inputCls} />
            </div>
          </label>
        </div>
        <div className="rounded border border-gridline p-3 flex items-center justify-between" style={{ backgroundColor: bg, color: fg }}>
          <span className="text-sm font-semibold">Sample Text</span>
          <span className="font-mono text-xs">{ratio ? `${ratio.toFixed(2)}:1 ${ratio >= 4.5 ? 'AA ✓' : ratio >= 3 ? 'AA-Lg' : 'Fail'}` : 'Invalid'}</span>
        </div>
        {fgRgb && <div className="font-mono text-[11px] text-muted">rgb({fgRgb.join(', ')})</div>}
      </div>
    </div>
  );
}

export function GlassTool() {
  const [blur, setBlur] = useState(14);
  const [alpha, setAlpha] = useState(0.28);
  const [border, setBorder] = useState(0.25);

  const css = `background: rgba(255, 255, 255, ${alpha});\nbackdrop-filter: blur(${blur}px);\n-webkit-backdrop-filter: blur(${blur}px);\nborder: 1px solid rgba(255, 255, 255, ${border});`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="space-y-4">
        {[
          ['Blur', blur, 0, 40, 1, setBlur, `${blur}px`],
          ['Opacity', alpha, 0.05, 0.9, 0.01, setAlpha, `${Math.round(alpha * 100)}%`],
          ['Border Alpha', border, 0, 0.8, 0.05, setBorder, `${Math.round(border * 100)}%`],
        ].map(([label, val, min, max, step, fn, txt]) => (
          <label key={label as string} className="block space-y-1">
            <div className="flex justify-between font-mono text-xs"><span>{label as string}</span><span className="text-bp">{txt as string}</span></div>
            <input type="range" min={min as number} max={max as number} step={step as number} value={val as number} onChange={(e) => (fn as (v: number) => void)(Number(e.target.value))} className="w-full accent-bp" />
          </label>
        ))}
        <div className="rounded border border-gridline bg-well p-3 space-y-2">
          <div className="flex justify-between"><span className="font-mono text-[10px] uppercase text-muted">CSS</span><CopyBtn text={css} /></div>
          <pre className="font-mono text-xs text-ink whitespace-pre-wrap">{css}</pre>
        </div>
      </div>
      <div className="rounded-lg p-8 flex items-center justify-center min-h-[240px]" style={{ background: 'linear-gradient(135deg, #1d4ed8 0%, #0ea5e9 55%, #1e293b 100%)' }}>
        <div className="w-full max-w-xs p-6 rounded-xl text-white" style={{ background: `rgba(255,255,255,${alpha})`, backdropFilter: `blur(${blur}px)`, border: `1px solid rgba(255,255,255,${border})` }}>
          <div className="font-semibold text-base">Frosted Surface</div>
          <p className="text-xs text-white/85 mt-1">Real-time backdrop filter preview.</p>
        </div>
      </div>
    </div>
  );
}

export function ShadowTool() {
  const [y, setY] = useState(14);
  const [blur, setBlur] = useState(32);
  const [spread, setSpread] = useState(-8);
  const [alpha, setAlpha] = useState(0.2);

  const shadow = `0 2px 6px rgba(15, 23, 42, ${(alpha * 0.45).toFixed(2)}), 0 ${y}px ${blur}px ${spread}px rgba(15, 23, 42, ${alpha.toFixed(2)})`;
  const css = `box-shadow: ${shadow};`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="space-y-4">
        {[
          ['Y Offset', y, 0, 50, 1, setY, `${y}px`],
          ['Blur Radius', blur, 0, 80, 1, setBlur, `${blur}px`],
          ['Spread', spread, -24, 24, 1, setSpread, `${spread}px`],
          ['Opacity', alpha, 0.05, 0.6, 0.01, setAlpha, `${Math.round(alpha * 100)}%`],
        ].map(([label, val, min, max, step, fn, txt]) => (
          <label key={label as string} className="block space-y-1">
            <div className="flex justify-between font-mono text-xs"><span>{label as string}</span><span className="text-bp">{txt as string}</span></div>
            <input type="range" min={min as number} max={max as number} step={step as number} value={val as number} onChange={(e) => (fn as (v: number) => void)(Number(e.target.value))} className="w-full accent-bp" />
          </label>
        ))}
        <div className="rounded border border-gridline bg-well p-3 space-y-2">
          <div className="flex justify-between"><span className="font-mono text-[10px] uppercase text-muted">CSS</span><CopyBtn text={css} /></div>
          <pre className="font-mono text-xs text-ink whitespace-pre-wrap">{css}</pre>
        </div>
      </div>
      <div className="rounded-lg border border-gridline bg-draft flex items-center justify-center p-10 min-h-[240px]">
        <div className="w-44 h-28 rounded-lg bg-pane border border-gridline flex items-center justify-center font-mono text-xs text-muted" style={{ boxShadow: shadow }}>
          Elevation Card
        </div>
      </div>
    </div>
  );
}

export function SVGTool() {
  const [svg, setSvg] = useState('<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><!-- icon --><polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2"/></svg>');
  const [color, setColor] = useState('#1d4ed8');

  const optimized = useMemo(
    () =>
      svg
        .replace(/<!--[\s\S]*?-->/g, '')
        .replace(/\s{2,}/g, ' ')
        .replace(/>\s+</g, '><')
        .replace(/currentColor/g, color)
        .trim(),
    [svg, color],
  );

  const savedPct = svg.length ? Math.max(0, Math.round(((svg.length - optimized.length) / svg.length) * 100)) : 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex items-center gap-2 text-xs font-mono">
          Tint: <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="w-8 h-7 border border-gridline rounded cursor-pointer" />
        </label>
        <span className="font-mono text-xs text-muted">{svg.length} B → {optimized.length} B ({savedPct}% smaller)</span>
        <div className="ml-auto"><CopyBtn text={optimized} label="Copy Minified" /></div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <textarea value={svg} onChange={(e) => setSvg(e.target.value)} rows={8} className={inputCls} />
        <div className="space-y-3">
          <div className="rounded border border-gridline bg-well p-6 flex items-center justify-center min-h-[120px]">
            <img alt="SVG preview" src={`data:image/svg+xml;utf8,${encodeURIComponent(optimized)}`} className="max-h-24 max-w-full" />
          </div>
          <textarea readOnly value={optimized} rows={4} className={inputCls} />
        </div>
      </div>
    </div>
  );
}
