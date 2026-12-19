import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Box,
  Clock,
  Command,
  Database,
  ExternalLink,
  FileCode,
  FileJson,
  GitCompare,
  Image as ImageIcon,
  Key,
  Layers,
  Link,
  Lock,
  Moon,
  Search,
  Sun,
  Table,
  Terminal,
  Type,
  UserPlus,
  X,
} from 'lucide-react';
import { DiffTool, JSONTool, JWTTool, RegexTool, SchemaTool, SQLTool } from './components/DataTools';
import { GlassTool, ShadowTool, SVGTool, UnitTool } from './components/DesignTools';
import { CronTool, EntropyTool, HTMLEntityTool, MockTool, TableTool, URLTool } from './components/UtilityTools';

type ToolId =
  | 'json' | 'sql' | 'regex' | 'diff' | 'jwt' | 'schema'
  | 'cron' | 'url' | 'unit' | 'glass' | 'shadow' | 'svg'
  | 'table' | 'html' | 'entropy' | 'mock';

interface ToolDef {
  id: ToolId;
  name: string;
  group: 'Data' | 'CSS & Media' | 'Utilities';
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}

const TOOLS: ToolDef[] = [
  { id: 'json', name: 'JSON Formatter', group: 'Data', desc: 'Beautify, minify, validate & sort keys', icon: FileJson },
  { id: 'sql', name: 'SQL Formatter', group: 'Data', desc: 'Dialect-aware SQL beautifier', icon: Database },
  { id: 'regex', name: 'Regex Tester', group: 'Data', desc: 'Live match & capture group debugger', icon: Terminal },
  { id: 'diff', name: 'Diff Checker', group: 'Data', desc: 'Unified line diff with +/- counts', icon: GitCompare },
  { id: 'jwt', name: 'JWT Decoder', group: 'Data', desc: 'Header, payload & expiry badge', icon: Key },
  { id: 'schema', name: 'Schema Gen', group: 'Data', desc: 'JSON to TypeScript or Zod', icon: FileCode },
  { id: 'unit', name: 'Unit & Contrast', group: 'CSS & Media', desc: 'PX/REM & WCAG contrast checker', icon: ArrowLeftRight },
  { id: 'glass', name: 'Glassmorphism', group: 'CSS & Media', desc: 'Frosted glass CSS generator', icon: Layers },
  { id: 'shadow', name: 'Shadow Stacker', group: 'CSS & Media', desc: 'Layered box-shadow builder', icon: Box },
  { id: 'svg', name: 'SVG Optimizer', group: 'CSS & Media', desc: 'Minify, tint & preview inline SVG', icon: ImageIcon },
  { id: 'cron', name: 'Cron Visualizer', group: 'Utilities', desc: 'Human-readable schedule parser', icon: Clock },
  { id: 'url', name: 'URL Parser', group: 'Utilities', desc: 'Inspect origin, path & query params', icon: Link },
  { id: 'table', name: 'MD Table Tool', group: 'Utilities', desc: 'Visual Markdown table builder', icon: Table },
  { id: 'html', name: 'HTML Entities', group: 'Utilities', desc: 'Escape & unescape HTML characters', icon: Type },
  { id: 'entropy', name: 'Entropy Meter', group: 'Utilities', desc: 'Estimate password bit entropy', icon: Lock },
  { id: 'mock', name: 'Mock Data', group: 'Utilities', desc: 'Generate realistic sample JSON rows', icon: UserPlus },
];

export default function App() {
  const [active, setActive] = useState<ToolId>('json');
  const [query, setQuery] = useState('');
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() =>
    localStorage.getItem('hexakit_theme') === 'dark' ? 'dark' : 'light',
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('hexakit_theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'light' ? '#f4f7fb' : '#09111f');
  }, [theme]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const filtered = useMemo(
    () =>
      TOOLS.filter(
        (t) =>
          t.name.toLowerCase().includes(query.trim().toLowerCase()) ||
          t.desc.toLowerCase().includes(query.trim().toLowerCase()),
      ),
    [query],
  );

  const current = TOOLS.find((t) => t.id === active)!;

  return (
    <div className="min-h-screen bg-draft hk-blueprint text-ink flex flex-col">
      {/* Blueprint Header */}
      <header className="sticky top-0 z-20 h-14 border-b border-gridline bg-pane/92 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="w-6 h-6 rounded bg-bp text-white font-mono text-xs font-bold flex items-center justify-center">
            HK
          </span>
          <span className="font-bold tracking-tight text-base">HexaKit</span>
          <span className="hidden sm:inline font-mono text-[10px] uppercase tracking-[0.14em] text-muted border-l border-gridline pl-2.5">
            16-Tool Developer Drafting Bench
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded border border-gridline bg-well text-xs text-muted hover:text-ink cursor-pointer"
          >
            <Command className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden sm:inline text-[10px] font-mono px-1 rounded border border-gridline bg-pane">⌘K</kbd>
          </button>
          <button
            type="button"
            onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
            aria-label="Toggle blueprint theme"
            className="p-1.5 rounded border border-gridline bg-well text-muted hover:text-ink cursor-pointer"
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>
          <a
            href="https://hexaro.name.ng"
            className="hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-gridline bg-well text-xs text-muted hover:text-ink"
          >
            Hexaro <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </header>

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Sidebar tool rail */}
        <aside className="lg:col-span-3 space-y-2 lg:sticky lg:top-20">
          <div className="flex lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0">
            {TOOLS.map((t) => {
              const Icon = t.icon;
              const isAct = t.id === active;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActive(t.id)}
                  className={`shrink-0 lg:w-full flex items-center gap-2.5 px-3 py-2 rounded border text-left transition-colors cursor-pointer ${
                    isAct
                      ? 'bg-pane border-bp text-bp font-semibold shadow-sm'
                      : 'bg-pane/65 border-gridline text-muted hover:text-ink hover:bg-pane'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="text-xs whitespace-nowrap">{t.name}</span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Active tool pane */}
        <main className="lg:col-span-9 rounded-md border border-gridline bg-pane p-4 sm:p-6 space-y-5 shadow-sm">
          <div className="border-b border-gridline pb-3 flex items-baseline justify-between gap-2">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-bp font-semibold">
                {current.group}
              </span>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight mt-0.5">{current.name}</h1>
              <p className="text-xs text-muted mt-0.5">{current.desc}</p>
            </div>
          </div>

          {active === 'json' && <JSONTool />}
          {active === 'sql' && <SQLTool />}
          {active === 'regex' && <RegexTool />}
          {active === 'diff' && <DiffTool />}
          {active === 'jwt' && <JWTTool />}
          {active === 'schema' && <SchemaTool />}
          {active === 'unit' && <UnitTool />}
          {active === 'glass' && <GlassTool />}
          {active === 'shadow' && <ShadowTool />}
          {active === 'svg' && <SVGTool />}
          {active === 'cron' && <CronTool />}
          {active === 'url' && <URLTool />}
          {active === 'table' && <TableTool />}
          {active === 'html' && <HTMLEntityTool />}
          {active === 'entropy' && <EntropyTool />}
          {active === 'mock' && <MockTool />}
        </main>
      </div>

      {/* Command Palette */}
      {paletteOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-start justify-center pt-[12vh] px-4"
          onMouseDown={(e) => e.target === e.currentTarget && setPaletteOpen(false)}
        >
          <div className="w-full max-w-md rounded-md border border-gridline-hi bg-pane shadow-xl overflow-hidden">
            <div className="flex items-center gap-2 px-3 py-2.5 border-b border-gridline">
              <Search className="w-4 h-4 text-muted" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to tool..."
                className="flex-1 bg-transparent text-sm focus:outline-none"
              />
              <button type="button" onClick={() => setPaletteOpen(false)} className="text-muted cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto py-1">
              {filtered.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setActive(t.id);
                    setPaletteOpen(false);
                    setQuery('');
                  }}
                  className="w-full px-3 py-2 text-left hover:bg-bp-soft flex items-center justify-between gap-2 cursor-pointer"
                >
                  <div>
                    <div className="text-sm font-medium">{t.name}</div>
                    <div className="text-[11px] text-muted">{t.desc}</div>
                  </div>
                  <span className="font-mono text-[10px] text-muted">{t.group}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <footer className="border-t border-gridline bg-pane/70 py-3.5 px-4 text-center font-mono text-[11px] text-muted">
        HexaKit · Hexaro Suite · 100% browser-local developer workbench
      </footer>
    </div>
  );
}
