import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Editor from 'react-simple-code-editor';
import { highlight, languages } from 'prismjs';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-sql';
import 'prismjs/components/prism-regex';
import 'prismjs/components/prism-javascript';
import { format as formatSql } from 'sql-formatter';
import { diffLines, Change } from 'diff';
import cronstrue from 'cronstrue';
import { faker } from '@faker-js/faker';
import { 
  Layout, 
  Code2, 
  Database, 
  Search, 
  GitCompare, 
  ArrowLeftRight, 
  Copy, 
  Check, 
  Trash2, 
  FileJson, 
  Menu, 
  X,
  ShieldCheck,
  Zap,
  Terminal,
  Lightbulb,
  Clock,
  Link,
  FileCode,
  Layers,
  Image as ImageIcon,
  Box,
  UserPlus,
  Table as TableIcon,
  Type,
  Lock,
  Key
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---
type ToolId = 'json' | 'sql' | 'regex' | 'diff' | 'unit' | 'cron' | 'url' | 'schema' | 'glass' | 'svg' | 'shadow' | 'mock' | 'table' | 'html' | 'entropy' | 'jwt';

interface Tool {
  id: ToolId;
  name: string;
  icon: React.ReactNode;
  description: string;
}

// --- Components ---

const Toast = ({ message, onHide }: { message: string; onHide: () => void }) => {
  useEffect(() => {
    const timer = setTimeout(onHide, 2000);
    return () => clearTimeout(timer);
  }, [onHide]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="fixed bottom-8 right-8 bg-accent text-background px-4 py-2 rounded-lg shadow-lg font-medium z-50 flex items-center gap-2"
    >
      <Check size={18} />
      {message}
    </motion.div>
  );
};

const CopyButton = ({ text, onCopy }: { text: string; onCopy: () => void }) => {
  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    onCopy();
  };

  return (
    <button
      onClick={handleCopy}
      className="p-2 hover:bg-slate-800 rounded-md text-text-muted hover:text-accent transition-colors"
      title="Copy to clipboard"
    >
      <Copy size={18} />
    </button>
  );
};

const DropZone = ({ onFileContent, children }: { onFileContent: (content: string) => void; children: React.ReactNode }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        onFileContent(content);
      };
      reader.readAsText(file);
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`relative ${isDragging ? 'ring-2 ring-accent ring-inset rounded-lg' : ''}`}
    >
      {children}
      {isDragging && (
        <div className="absolute inset-0 bg-accent/10 flex items-center justify-center pointer-events-none rounded-lg">
          <p className="text-accent font-medium">Drop file here</p>
        </div>
      )}
    </div>
  );
};

// --- Tool Pages ---

const JSONTool = ({ onToast }: { onToast: (msg: string) => void }) => {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isMinified, setIsMinified] = useState(false);

  useEffect(() => {
    if (!input.trim()) {
      setOutput('');
      setError(null);
      return;
    }
    try {
      const parsed = JSON.parse(input);
      const formatted = isMinified 
        ? JSON.stringify(parsed) 
        : JSON.stringify(parsed, null, 2);
      setOutput(formatted);
      setError(null);
    } catch (e: any) {
      setError(e.message);
      setOutput('');
    }
  }, [input, isMinified]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input 
              type="checkbox" 
              checked={isMinified} 
              onChange={(e) => setIsMinified(e.target.checked)}
              className="w-4 h-4 accent-accent"
            />
            <span className="text-sm font-medium">Minify Output</span>
          </label>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setInput('')} className="p-2 hover:bg-slate-800 rounded-md text-text-muted hover:text-red-400 transition-colors">
            <Trash2 size={18} />
          </button>
          <CopyButton text={output} onCopy={() => onToast('JSON copied!')} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-320px)]">
        <DropZone onFileContent={setInput}>
          <div className="flex flex-col h-full">
            <span className="text-xs font-mono text-text-muted mb-2 uppercase tracking-wider">Input JSON</span>
            <div className="flex-1 editor-container overflow-auto">
              <Editor
                value={input}
                onValueChange={setInput}
                highlight={(code) => highlight(code, languages.json, 'json')}
                padding={16}
                className="font-mono text-sm min-h-full editor-textarea"
              />
            </div>
          </div>
        </DropZone>

        <div className="flex flex-col h-full">
          <span className="text-xs font-mono text-text-muted mb-2 uppercase tracking-wider">Formatted Output</span>
          <div className={`flex-1 editor-container overflow-auto ${error ? 'border-red-500/50' : ''}`}>
            {error ? (
              <div className="p-4 text-red-400 font-mono text-sm whitespace-pre-wrap">
                Error: {error}
              </div>
            ) : (
              <Editor
                value={output}
                onValueChange={() => {}}
                highlight={(code) => highlight(code, languages.json, 'json')}
                padding={16}
                readOnly
                className="font-mono text-sm min-h-full editor-textarea"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const SQLTool = ({ onToast }: { onToast: (msg: string) => void }) => {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');

  useEffect(() => {
    if (!input.trim()) {
      setOutput('');
      return;
    }
    try {
      const formatted = formatSql(input, { language: 'sql' });
      setOutput(formatted);
    } catch (e) {
      setOutput(input); // Fallback to raw if formatting fails
    }
  }, [input]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-end gap-2">
        <button onClick={() => setInput('')} className="p-2 hover:bg-slate-800 rounded-md text-text-muted hover:text-red-400 transition-colors">
          <Trash2 size={18} />
        </button>
        <CopyButton text={output} onCopy={() => onToast('SQL copied!')} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-320px)]">
        <DropZone onFileContent={setInput}>
          <div className="flex flex-col h-full">
            <span className="text-xs font-mono text-text-muted mb-2 uppercase tracking-wider">Input SQL</span>
            <div className="flex-1 editor-container overflow-auto">
              <Editor
                value={input}
                onValueChange={setInput}
                highlight={(code) => highlight(code, languages.sql, 'sql')}
                padding={16}
                className="font-mono text-sm min-h-full editor-textarea"
              />
            </div>
          </div>
        </DropZone>

        <div className="flex flex-col h-full">
          <span className="text-xs font-mono text-text-muted mb-2 uppercase tracking-wider">Beautified Output</span>
          <div className="flex-1 editor-container overflow-auto">
            <Editor
              value={output}
              onValueChange={() => {}}
              highlight={(code) => highlight(code, languages.sql, 'sql')}
              padding={16}
              readOnly
              className="font-mono text-sm min-h-full editor-textarea"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

const RegexTool = () => {
  const [regex, setRegex] = useState('');
  const [flags, setFlags] = useState('g');
  const [testString, setTestString] = useState('');
  const [matches, setMatches] = useState<RegExpMatchArray[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!regex) {
      setMatches([]);
      setError(null);
      return;
    }
    try {
      const re = new RegExp(regex, flags);
      const m = Array.from(testString.matchAll(re));
      setMatches(m);
      setError(null);
    } catch (e: any) {
      setError(e.message);
      setMatches([]);
    }
  }, [regex, flags, testString]);

  const highlightedText = useMemo(() => {
    if (!regex || error || matches.length === 0) return testString;
    
    let result = [];
    let lastIndex = 0;
    const re = new RegExp(regex, flags);
    
    // Simple highlighting logic
    const matchesArray = Array.from(testString.matchAll(re));
    
    for (const match of matchesArray) {
      const index = (match as any).index;
      // Add text before match
      result.push(testString.substring(lastIndex, index));
      // Add highlighted match
      result.push(
        <span key={index} className="bg-accent/30 border-b border-accent text-accent">
          {match[0]}
        </span>
      );
      lastIndex = index + match[0].length;
    }
    result.push(testString.substring(lastIndex));
    return result;
  }, [testString, regex, flags, error, matches]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="md:col-span-3">
          <span className="text-xs font-mono text-text-muted mb-2 block uppercase tracking-wider">Regular Expression</span>
          <div className="flex items-center bg-background border border-slate-800 rounded-lg overflow-hidden focus-within:border-accent transition-colors">
            <span className="pl-4 text-text-muted font-mono">/</span>
            <input
              value={regex}
              onChange={(e) => setRegex(e.target.value)}
              placeholder="[a-z0-9]+"
              className="flex-1 bg-transparent border-none outline-none p-3 font-mono text-sm"
            />
            <span className="text-text-muted font-mono">/</span>
            <input
              value={flags}
              onChange={(e) => setFlags(e.target.value)}
              className="w-16 bg-transparent border-none outline-none p-3 font-mono text-sm text-accent"
              placeholder="flags"
            />
          </div>
          {error && <p className="mt-2 text-red-400 text-xs font-mono">{error}</p>}
        </div>
        <div>
          <span className="text-xs font-mono text-text-muted mb-2 block uppercase tracking-wider">Match Count</span>
          <div className="bg-surface border border-slate-800 rounded-lg p-3 text-center font-mono text-accent">
            {matches.length}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-380px)]">
        <div className="flex flex-col h-full">
          <span className="text-xs font-mono text-text-muted mb-2 uppercase tracking-wider">Test String</span>
          <textarea
            value={testString}
            onChange={(e) => setTestString(e.target.value)}
            className="flex-1 bg-background border border-slate-800 rounded-lg p-4 font-mono text-sm outline-none focus:border-accent transition-colors resize-none"
            placeholder="Enter text to test against..."
          />
        </div>

        <div className="flex flex-col h-full">
          <span className="text-xs font-mono text-text-muted mb-2 uppercase tracking-wider">Live Preview</span>
          <div className="flex-1 bg-background border border-slate-800 rounded-lg p-4 font-mono text-sm overflow-auto whitespace-pre-wrap break-all">
            {highlightedText}
          </div>
        </div>
      </div>
    </div>
  );
};

const DiffTool = ({ onToast }: { onToast: (msg: string) => void }) => {
  const [original, setOriginal] = useState('');
  const [modified, setModified] = useState('');
  const [diff, setDiff] = useState<Change[]>([]);

  useEffect(() => {
    setDiff(diffLines(original, modified));
  }, [original, modified]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[200px]">
        <div className="flex flex-col h-full">
          <span className="text-xs font-mono text-text-muted mb-2 uppercase tracking-wider">Original</span>
          <textarea
            value={original}
            onChange={(e) => setOriginal(e.target.value)}
            className="flex-1 bg-background border border-slate-800 rounded-lg p-3 font-mono text-sm outline-none focus:border-accent transition-colors resize-none"
          />
        </div>
        <div className="flex flex-col h-full">
          <span className="text-xs font-mono text-text-muted mb-2 uppercase tracking-wider">Modified</span>
          <textarea
            value={modified}
            onChange={(e) => setModified(e.target.value)}
            className="flex-1 bg-background border border-slate-800 rounded-lg p-3 font-mono text-sm outline-none focus:border-accent transition-colors resize-none"
          />
        </div>
      </div>

      <div className="flex flex-col h-[calc(100vh-480px)]">
        <span className="text-xs font-mono text-text-muted mb-2 uppercase tracking-wider">Diff Result</span>
        <div className="flex-1 bg-background border border-slate-800 rounded-lg overflow-auto font-mono text-sm">
          {diff.map((part, index) => (
            <div
              key={index}
              className={`${
                part.added ? 'bg-emerald-500/10 text-emerald-400' : 
                part.removed ? 'bg-red-500/10 text-red-400' : 
                'text-text-muted'
              } px-4 py-0.5 whitespace-pre-wrap`}
            >
              {part.added ? '+ ' : part.removed ? '- ' : '  '}
              {part.value}
            </div>
          ))}
          {diff.length === 0 && <p className="p-4 text-text-muted italic">No changes detected.</p>}
        </div>
      </div>
    </div>
  );
};

const UnitTool = () => {
  const [px, setPx] = useState('16');
  const [baseRem, setBaseRem] = useState('16');
  const [hex, setHex] = useState('#40E0FF');

  const rem = useMemo(() => {
    const val = parseFloat(px);
    const base = parseFloat(baseRem);
    if (isNaN(val) || isNaN(base) || base === 0) return '0';
    return (val / base).toFixed(3);
  }, [px, baseRem]);

  const rgb = useMemo(() => {
    let h = hex.replace('#', '');
    if (h.length === 3) h = h.split('').map(c => c + c).join('');
    if (h.length !== 6) return 'Invalid Hex';
    const r = parseInt(h.substring(0, 2), 16);
    const g = parseInt(h.substring(2, 4), 16);
    const b = parseInt(h.substring(4, 6), 16);
    return `rgb(${r}, ${g}, ${b})`;
  }, [hex]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <div className="bg-surface border border-slate-800 rounded-xl p-6 space-y-4">
        <h3 className="text-lg font-medium flex items-center gap-2">
          <ArrowLeftRight size={20} className="text-accent" />
          PX to REM
        </h3>
        <div className="space-y-4">
          <div>
            <label className="text-xs text-text-muted uppercase mb-1 block">Pixels (PX)</label>
            <input
              type="number"
              value={px}
              onChange={(e) => setPx(e.target.value)}
              className="w-full bg-background border border-slate-800 rounded-lg p-3 font-mono outline-none focus:border-accent"
            />
          </div>
          <div>
            <label className="text-xs text-text-muted uppercase mb-1 block">Base Size (Default 16px)</label>
            <input
              type="number"
              value={baseRem}
              onChange={(e) => setBaseRem(e.target.value)}
              className="w-full bg-background border border-slate-800 rounded-lg p-3 font-mono outline-none focus:border-accent"
            />
          </div>
          <div className="pt-4 border-t border-slate-800">
            <span className="text-xs text-text-muted uppercase block mb-1">Result</span>
            <div className="text-3xl font-mono text-accent">{rem}rem</div>
          </div>
        </div>
      </div>

      <div className="bg-surface border border-slate-800 rounded-xl p-6 space-y-4">
        <h3 className="text-lg font-medium flex items-center gap-2">
          <Zap size={20} className="text-accent" />
          Hex to RGB
        </h3>
        <div className="space-y-4">
          <div>
            <label className="text-xs text-text-muted uppercase mb-1 block">Hex Color</label>
            <div className="flex gap-2">
              <div 
                className="w-12 h-12 rounded-lg border border-slate-800 shrink-0" 
                style={{ backgroundColor: hex.startsWith('#') ? hex : `#${hex}` }}
              />
              <input
                type="text"
                value={hex}
                onChange={(e) => setHex(e.target.value)}
                className="flex-1 bg-background border border-slate-800 rounded-lg p-3 font-mono outline-none focus:border-accent"
              />
            </div>
          </div>
          <div className="pt-4 border-t border-slate-800">
            <span className="text-xs text-text-muted uppercase block mb-1">Result</span>
            <div className="text-2xl font-mono text-accent">{rgb}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

const CronTool = () => {
  const [expression, setExpression] = useState('*/5 * * * *');
  const [description, setDescription] = useState('');

  useEffect(() => {
    try {
      setDescription(cronstrue.toString(expression));
    } catch (e) {
      setDescription('Invalid Cron Expression');
    }
  }, [expression]);

  return (
    <div className="bg-surface border border-slate-800 rounded-xl p-8 max-w-2xl mx-auto space-y-6">
      <div className="space-y-2">
        <label className="text-xs text-text-muted uppercase tracking-wider">Cron Expression</label>
        <input
          value={expression}
          onChange={(e) => setExpression(e.target.value)}
          className="w-full bg-background border border-slate-800 rounded-lg p-4 font-mono text-xl text-accent outline-none focus:border-accent"
          placeholder="* * * * *"
        />
      </div>
      <div className="p-6 bg-background rounded-lg border border-slate-800">
        <span className="text-xs text-text-muted uppercase block mb-2">Human Readable</span>
        <p className="text-xl text-text-main font-medium">{description}</p>
      </div>
      <div className="grid grid-cols-5 gap-2 text-[10px] text-text-muted uppercase text-center">
        <div>Min</div><div>Hour</div><div>Day</div><div>Month</div><div>Weekday</div>
      </div>
    </div>
  );
};

const URLTool = () => {
  const [url, setUrl] = useState('https://example.com/path?query=param&id=123');
  const parsed = useMemo(() => {
    try {
      const u = new URL(url);
      const params = Array.from(u.searchParams.entries());
      return { base: u.origin, path: u.pathname, params };
    } catch (e) {
      return null;
    }
  }, [url]);

  return (
    <div className="space-y-6">
      <input
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        className="w-full bg-background border border-slate-800 rounded-lg p-4 font-mono text-sm outline-none focus:border-accent"
        placeholder="Enter URL..."
      />
      {parsed ? (
        <div className="bg-surface border border-slate-800 rounded-xl overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-background text-text-muted uppercase text-xs">
              <tr>
                <th className="p-4">Part</th>
                <th className="p-4">Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              <tr><td className="p-4 font-bold text-accent">Base URL</td><td className="p-4 font-mono">{parsed.base}</td></tr>
              <tr><td className="p-4 font-bold text-accent">Path</td><td className="p-4 font-mono">{parsed.path}</td></tr>
              {parsed.params.map(([k, v], i) => (
                <tr key={i}><td className="p-4 font-bold text-emerald-400">Param: {k}</td><td className="p-4 font-mono">{v}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-red-400 font-mono text-center">Invalid URL</p>
      )}
    </div>
  );
};

const SchemaTool = ({ onToast }: { onToast: (msg: string) => void }) => {
  const [input, setInput] = useState('{\n  "id": 1,\n  "name": "John Doe",\n  "active": true\n}');
  const [output, setOutput] = useState('');
  const [type, setType] = useState<'ts' | 'zod'>('ts');

  useEffect(() => {
    try {
      const obj = JSON.parse(input);
      if (type === 'ts') {
        let ts = 'interface GeneratedInterface {\n';
        for (const [k, v] of Object.entries(obj)) {
          ts += `  ${k}: ${typeof v};\n`;
        }
        ts += '}';
        setOutput(ts);
      } else {
        let zod = 'import { z } from "zod";\n\nconst schema = z.object({\n';
        for (const [k, v] of Object.entries(obj)) {
          const t = typeof v === 'string' ? 'string()' : typeof v === 'number' ? 'number()' : typeof v === 'boolean' ? 'boolean()' : 'any()';
          zod += `  ${k}: z.${t},\n`;
        }
        zod += '});';
        setOutput(zod);
      }
    } catch (e) {
      setOutput('Invalid JSON Input');
    }
  }, [input, type]);

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <button onClick={() => setType('ts')} className={`px-4 py-2 rounded-lg text-sm font-bold ${type === 'ts' ? 'bg-accent text-background' : 'bg-surface text-text-muted'}`}>TypeScript</button>
        <button onClick={() => setType('zod')} className={`px-4 py-2 rounded-lg text-sm font-bold ${type === 'zod' ? 'bg-accent text-background' : 'bg-surface text-text-muted'}`}>Zod</button>
        <div className="flex-1" />
        <CopyButton text={output} onCopy={() => onToast('Schema copied!')} />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-400px)]">
        <Editor value={input} onValueChange={setInput} highlight={c => highlight(c, languages.json, 'json')} padding={16} className="editor-container font-mono text-sm overflow-auto" />
        <Editor value={output} onValueChange={() => {}} highlight={c => highlight(c, languages.javascript, 'javascript')} padding={16} readOnly className="editor-container font-mono text-sm overflow-auto" />
      </div>
    </div>
  );
};

const GlassTool = ({ onToast }: { onToast: (msg: string) => void }) => {
  const [blur, setBlur] = useState(10);
  const [opacity, setOpacity] = useState(0.2);
  const [radius, setRadius] = useState(16);

  const css = `background: rgba(255, 255, 255, ${opacity});\nbackdrop-filter: blur(${blur}px);\n-webkit-backdrop-filter: blur(${blur}px);\nborder-radius: ${radius}px;\nborder: 1px solid rgba(255, 255, 255, 0.1);`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div className="bg-surface border border-slate-800 rounded-xl p-6 space-y-6">
        <div className="space-y-4">
          <div>
            <label className="text-xs text-text-muted uppercase block mb-2">Blur: {blur}px</label>
            <input type="range" min="0" max="40" value={blur} onChange={e => setBlur(parseInt(e.target.value))} className="w-full accent-accent" />
          </div>
          <div>
            <label className="text-xs text-text-muted uppercase block mb-2">Opacity: {opacity}</label>
            <input type="range" min="0" max="1" step="0.05" value={opacity} onChange={e => setOpacity(parseFloat(e.target.value))} className="w-full accent-accent" />
          </div>
          <div>
            <label className="text-xs text-text-muted uppercase block mb-2">Radius: {radius}px</label>
            <input type="range" min="0" max="50" value={radius} onChange={e => setRadius(parseInt(e.target.value))} className="w-full accent-accent" />
          </div>
        </div>
        <div className="pt-6 border-t border-slate-800">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs text-text-muted uppercase">CSS Output</span>
            <CopyButton text={css} onCopy={() => onToast('CSS copied!')} />
          </div>
          <pre className="bg-background p-4 rounded-lg text-xs font-mono text-accent overflow-auto">{css}</pre>
        </div>
      </div>
      <div className="bg-background border border-slate-800 rounded-xl flex items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute w-32 h-32 bg-accent/20 rounded-full blur-3xl -top-10 -left-10" />
        <div className="absolute w-32 h-32 bg-emerald-400/20 rounded-full blur-3xl -bottom-10 -right-10" />
        <div style={{ background: `rgba(255, 255, 255, ${opacity})`, backdropFilter: `blur(${blur}px)`, WebkitBackdropFilter: `blur(${blur}px)`, borderRadius: `${radius}px`, border: '1px solid rgba(255, 255, 255, 0.1)' }} className="w-full h-48 flex items-center justify-center text-white font-bold shadow-2xl">
          Glass Preview
        </div>
      </div>
    </div>
  );
};

const SVGTool = ({ onToast }: { onToast: (msg: string) => void }) => {
  const [svg, setSvg] = useState('<svg width="100" height="100">\n  <circle cx="50" cy="50" r="40" stroke="black" stroke-width="3" fill="red" />\n</svg>');
  const [fill, setFill] = useState('#40E0FF');
  const [stroke, setStroke] = useState('#E9EEF5');

  const optimized = useMemo(() => {
    let res = svg.replace(/\s+/g, ' ').trim();
    res = res.replace(/fill="[^"]*"/g, `fill="${fill}"`);
    res = res.replace(/stroke="[^"]*"/g, `stroke="${stroke}"`);
    return res;
  }, [svg, fill, stroke]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[300px]">
        <textarea value={svg} onChange={e => setSvg(e.target.value)} className="bg-background border border-slate-800 rounded-lg p-4 font-mono text-sm outline-none focus:border-accent resize-none" placeholder="Paste SVG code..." />
        <div className="bg-surface border border-slate-800 rounded-lg flex items-center justify-center overflow-hidden" dangerouslySetInnerHTML={{ __html: optimized }} />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <label className="text-xs text-text-muted uppercase block mb-2">Override Fill</label>
          <input type="color" value={fill} onChange={e => setFill(e.target.value)} className="w-full h-10 bg-transparent border-none cursor-pointer" />
        </div>
        <div>
          <label className="text-xs text-text-muted uppercase block mb-2">Override Stroke</label>
          <input type="color" value={stroke} onChange={e => setStroke(e.target.value)} className="w-full h-10 bg-transparent border-none cursor-pointer" />
        </div>
        <div className="flex items-end">
          <button onClick={() => { navigator.clipboard.writeText(optimized); onToast('SVG copied!'); }} className="w-full bg-accent text-background font-bold py-2 rounded-lg flex items-center justify-center gap-2">
            <Copy size={18} /> Copy Optimized
          </button>
        </div>
      </div>
    </div>
  );
};

const ShadowTool = ({ onToast }: { onToast: (msg: string) => void }) => {
  const [layers, setLayers] = useState([{ x: 0, y: 4, blur: 10, spread: 0, opacity: 0.1 }]);
  const css = `box-shadow: ${layers.map(l => `${l.x}px ${l.y}px ${l.blur}px ${l.spread}px rgba(0, 0, 0, ${l.opacity})`).join(', ')};`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div className="space-y-4">
        {layers.map((l, i) => (
          <div key={i} className="bg-surface border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-accent">Layer {i + 1}</span>
              {layers.length > 1 && <button onClick={() => setLayers(layers.filter((_, idx) => idx !== i))} className="text-red-400 hover:text-red-300"><Trash2 size={14}/></button>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <input type="number" value={l.y} onChange={e => { const n = [...layers]; n[i].y = parseInt(e.target.value); setLayers(n); }} className="bg-background border border-slate-800 p-2 rounded text-xs font-mono outline-none" placeholder="Y Offset" />
              <input type="number" value={l.blur} onChange={e => { const n = [...layers]; n[i].blur = parseInt(e.target.value); setLayers(n); }} className="bg-background border border-slate-800 p-2 rounded text-xs font-mono outline-none" placeholder="Blur" />
            </div>
          </div>
        ))}
        <button onClick={() => setLayers([...layers, { x: 0, y: 10, blur: 20, spread: 0, opacity: 0.05 }])} className="w-full py-2 border border-dashed border-slate-700 rounded-lg text-text-muted hover:text-accent hover:border-accent transition-all text-sm">+ Add Layer</button>
        <div className="pt-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs text-text-muted uppercase">CSS</span>
            <CopyButton text={css} onCopy={() => onToast('Shadow CSS copied!')} />
          </div>
          <pre className="bg-background p-4 rounded-lg text-xs font-mono text-accent overflow-auto whitespace-pre-wrap">{css}</pre>
        </div>
      </div>
      <div className="bg-background border border-slate-800 rounded-xl flex items-center justify-center p-12">
        <div style={{ boxShadow: layers.map(l => `${l.x}px ${l.y}px ${l.blur}px ${l.spread}px rgba(0, 0, 0, ${l.opacity})`).join(', ') }} className="w-48 h-48 bg-surface rounded-2xl flex items-center justify-center font-bold">Preview Box</div>
      </div>
    </div>
  );
};

const MockTool = ({ onToast }: { onToast: (msg: string) => void }) => {
  const [data, setData] = useState<any[]>([]);
  const generate = () => {
    const users = Array.from({ length: 20 }, () => ({
      id: faker.string.uuid(),
      name: faker.person.fullName(),
      email: faker.internet.email(),
      phone: faker.phone.number(),
      company: faker.company.name()
    }));
    setData(users);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <button onClick={generate} className="bg-accent text-background font-bold px-6 py-2 rounded-lg hover:opacity-90 transition-opacity">Generate 20 Users</button>
        {data.length > 0 && <CopyButton text={JSON.stringify(data, null, 2)} onCopy={() => onToast('Mock data copied!')} />}
      </div>
      <div className="editor-container h-[calc(100vh-350px)] overflow-auto">
        <Editor value={JSON.stringify(data, null, 2)} onValueChange={() => {}} highlight={c => highlight(c, languages.json, 'json')} padding={16} readOnly className="font-mono text-sm" />
      </div>
    </div>
  );
};

const TableTool = ({ onToast }: { onToast: (msg: string) => void }) => {
  const [rows, setRows] = useState(3);
  const [cols, setCols] = useState(3);
  const [content, setContent] = useState<string[][]>(Array(10).fill(0).map(() => Array(10).fill('')));

  const markdown = useMemo(() => {
    let res = '| ' + Array(cols).fill(0).map((_, i) => content[0][i] || `Header ${i+1}`).join(' | ') + ' |\n';
    res += '| ' + Array(cols).fill(0).map(() => '---').join(' | ') + ' |\n';
    for (let r = 1; r < rows; r++) {
      res += '| ' + Array(cols).fill(0).map((_, i) => content[r][i] || `Cell ${r},${i+1}`).join(' | ') + ' |\n';
    }
    return res;
  }, [rows, cols, content]);

  return (
    <div className="space-y-6">
      <div className="flex gap-6">
        <div><label className="text-xs text-text-muted uppercase block mb-1">Rows</label><input type="number" value={rows} onChange={e => setRows(parseInt(e.target.value))} className="bg-background border border-slate-800 p-2 rounded w-20 outline-none focus:border-accent" /></div>
        <div><label className="text-xs text-text-muted uppercase block mb-1">Cols</label><input type="number" value={cols} onChange={e => setCols(parseInt(e.target.value))} className="bg-background border border-slate-800 p-2 rounded w-20 outline-none focus:border-accent" /></div>
        <div className="flex-1" />
        <CopyButton text={markdown} onCopy={() => onToast('Markdown table copied!')} />
      </div>
      <div className="grid gap-2 overflow-auto p-2 bg-background border border-slate-800 rounded-lg" style={{ gridTemplateColumns: `repeat(${cols}, minmax(120px, 1fr))` }}>
        {Array(rows).fill(0).map((_, r) => Array(cols).fill(0).map((_, c) => (
          <input key={`${r}-${c}`} value={content[r][c]} onChange={e => { const n = [...content]; n[r][c] = e.target.value; setContent(n); }} className={`p-2 bg-surface border border-slate-800 rounded text-sm outline-none focus:border-accent ${r === 0 ? 'font-bold text-accent' : ''}`} placeholder={r === 0 ? 'Header' : 'Cell'} />
        )))}
      </div>
      <pre className="p-4 bg-surface border border-slate-800 rounded-lg text-xs font-mono text-emerald-400 overflow-auto">{markdown}</pre>
    </div>
  );
};

const HTMLEntityTool = () => {
  const [input, setInput] = useState('<h1>Hello & World</h1>');
  const encoded = useMemo(() => input.replace(/[\u00A0-\u9999<>&]/g, i => `&#${i.charCodeAt(0)};`), [input]);
  const decoded = useMemo(() => {
    const txt = document.createElement("textarea");
    txt.innerHTML = input;
    return txt.value;
  }, [input]);

  return (
    <div className="space-y-6">
      <textarea value={input} onChange={e => setInput(e.target.value)} className="w-full h-32 bg-background border border-slate-800 rounded-lg p-4 font-mono text-sm outline-none focus:border-accent resize-none" placeholder="Type characters or entities..." />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 bg-surface border border-slate-800 rounded-xl space-y-2">
          <span className="text-xs text-text-muted uppercase">Encoded (Entities)</span>
          <p className="font-mono text-accent break-all">{encoded}</p>
        </div>
        <div className="p-6 bg-surface border border-slate-800 rounded-xl space-y-2">
          <span className="text-xs text-text-muted uppercase">Decoded (Plain)</span>
          <p className="font-mono text-emerald-400 break-all">{decoded}</p>
        </div>
      </div>
    </div>
  );
};

const EntropyTool = () => {
  const [pass, setPass] = useState('');
  const entropy = useMemo(() => {
    if (!pass) return 0;
    let charset = 0;
    if (/[a-z]/.test(pass)) charset += 26;
    if (/[A-Z]/.test(pass)) charset += 26;
    if (/[0-9]/.test(pass)) charset += 10;
    if (/[^a-zA-Z0-9]/.test(pass)) charset += 32;
    return Math.floor(pass.length * Math.log2(charset));
  }, [pass]);

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div className="space-y-2">
        <label className="text-xs text-text-muted uppercase tracking-wider">Password / String</label>
        <input type="text" value={pass} onChange={e => setPass(e.target.value)} className="w-full bg-background border border-slate-800 rounded-lg p-4 font-mono text-xl text-accent outline-none focus:border-accent" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="p-6 bg-surface border border-slate-800 rounded-xl text-center">
          <span className="text-xs text-text-muted uppercase block mb-1">Entropy Bits</span>
          <span className={`text-4xl font-bold ${entropy < 40 ? 'text-red-400' : entropy < 60 ? 'text-yellow-400' : 'text-emerald-400'}`}>{entropy}</span>
        </div>
        <div className="p-6 bg-surface border border-slate-800 rounded-xl text-center flex flex-col justify-center">
          <span className="text-xs text-text-muted uppercase block mb-1">Strength</span>
          <span className={`font-bold uppercase ${entropy < 40 ? 'text-red-400' : entropy < 60 ? 'text-yellow-400' : 'text-emerald-400'}`}>
            {entropy < 28 ? 'Very Weak' : entropy < 40 ? 'Weak' : entropy < 60 ? 'Reasonable' : entropy < 128 ? 'Strong' : 'Very Strong'}
          </span>
        </div>
      </div>
      {/password|123456|admin|qwerty/i.test(pass) && <p className="text-red-400 text-center font-bold animate-pulse">⚠️ Common string detected!</p>}
    </div>
  );
};

const JWTTool = () => {
  const [token, setToken] = useState('');
  const decoded = useMemo(() => {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) return null;
      return {
        header: JSON.parse(atob(parts[0])),
        payload: JSON.parse(atob(parts[1]))
      };
    } catch (e) { return null; }
  }, [token]);

  return (
    <div className="space-y-6">
      <textarea value={token} onChange={e => setToken(e.target.value)} className="w-full h-24 bg-background border border-slate-800 rounded-lg p-4 font-mono text-xs outline-none focus:border-accent resize-none" placeholder="Paste JWT here..." />
      <div className="bg-background/50 rounded-xl p-3 flex items-center gap-3 border border-slate-800/50 mb-4">
        <ShieldCheck size={18} className="text-emerald-400 shrink-0" />
        <p className="text-[10px] text-text-muted">Local Processing: No data sent to server.</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-2">
          <span className="text-xs text-text-muted uppercase">Header</span>
          <pre className="bg-surface p-4 rounded-xl border border-slate-800 font-mono text-xs text-accent overflow-auto">{decoded ? JSON.stringify(decoded.header, null, 2) : '...'}</pre>
        </div>
        <div className="space-y-2">
          <span className="text-xs text-text-muted uppercase">Payload</span>
          <pre className="bg-surface p-4 rounded-xl border border-slate-800 font-mono text-xs text-emerald-400 overflow-auto">{decoded ? JSON.stringify(decoded.payload, null, 2) : '...'}</pre>
        </div>
      </div>
    </div>
  );
};

// --- Main App ---

const toolInfos: Record<ToolId, { usage: string; example: string }> = {
  json: {
    usage: "Beautifies or minifies JSON data for easier reading or smaller file size. It also validates the JSON structure and highlights errors.",
    example: "Paste a minified API response to inspect its structure, or minify a large JSON file for production use."
  },
  sql: {
    usage: "Indents and formats SQL queries to follow standard readability practices, making complex queries easier to understand.",
    example: "Clean up a complex nested SELECT query from your application logs to debug it more effectively."
  },
  regex: {
    usage: "Tests regular expressions against sample text with live highlighting of matches. It helps you verify your patterns before using them in code.",
    example: "Testing a pattern like ^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$ for email validation."
  },
  diff: {
    usage: "Compares two blocks of text side-by-side to see exactly what was added, removed, or changed.",
    example: "Comparing two versions of a configuration file or environment variables to find missing or changed keys."
  },
  unit: {
    usage: "Quickly converts between common developer units like Pixels to REM for CSS, or Hex to RGB for colors.",
    example: "Converting design specifications from pixels to REM for responsive web design, or finding the RGB equivalent of a brand color."
  },
  cron: {
    usage: "Translates complex cron expressions into human-readable English descriptions.",
    example: "Understanding what '0 0 * * 1' means (At 00:00 on Monday)."
  },
  url: {
    usage: "Breaks down a URL into its constituent parts including origin, path, and query parameters.",
    example: "Debugging tracking parameters in a long marketing URL."
  },
  schema: {
    usage: "Automatically generates TypeScript interfaces or Zod schemas from a sample JSON object.",
    example: "Quickly creating types for a new API response you just integrated."
  },
  glass: {
    usage: "A visual tool to design glassmorphism effects with real-time CSS output.",
    example: "Designing a modern frosted-glass sidebar for your next web project."
  },
  svg: {
    usage: "Minifies SVG code and allows for quick color overrides of fill and stroke attributes.",
    example: "Optimizing a bulky SVG icon and changing its color to match your brand."
  },
  shadow: {
    usage: "Generates complex, multi-layered box shadows for soft, realistic UI effects.",
    example: "Creating a high-quality 'elevation' effect for a card component."
  },
  mock: {
    usage: "Generates realistic fake user data for testing and prototyping.",
    example: "Populating a development database with 20 sample users for UI testing."
  },
  table: {
    usage: "A visual grid editor that generates Markdown table syntax.",
    example: "Creating a comparison table for a README.md file without manual pipe-syntax."
  },
  html: {
    usage: "Encodes and decodes HTML entities to prevent XSS or display special characters.",
    example: "Encoding user-provided text to safely display it in an HTML template."
  },
  entropy: {
    usage: "Calculates the mathematical entropy of a string to measure its password strength.",
    example: "Verifying if a generated secret key has enough randomness for security."
  },
  jwt: {
    usage: "Decodes and inspects the header and payload of a JSON Web Token locally.",
    example: "Checking the expiration time or claims inside an authentication token."
  }
};

export default function App() {
  const [activeTool, setActiveTool] = useState<ToolId>('json');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const [showInfo, setShowInfo] = useState(false);

  useEffect(() => {
    document.title = "DevPulse | utilities";
  }, []);

  const tools: Tool[] = [
    { id: 'json', name: 'JSON Formatter', icon: <FileJson size={20} />, description: 'Beautify, minify and validate JSON data.' },
    { id: 'sql', name: 'SQL Formatter', icon: <Database size={20} />, description: 'Format messy SQL queries for readability.' },
    { id: 'regex', name: 'Regex Tester', icon: <Terminal size={20} />, description: 'Test and debug regular expressions.' },
    { id: 'diff', name: 'Diff Checker', icon: <GitCompare size={20} />, description: 'Compare two text files for differences.' },
    { id: 'unit', name: 'Unit Converter', icon: <ArrowLeftRight size={20} />, description: 'Convert between PX, REM, Hex, and RGB.' },
    { id: 'cron', name: 'Cron Visualizer', icon: <Clock size={20} />, description: 'Translate cron expressions to English.' },
    { id: 'url', name: 'URL Parser', icon: <Link size={20} />, description: 'Parse URLs into structured components.' },
    { id: 'schema', name: 'Schema Gen', icon: <FileCode size={20} />, description: 'Generate TS/Zod schemas from JSON.' },
    { id: 'glass', name: 'Glassmorphism', icon: <Layers size={20} />, description: 'Design frosted glass CSS effects.' },
    { id: 'svg', name: 'SVG Optimizer', icon: <ImageIcon size={20} />, description: 'Minify and recolor SVG code.' },
    { id: 'shadow', name: 'Shadow Stacker', icon: <Box size={20} />, description: 'Generate multi-layered box shadows.' },
    { id: 'mock', name: 'Mock Data', icon: <UserPlus size={20} />, description: 'Generate 20 fake user objects.' },
    { id: 'table', name: 'MD Table Tool', icon: <TableIcon size={20} />, description: 'Visual Markdown table generator.' },
    { id: 'html', name: 'HTML Entities', icon: <Type size={20} />, description: 'Encode/decode HTML characters.' },
    { id: 'entropy', name: 'Entropy Meter', icon: <Lock size={20} />, description: 'Measure password strength entropy.' },
    { id: 'jwt', name: 'JWT Decoder', icon: <Key size={20} />, description: 'Local-only JWT payload inspector.' },
  ];

  const filteredTools = tools.filter(t => 
    t.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  const renderTool = () => {
    switch (activeTool) {
      case 'json': return <JSONTool onToast={showToast} />;
      case 'sql': return <SQLTool onToast={showToast} />;
      case 'regex': return <RegexTool />;
      case 'diff': return <DiffTool onToast={showToast} />;
      case 'unit': return <UnitTool />;
      case 'cron': return <CronTool />;
      case 'url': return <URLTool />;
      case 'schema': return <SchemaTool onToast={showToast} />;
      case 'glass': return <GlassTool onToast={showToast} />;
      case 'svg': return <SVGTool onToast={showToast} />;
      case 'shadow': return <ShadowTool onToast={showToast} />;
      case 'mock': return <MockTool onToast={showToast} />;
      case 'table': return <TableTool onToast={showToast} />;
      case 'html': return <HTMLEntityTool />;
      case 'entropy': return <EntropyTool />;
      case 'jwt': return <JWTTool />;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      <AnimatePresence>
        {toast && <Toast message={toast} onHide={() => setToast(null)} />}
      </AnimatePresence>

      {/* Mobile Header */}
      <div className="lg:hidden flex items-center justify-between p-4 bg-surface border-b border-slate-800 sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center text-background">
            <Code2 size={20} />
          </div>
          <span className="font-bold text-lg tracking-tight">DevPulse</span>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setShowInfo(!showInfo)}
            className={`p-2 rounded-lg transition-all ${showInfo ? 'bg-accent text-background' : 'text-accent'}`}
          >
            <Lightbulb size={20} />
          </button>
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 text-text-muted">
            {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ 
          x: isSidebarOpen ? 0 : -300,
          width: isSidebarOpen ? '300px' : '0px'
        }}
        className={`fixed lg:static inset-y-0 left-0 bg-surface border-r border-slate-800 z-50 flex flex-col transition-all duration-300 overflow-hidden ${!isSidebarOpen && 'lg:w-0'}`}
      >
        <div className="p-6 flex items-center gap-3 border-b border-slate-800/50">
          <div className="w-10 h-10 bg-accent rounded-xl flex items-center justify-center text-background shadow-[0_0_20px_rgba(64,224,255,0.3)]">
            <Code2 size={24} />
          </div>
          <div>
            <h1 className="font-bold text-xl tracking-tight">DevPulse</h1>
            <p className="text-[10px] text-text-muted uppercase tracking-[0.2em]">Utility Suite</p>
          </div>
        </div>

        <div className="p-4">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted group-focus-within:text-accent transition-colors" size={16} />
            <input
              type="text"
              placeholder="Search tools..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-background border border-slate-800 rounded-lg py-2 pl-10 pr-4 text-sm outline-none focus:border-accent transition-all"
            />
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-4 space-y-2">
          {filteredTools.map((tool) => (
            <button
              key={tool.id}
              onClick={() => {
                setActiveTool(tool.id);
                if (window.innerWidth < 1024) setIsSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all group ${
                activeTool === tool.id 
                  ? 'bg-accent/10 text-accent border border-accent/20' 
                  : 'text-text-muted hover:bg-slate-800/50 hover:text-text-main'
              }`}
            >
              <div className={`${activeTool === tool.id ? 'text-accent' : 'text-text-muted group-hover:text-accent'} transition-colors`}>
                {tool.icon}
              </div>
              <span className="font-medium text-sm">{tool.name}</span>
            </button>
          ))}
          {filteredTools.length === 0 && (
            <p className="text-center text-text-muted text-sm py-4 italic">No tools found.</p>
          )}
        </nav>

        <div className="p-6 border-t border-slate-800/50">
          <div className="bg-background/50 rounded-xl p-4 flex items-center gap-3 border border-slate-800/50">
            <ShieldCheck size={20} className="text-emerald-400 shrink-0" />
            <p className="text-[10px] text-text-muted leading-relaxed">
              <span className="text-emerald-400 font-bold">Local Processing:</span> Your data never leaves this browser.
            </p>
          </div>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="hidden lg:flex items-center justify-between p-8 border-b border-slate-800/30">
          <div className="flex items-center gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">{tools.find(t => t.id === activeTool)?.name}</h2>
              <p className="text-text-muted text-sm mt-1">{tools.find(t => t.id === activeTool)?.description}</p>
            </div>
            <button 
              onClick={() => setShowInfo(!showInfo)}
              className={`p-2 rounded-lg transition-all ${showInfo ? 'bg-accent text-background' : 'hover:bg-slate-800 text-accent'}`}
              title="Tool Info"
            >
              <Lightbulb size={20} />
            </button>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex -space-x-2">
              {[1, 2, 3].map(i => (
                <div key={i} className="w-8 h-8 rounded-full border-2 border-background bg-surface flex items-center justify-center text-[10px] font-bold text-text-muted">
                  {String.fromCharCode(64 + i)}
                </div>
              ))}
            </div>
            <div className="h-8 w-[1px] bg-slate-800 mx-2" />
            <button className="bg-accent text-background px-4 py-2 rounded-lg font-bold text-sm hover:opacity-90 transition-opacity">
              v1.0.0
            </button>
          </div>
        </header>

        <div className="flex-1 p-4 lg:p-8 overflow-y-auto">
          <AnimatePresence mode="wait">
            {showInfo && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-8 overflow-hidden"
              >
                <div className="bg-accent/5 border border-accent/20 rounded-xl p-6 space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-accent/10 rounded-lg text-accent">
                      <Lightbulb size={20} />
                    </div>
                    <div className="space-y-3">
                      <div>
                        <h4 className="text-sm font-bold text-accent uppercase tracking-wider mb-1">How it works</h4>
                        <p className="text-text-main text-sm leading-relaxed">{toolInfos[activeTool].usage}</p>
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-accent uppercase tracking-wider mb-1">Example Use Case</h4>
                        <p className="text-text-muted text-sm leading-relaxed italic">"{toolInfos[activeTool].example}"</p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <motion.div
            key={activeTool}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            {renderTool()}
          </motion.div>
        </div>

        <footer className="p-6 border-t border-accent/20 bg-surface/30">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-text-muted text-sm">
              © {new Date().getFullYear()} <span className="text-accent font-bold">DevPulse</span>. Built with precision and privacy in mind. Made by osayuki
            </p>
            <div className="flex items-center gap-6">
              <div className="flex gap-4">
                <Layout size={16} className="text-text-muted hover:text-accent cursor-pointer" />
                <Terminal size={16} className="text-text-muted hover:text-accent cursor-pointer" />
              </div>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
