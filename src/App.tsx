import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Editor from 'react-simple-code-editor';
import { highlight, languages } from 'prismjs';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-sql';
import 'prismjs/components/prism-regex';
import 'prismjs/components/prism-javascript';
import { format as formatSql } from 'sql-formatter';
import { diffLines, Change } from 'diff';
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
  Terminal
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---
type ToolId = 'json' | 'sql' | 'regex' | 'diff' | 'unit';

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

// --- Main App ---

export default function App() {
  const [activeTool, setActiveTool] = useState<ToolId>('json');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  const tools: Tool[] = [
    { id: 'json', name: 'JSON Formatter', icon: <FileJson size={20} />, description: 'Beautify, minify and validate JSON data.' },
    { id: 'sql', name: 'SQL Formatter', icon: <Database size={20} />, description: 'Format messy SQL queries for readability.' },
    { id: 'regex', name: 'Regex Tester', icon: <Terminal size={20} />, description: 'Test and debug regular expressions.' },
    { id: 'diff', name: 'Diff Checker', icon: <GitCompare size={20} />, description: 'Compare two text files for differences.' },
    { id: 'unit', name: 'Unit Converter', icon: <ArrowLeftRight size={20} />, description: 'Convert between PX, REM, Hex, and RGB.' },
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
        <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 text-text-muted">
          {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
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
          <div>
            <h2 className="text-2xl font-bold tracking-tight">{tools.find(t => t.id === activeTool)?.name}</h2>
            <p className="text-text-muted text-sm mt-1">{tools.find(t => t.id === activeTool)?.description}</p>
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
              © {new Date().getFullYear()} <span className="text-accent font-bold">DevPulse</span>. Built with precision and privacy in mind.
            </p>
            <div className="flex items-center gap-6">
              <span className="text-xs text-text-muted">Made by <span className="text-accent">osayuki</span></span>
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
