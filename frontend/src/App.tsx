import { useState, useRef, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import { FiPlay, FiCpu, FiPieChart, FiMessageSquare, FiX, FiSend, FiMonitor, FiTool, FiZap, FiActivity, FiCode } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import ASTGraph from './components/ASTGraph';

const API_BASE_URL = 'http://localhost:8000';

type TabType = 'tokens' | 'tree' | 'symbols' | 'tac' | 'ai' | 'info';
type ThemeType = 'dark' | 'light' | 'cyberpunk';

const THEMES = {
  dark: {
    bgApp: "bg-[#040812] text-gray-100 font-sans",
    gradientLayer: "from-blue-900/30 via-[#040812] to-indigo-900/30",
    glassPanel: "bg-[#0d1323]/80 border-[rgba(255,255,255,0.08)] shadow-[0_8px_32px_rgba(0,0,0,0.5)] backdrop-blur-2xl rounded-2xl relative overflow-hidden",
    textPrimary: "text-gray-50",
    textSecondary: "text-gray-400",
    headerText: "from-cyan-400 via-blue-500 to-indigo-500",
    btnPrimary: "bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-500 hover:to-indigo-500 border-white/5 shadow-[0_0_20px_rgba(79,70,229,0.4)]",
    btnSecondary: "bg-white/5 hover:bg-white/10 border-white/10 hover:border-indigo-400/50 text-white",
    tabActive: "bg-gradient-to-t from-indigo-500/10 to-transparent text-indigo-400 border-indigo-500 shadow-[inset_0_-2px_15px_rgba(99,102,241,0.2)]",
    tabInactive: "text-gray-500 hover:text-gray-300 hover:bg-white/5 border-transparent",
    editorTheme: "vs-dark",
    editorBg: "bg-[#090d16] shadow-inner",
    chatBg: "bg-[#0a0f1c]/95 border-white/10 backdrop-blur-3xl",
    chatUser: "bg-gradient-to-br from-indigo-500 to-blue-600 text-white shadow-lg shadow-indigo-500/30",
    chatAi: "bg-white/5 border border-white/10 text-gray-200 shadow-inner",
    chatInput: "bg-black/40 border-white/10 text-white placeholder-gray-500 focus:border-indigo-500 focus:shadow-[0_0_15px_rgba(99,102,241,0.2)]",
    dropdownBg: "bg-[#0f172a] border-white/10 text-gray-200",
    divider: "border-white/10",
    heroGlow: "shadow-[0_0_50px_rgba(56,189,248,0.4)]"
  },
  light: {
    bgApp: "bg-[#f1f5f9] text-slate-900 font-sans",
    gradientLayer: "from-blue-100/80 via-[#f1f5f9] to-indigo-200/80",
    glassPanel: "bg-white/90 border-white/60 shadow-[0_15px_40px_rgba(0,0,0,0.08)] backdrop-blur-2xl rounded-2xl relative overflow-hidden",
    textPrimary: "text-slate-900",
    textSecondary: "text-slate-600",
    headerText: "from-blue-600 via-indigo-600 to-violet-600",
    btnPrimary: "bg-gradient-to-r from-indigo-500 to-violet-600 text-white hover:from-indigo-600 hover:to-violet-700 shadow-[0_5px_20px_rgba(99,102,241,0.3)] border-transparent",
    btnSecondary: "bg-white hover:bg-slate-50 border-slate-200 hover:border-indigo-400 text-slate-700 shadow-sm",
    tabActive: "bg-gradient-to-t from-indigo-50/80 to-transparent text-indigo-700 border-indigo-600 shadow-[inset_0_-2px_10px_rgba(79,70,229,0.05)]",
    tabInactive: "text-slate-500 hover:text-slate-800 hover:bg-slate-100/50 border-transparent",
    editorTheme: "light",
    editorBg: "bg-[#fafafa] shadow-inner",
    chatBg: "bg-white/95 border-slate-200 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.2)] backdrop-blur-3xl",
    chatUser: "bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md",
    chatAi: "bg-slate-50 border border-slate-200 text-slate-800 shadow-inner",
    chatInput: "bg-white border-slate-300 text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20",
    dropdownBg: "bg-white border-slate-200 text-slate-700 shadow-2xl",
    divider: "border-slate-200",
    heroGlow: "shadow-[0_0_40px_rgba(99,102,241,0.3)]"
  },
  cyberpunk: {
    bgApp: "bg-[#050505] text-[#fb923c] font-mono",
    gradientLayer: "from-orange-900/30 via-red-900/10 to-[#050505]",
    glassPanel: "bg-[#0a0a0a]/90 border-t-2 border-b-2 border-orange-500/50 shadow-[0_0_30px_rgba(249,115,22,0.15)] backdrop-blur-lg rounded-none relative overflow-hidden",
    textPrimary: "text-orange-400",
    textSecondary: "text-orange-600",
    headerText: "from-yellow-400 via-orange-500 to-red-500",
    btnPrimary: "bg-orange-500 text-black hover:bg-orange-400 font-bold shadow-[0_0_25px_rgba(249,115,22,0.5)] border-orange-300",
    btnSecondary: "bg-black hover:bg-orange-500/10 border-orange-500/50 text-orange-500 shadow-[inset_0_0_15px_rgba(249,115,22,0.2)]",
    tabActive: "bg-gradient-to-t from-orange-900/40 to-transparent text-orange-400 border-orange-500 shadow-[inset_0_-2px_20px_rgba(249,115,22,0.3)]",
    tabInactive: "text-orange-800 hover:text-orange-500 hover:bg-orange-500/5 border-transparent",
    editorTheme: "hc-black",
    editorBg: "bg-[#000] shadow-[inset_0_0_20px_rgba(249,115,22,0.1)]",
    chatBg: "bg-[#050505]/95 border-2 border-orange-500/60 shadow-[0_0_30px_rgba(249,115,22,0.3)] rounded-none backdrop-blur-xl",
    chatUser: "bg-orange-500 text-black rounded-none font-bold shadow-[4px_4px_0_rgba(249,115,22,0.3)]",
    chatAi: "bg-orange-950/40 border border-orange-500/30 text-orange-400 rounded-none shadow-inner",
    chatInput: "bg-black border-orange-500/50 text-orange-400 placeholder-orange-800 focus:border-orange-500 focus:shadow-[inset_0_0_15px_rgba(249,115,22,0.4)] rounded-none outline-none",
    dropdownBg: "bg-[#0a0a0a] border-2 border-orange-500 text-orange-500 rounded-none font-mono shadow-[8px_8px_0_rgba(249,115,22,0.2)]",
    divider: "border-orange-500/30",
    heroGlow: "shadow-[0_0_60px_rgba(249,115,22,0.5)]"
  }
};

const DEMO_PROGRAMS: Record<string, {lang: string, label: string, code: string}> = {
  c: {
    lang: "c",
    label: "C (Syntax Error Demo)",
    code: `// DL-Powered Educational Compiler: C Example\nint main() {\n    int x = 10;\n    int y = 20\n    float z = 3.14;\n    // Missing semicolon on y^ causing error\n    return x + y;\n}`
  },
  cpp: {
    lang: "cpp",
    label: "C++ (Pointers & Streams)",
    code: `// C++ Educational Example\n#include <iostream>\n\nint main() {\n    int val = 42;\n    int* ptr = &val;\n    std::cout << *ptr << std::endl;\n    return 0;\n}`
  },
  python: {
    lang: "python",
    label: "Python (ML Heuristic)",
    code: `# Python AST Generation Test\ndef predict_risk(nodes):\n    risk = 0\n    for n in nodes:\n        if n.type == 'ERROR':\n            risk += 10\n    return risk\n\nprint(predict_risk([]))`
  },
  lex: {
    lang: "c", // Monaco uses C highlighting for Lex/Flex usually
    label: "Lex (Token Scanner)",
    code: `/* Lex scanner for basic calculator */\n%{\n#include "y.tab.h"\n%}\n%%\n[0-9]+      { yylval = atoi(yytext); return NUMBER; }\n[ \\t\\n]+   { /* ignore whitespace */ }\n.           { return yytext[0]; }\n%%`
  },
  java: {
    lang: "java",
    label: "Java (Class Structure)",
    code: `// Java Object Oriented Structure\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello DL Compiler!");\n    }\n}`
  },
  javascript: {
    lang: "javascript",
    label: "JavaScript (Async/Await)",
    code: `// JS Async Code execution tree\nasync function fetchAST(code) {\n    const response = await fetch('/compile', { method: 'POST', body: code });\n    const data = await response.json();\n    return data;\n}`
  },
  rust: {
    lang: "rust",
    label: "Rust (Memory Safety)",
    code: `// Rust Ownership and Borrowing\nfn main() {\n    let mut x = 5;\n    let y = &mut x;\n    *y += 1;\n    println!("Value: {}", *y);\n}`
  },
  go: {
    lang: "go",
    label: "Go (Channels & Routines)",
    code: `// Go concurrency tracking\npackage main\n\nimport "fmt"\n\nfunc main() {\n    ch := make(chan int)\n    go func() {\n        ch <- 1\n    }()\n    fmt.Println(<-ch)\n}`
  },
  sql: {
    lang: "sql",
    label: "SQL (Query Parsing)",
    code: `-- Relational Data Query parsing\nSELECT u.id, u.name, p.title\nFROM users u\nJOIN posts p ON u.id = p.user_id\nWHERE u.active = true\nORDER BY u.created_at DESC;`
  },
  ruby: {
    lang: "ruby",
    label: "Ruby (Blocks & Yielding)",
    code: `# Ruby Semantic blocks\ndef calculate_risk\n  yield 50\nend\n\ncalculate_risk { |risk| puts "Risk is #{risk}%" }`
  }
};

export default function App() {
  const [code, setCode] = useState(DEMO_PROGRAMS.c.code);
  const [editorLang, setEditorLang] = useState(DEMO_PROGRAMS.c.lang);
  const [activeTab, setActiveTab] = useState<TabType>('tokens');
  const [theme, setTheme] = useState<ThemeType>('dark');
  
  const [isCompiling, setIsCompiling] = useState(false);
  const [compilerData, setCompilerData] = useState<any>(null);
  const [mlData, setMlData] = useState<any>(null);
  const [aiExplanation, setAiExplanation] = useState<any>(null);

  // Chat State
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState<{role:'user'|'ai', text:string}[]>([
    {role: 'ai', text: 'DL-Powered Compiler Engine Online. Awaiting code input for deep semantic analysis.'}
  ]);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const t = THEMES[theme];

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isChatOpen]);

  const handleCompile = async () => {
    setIsCompiling(true);
    try {
      const res = await axios.post(`${API_BASE_URL}/compile`, { code });
      setCompilerData(res.data);
      
      const mlRes = await axios.post(`${API_BASE_URL}/predict`, { code });
      setMlData(mlRes.data);
      setActiveTab('tree'); // Switch to Tree by default for wow-factor
    } catch(e) {
      console.error(e);
    }
    setIsCompiling(false);
  };

  const handleExplain = async () => {
    try {
      const res = await axios.post(`${API_BASE_URL}/explain`, { code });
      setAiExplanation(res.data);
      setActiveTab('ai');
    } catch(e) {
      console.error(e);
    }
  };

  const handleAutoFix = async () => {
    try {
      const res = await axios.post(`${API_BASE_URL}/autofix`, { code });
      setCode(res.data.fixed_code);
      setChatHistory(prev => [...prev, {role: 'ai', text: res.data.message}]);
      setIsChatOpen(true);
      handleCompile();
    } catch(e) { console.error(e); }
  }

  const handleOptimize = async () => {
    try {
      const res = await axios.post(`${API_BASE_URL}/optimize`, { code });
      setCode(res.data.optimized_code);
      setChatHistory(prev => [...prev, {role: 'ai', text: res.data.message}]);
      setIsChatOpen(true);
      handleCompile();
    } catch(e) { console.error(e); }
  }

  const handleSendChat = async () => {
    if (!chatInput.trim()) return;
    const userText = chatInput;
    setChatInput('');
    setChatHistory(prev => [...prev, {role: 'user', text: userText}]);
    
    try {
      const res = await axios.post(`${API_BASE_URL}/chat`, { message: userText });
      setChatHistory(prev => [...prev, {role: 'ai', text: res.data.reply}]);
    } catch (e) {
      setChatHistory(prev => [...prev, {role: 'ai', text: 'Error connecting to AI module.'}]);
    }
  };

  const renderTabContent = () => {
    if (!compilerData && activeTab !== 'ai' && activeTab !== 'info') return (
      <motion.div initial={{opacity:0}} animate={{opacity:1}} className={`flex flex-col h-full items-center justify-center ${t.textSecondary}`}>
         <div className="w-16 h-16 rounded-full border-4 border-dashed border-current opacity-20 animate-[spin_10s_linear_infinite] mb-4"></div>
         <span className="font-semibold tracking-wide">Run Analysis to view compiler pipeline</span>
      </motion.div>
    );
    
    switch(activeTab) {
      case 'tokens':
        return (
          <motion.div initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} className="overflow-auto h-full p-6 custom-scrollbar">
            <table className={`w-full text-left text-sm ${theme === 'cyberpunk' ? 'text-orange-200' : 'text-gray-300'} ${theme === 'light' ? '!text-slate-700' : ''}`}>
              <thead className="sticky top-0 bg-inherit backdrop-blur-md z-10 shadow-sm">
                <tr className={t.divider + " border-b"}><th className="pb-3 pt-1">Type</th><th className="pb-3 pt-1">Value</th><th className="pb-3 pt-1">Line</th></tr>
              </thead>
              <tbody>
                <AnimatePresence>
                {compilerData?.tokens?.map((tok: any, i: number) => (
                  <motion.tr initial={{opacity:0, x:-5}} animate={{opacity:1, x:0}} transition={{delay: i * 0.005}} key={i} className={`border-b hover:bg-black/10 transition-colors ${t.divider}`}>
                    <td className={`py-3 font-semibold ${tok.type === 'ERROR' ? 'text-red-500 font-bold' : (theme === 'cyberpunk' ? 'text-orange-500' : 'text-cyan-400')}`}>{tok.type}</td>
                    <td className="py-3 font-mono opacity-90">{tok.value}</td>
                    <td className="py-3 opacity-60 font-mono text-xs">{tok.line}</td>
                  </motion.tr>
                ))}
                </AnimatePresence>
              </tbody>
            </table>
          </motion.div>
        );
      case 'tree':
        return (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} transition={{duration: 0.5}} className="h-full w-full">
            <ASTGraph parseTree={compilerData?.parse_tree} theme={theme} />
          </motion.div>
        );
      case 'symbols':
         return (
          <motion.div initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} className="overflow-auto h-full p-6 custom-scrollbar">
            <table className={`w-full text-left text-sm ${theme === 'cyberpunk' ? 'text-orange-200' : 'text-gray-300'} ${theme === 'light' ? '!text-slate-700' : ''}`}>
              <thead className="sticky top-0 bg-inherit backdrop-blur-md z-10 shadow-sm">
                <tr className={t.divider + " border-b"}><th className="pb-3 pt-1">Symbol Name</th><th className="pb-3 pt-1">Memory Type</th><th className="pb-3 pt-1">Scope Engine</th><th className="pb-3 pt-1">Line Reg</th></tr>
              </thead>
              <tbody>
                {compilerData?.symbol_table?.map((s: any, i: number) => (
                  <motion.tr initial={{opacity:0, x:-5}} animate={{opacity:1, x:0}} transition={{delay: i * 0.02}} key={i} className={`border-b hover:bg-black/10 transition-colors ${t.divider}`}>
                    <td className="py-3 font-bold opacity-90 tracking-wide text-indigo-400">{s.name}</td>
                    <td className="py-3 opacity-75">{s.type}</td>
                    <td className="py-3 opacity-75">{s.scope}</td>
                    <td className="py-3 opacity-50 text-xs font-mono">{s.line}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        );
      case 'tac':
        return (
          <motion.div initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} className={`p-6 h-full overflow-auto text-sm font-mono leading-loose custom-scrollbar ${theme === 'cyberpunk' ? 'text-orange-400' : 'text-cyan-200'} ${theme === 'light' ? '!text-slate-800' : ''}`}>
            {compilerData?.tac?.map((line: string, i: number) => (
              <motion.div initial={{opacity:0, x:-5}} animate={{opacity:1, x:0}} transition={{delay: i * 0.05}} key={i} className={`py-1.5 border-b hover:bg-black/10 px-3 transition-colors ${t.divider}`}>{line}</motion.div>
            ))}
          </motion.div>
        );
      case 'ai':
        return (
          <div className="p-6 text-sm overflow-auto h-full custom-scrollbar">
            {aiExplanation ? (
              <motion.div initial={{opacity:0, y: 15}} animate={{opacity:1, y: 0}} className="space-y-6">
                <div className={`p-6 rounded-2xl border backdrop-blur-md shadow-lg relative overflow-hidden ${theme === 'cyberpunk' ? 'bg-orange-950/20 border-orange-500/30 text-orange-400 rounded-none' : (theme === 'light' ? 'bg-gradient-to-br from-indigo-50 to-blue-50 border-indigo-200 text-indigo-900 shadow-xl' : 'bg-gradient-to-br from-indigo-900/20 to-blue-900/10 border-indigo-500/30 text-indigo-50')}`}>
                  <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500"></div>
                  <h3 className="text-base font-bold mb-3 flex items-center gap-2 uppercase tracking-wide opacity-90"><FiCpu /> Diagnostic Explanation</h3>
                  <p className="leading-relaxed opacity-90 text-[15px] font-medium">{aiExplanation.explanation}</p>
                </div>
                <div className={`p-6 rounded-2xl border backdrop-blur-md shadow-lg relative overflow-hidden ${theme === 'cyberpunk' ? 'bg-black border-red-500/50 text-red-500 rounded-none shadow-[0_0_20px_rgba(239,68,68,0.3)]' : (theme === 'light' ? 'bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-200 text-emerald-900 shadow-xl' : 'bg-gradient-to-br from-emerald-900/20 to-teal-900/10 border-emerald-500/30 text-emerald-50')}`}>
                   <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500"></div>
                  <h3 className="text-base font-bold mb-3 flex items-center gap-2 uppercase tracking-wide opacity-90"><FiZap /> DL Recommendation</h3>
                  <p className="leading-relaxed opacity-90 text-[15px] font-medium">{aiExplanation.suggestion}</p>
                </div>
              </motion.div>
            ) : (
                <div className={`flex flex-col gap-4 h-full items-center justify-center ${t.textSecondary}`}>
                  <FiCpu size={32} className="opacity-30" />
                  <span className="font-semibold">Select code and click 'Explain Errors'</span>
                </div>
            )}
          </div>
        );
      case 'info':
        return (
          <motion.div initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} className="overflow-auto h-full p-8 custom-scrollbar relative">
            <div className={`max-w-4xl mx-auto space-y-8 ${theme === 'cyberpunk' ? 'text-orange-400' : (theme === 'light' ? 'text-slate-800' : 'text-gray-200')}`}>
              
              <div className={`p-6 md:p-8 rounded-2xl border backdrop-blur-md shadow-lg ${theme === 'cyberpunk' ? 'bg-black/50 border-orange-500/30 rounded-none' : (theme === 'light' ? 'bg-white/60 border-indigo-200 shadow-xl' : 'bg-white/5 border-white/10')}`}>
                <h2 className="text-2xl md:text-3xl font-black tracking-tight mb-4 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-500">Hi, I am Anant Bhatt</h2>
                <p className="text-[15px] leading-relaxed opacity-90 font-medium">
                  A B.Tech student with a strong interest in software development, problem solving, and AI-powered systems. 
                  I enjoy building real-world and intelligent systems by combining traditional programming with modern technologies like Deep Learning and automation.
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
                  <div className={`p-4 rounded-xl border ${theme === 'cyberpunk' ? 'border-orange-500/20 bg-orange-900/10 rounded-none' : 'border-white/5 bg-black/20'}`}>
                    <h4 className="font-bold uppercase tracking-widest text-[11px] mb-2 opacity-70">Programming</h4>
                    <p className="font-mono text-sm">C, SQL (Oracle)</p>
                  </div>
                  <div className={`p-4 rounded-xl border ${theme === 'cyberpunk' ? 'border-orange-500/20 bg-orange-900/10 rounded-none' : 'border-white/5 bg-black/20'}`}>
                    <h4 className="font-bold uppercase tracking-widest text-[11px] mb-2 opacity-70">Core Subjects</h4>
                    <p className="font-mono text-sm">Computer Networks, Compiler Design</p>
                  </div>
                  <div className={`p-4 rounded-xl border ${theme === 'cyberpunk' ? 'border-orange-500/20 bg-orange-900/10 rounded-none' : 'border-white/5 bg-black/20'}`}>
                    <h4 className="font-bold uppercase tracking-widest text-[11px] mb-2 opacity-70">Tools</h4>
                    <p className="font-mono text-sm">VS Code, GitHub</p>
                  </div>
                </div>
              </div>

              <div className="space-y-6 pl-2">
                <h3 className="text-xl font-bold uppercase tracking-widest flex items-center gap-3">
                  <span className={`w-2 h-2 rounded-full ${theme === 'cyberpunk' ? 'bg-orange-500' : 'bg-indigo-500'}`}></span>
                  🚀 Key Projects
                </h3>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className={`p-6 rounded-2xl border hover:-translate-y-1 transition-transform ${theme === 'cyberpunk' ? 'border-orange-500/50 bg-orange-950/20 rounded-none shadow-[0_0_15px_rgba(249,115,22,0.2)]' : (theme === 'light' ? 'bg-gradient-to-br from-indigo-50 to-blue-50 border-indigo-200 shadow-xl' : 'bg-gradient-to-br from-indigo-900/30 to-blue-900/10 border-indigo-500/50 shadow-[0_10px_30px_rgba(99,102,241,0.2)]')}`}>
                     <div className="flex justify-between items-start mb-3">
                        <h4 className="font-black text-lg">DL-Powered Educational Compiler</h4>
                        <span className={`text-[10px] px-2 py-1 rounded font-bold uppercase tracking-wider ${theme === 'cyberpunk' ? 'bg-orange-500 text-black' : 'bg-red-500/20 text-red-500'}`}>🔥 Highlight</span>
                     </div>
                     <p className="text-sm opacity-90 mb-4 leading-relaxed">
                        An intelligent compiler system that detects syntax & logical errors, provides AI-based suggestions 
                        for corrections, explains errors in simple human language, and helps beginners learn coding interactively.
                     </p>
                     <p className={`text-[11px] font-mono p-2 rounded ${theme === 'cyberpunk' ? 'bg-black' : 'bg-black/20'}`}>👉 Focus: Compiler Design + Deep Learning + Education Tech</p>
                  </div>

                  <div className={`p-6 rounded-2xl border transition-colors ${theme === 'cyberpunk' ? 'border-orange-500/20 bg-black/50 rounded-none hover:border-orange-500/50' : 'border-white/10 bg-white/5 hover:bg-white/10'}`}>
                     <h4 className="font-bold text-lg mb-2">1. 🏫 College Complaint Portal</h4>
                     <p className="text-sm opacity-80 leading-relaxed">A web-based system to manage and track student complaints efficiently with proper categorization and resolution flow.</p>
                  </div>

                  <div className={`p-6 rounded-2xl border transition-colors ${theme === 'cyberpunk' ? 'border-orange-500/20 bg-black/50 rounded-none hover:border-orange-500/50' : 'border-white/10 bg-white/5 hover:bg-white/10'}`}>
                     <h4 className="font-bold text-lg mb-2">3. 🤖 Smart Code Analyzer</h4>
                     <p className="text-sm opacity-80 leading-relaxed mb-2">Analyzes code quality and detects bad practices. Suggests optimized solutions.</p>
                     <span className={`text-[10px] px-2 py-1 rounded ${theme === 'cyberpunk' ? 'bg-orange-900/30 text-orange-400' : 'bg-indigo-500/20 text-indigo-300'}`}>Extensible for plagiarism detection</span>
                  </div>

                  <div className={`p-6 rounded-2xl border transition-colors ${theme === 'cyberpunk' ? 'border-orange-500/20 bg-black/50 rounded-none hover:border-orange-500/50' : 'border-white/10 bg-white/5 hover:bg-white/10'}`}>
                     <h4 className="font-bold text-lg mb-2">4. 📊 SQL Data Analysis System</h4>
                     <p className="text-sm opacity-80 leading-relaxed">Uses Oracle SQL to manage and analyze structured data. Implements joins, queries, and reporting features.</p>
                  </div>

                  <div className={`p-6 rounded-2xl border transition-colors md:col-span-2 lg:col-span-2 ${theme === 'cyberpunk' ? 'border-orange-500/20 bg-black/50 rounded-none hover:border-orange-500/50' : 'border-white/10 bg-white/5 hover:bg-white/10'}`}>
                     <h4 className="font-bold text-lg mb-2">5. 🧩 DSA Problem Solver Toolkit</h4>
                     <p className="text-sm opacity-80 leading-relaxed">Collection of optimized solutions for common problems focusing on greedy, graph, and sorting algorithms. Highly useful for coding interview preparation.</p>
                  </div>
                </div>
              </div>

              <div className={`p-6 md:p-8 rounded-2xl border backdrop-blur-md ${theme === 'cyberpunk' ? 'bg-black/50 border-orange-500/30 rounded-none' : (theme === 'light' ? 'bg-white/60 border-indigo-200' : 'bg-white/5 border-white/10')}`}>
                <h3 className="text-xl font-bold uppercase tracking-widest flex items-center gap-3 mb-6">
                  <span className={`w-2 h-2 rounded-full animate-pulse ${theme === 'cyberpunk' ? 'bg-red-500' : 'bg-green-500'}`}></span>
                  🎯 Current Focus
                </h3>
                <ul className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <li className={`p-4 rounded-xl text-sm font-medium border flex items-center justify-center text-center ${theme === 'cyberpunk' ? 'border-orange-500/10 hover:border-orange-500/40 text-orange-200' : 'border-white/5 hover:border-white/20'}`}>Mastering Data Structures & Algorithms</li>
                  <li className={`p-4 rounded-xl text-sm font-medium border flex items-center justify-center text-center ${theme === 'cyberpunk' ? 'border-orange-500/10 hover:border-orange-500/40 text-orange-200' : 'border-white/5 hover:border-white/20'}`}>Building AI-integrated applications</li>
                  <li className={`p-4 rounded-xl text-sm font-medium border flex items-center justify-center text-center ${theme === 'cyberpunk' ? 'border-orange-500/10 hover:border-orange-500/40 text-orange-200' : 'border-white/5 hover:border-white/20'}`}>Participating in Hackathons (HackWithInfy, etc.)</li>
                </ul>
              </div>

            </div>
          </motion.div>
        );
      default: return null;
    }
  };

  return (
    <div className={`min-h-screen p-3 md:p-6 flex flex-col gap-6 font-sans transition-all duration-700 ${t.bgApp}`}>
      <div className={`fixed top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_0%,_var(--tw-gradient-stops))] pointer-events-none -z-10 transition-colors duration-1000 ${t.gradientLayer}`}></div>
      
      <header className="flex flex-col md:flex-row items-start md:items-center justify-between px-2 pt-2 gap-4">
        <div className="flex items-center gap-5">
          <div className={`w-14 h-14 flex flex-shrink-0 items-center justify-center ${t.heroGlow} ${theme === 'cyberpunk' ? 'bg-orange-500 shadow-orange-500/40 rounded-none border border-orange-300' : 'bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600 rounded-2xl shadow-indigo-500/40 border border-white/20'}`}>
            <FiCpu size={28} className={theme==='cyberpunk' ? 'text-black' : 'text-white'} />
          </div>
          <div>
            <h1 className={`text-2xl md:text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r tracking-tight ${t.headerText}`}>
              DL-Powered Educational Compiler
            </h1>
            <p className={`text-xs md:text-sm font-bold tracking-[0.2em] flex items-center gap-2 mt-1 ${theme==='light'?'text-indigo-600/70':'text-cyan-400/80'}`}>
              <span className={`w-2 h-2 rounded-full relative flex h-2 w-2`}>
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${theme==='cyberpunk'?'bg-orange-400':'bg-cyan-400'}`}></span>
                <span className={`relative inline-flex rounded-full h-2 w-2 ${theme==='cyberpunk'?'bg-orange-500':'bg-cyan-500'}`}></span>
              </span>
              SYSTEM ONLINE
            </p>
          </div>
        </div>
        
        <div className="flex flex-wrap items-center gap-3 md:gap-4 w-full md:w-auto">
           {/* Theme Selector */}
           <div className="relative group">
              <button className={`flex items-center gap-2 px-5 py-2.5 text-sm font-bold tracking-wide border transition-all ${theme==='cyberpunk'?'border-orange-500 text-orange-500 bg-black':'border-white/10 shadow-lg backdrop-blur-md rounded-xl hover:bg-white/10'}`}>
                <FiMonitor /> Theme
              </button>
              <div className={`absolute right-0 mt-3 w-40 border hidden group-hover:flex flex-col z-50 ${t.dropdownBg} shadow-2xl ${theme==='cyberpunk'?'':'rounded-xl overflow-hidden'}`}>
                {(['dark', 'light', 'cyberpunk'] as ThemeType[]).map(th => (
                  <button key={th} onClick={() => setTheme(th)} className={`p-4 text-left text-sm hover:bg-black/10 transition-colors uppercase tracking-widest font-bold ${theme === th ? 'opacity-100 text-indigo-400 bg-indigo-500/10' : 'opacity-60'} ${theme === 'cyberpunk' && theme === th ? '!text-orange-500 !bg-orange-500/20' : ''}`}>
                    {th}
                  </button>
                ))}
              </div>
           </div>

           <div className={`hidden md:block w-px h-8 ${theme==='cyberpunk'?'bg-orange-500/30' : 'bg-slate-500/30'}`}></div>

           <button onClick={handleExplain} className={`flex-1 md:flex-none flex justify-center items-center gap-2 transition-all px-6 py-3 text-sm font-bold border hover:-translate-y-1 active:scale-95 ${theme==='cyberpunk'?'rounded-none border-orange-500/50 uppercase tracking-widest':'rounded-xl shadow-xl hover:shadow-[0_10px_20px_rgba(0,0,0,0.2)]'} ${t.btnSecondary}`}>
             <FiZap className={theme==='cyberpunk'?'':'text-indigo-400'} /> EXPLAIN ERRORS
           </button>
           <button onClick={handleCompile} disabled={isCompiling} className={`flex-1 md:flex-none flex justify-center items-center gap-2 px-8 py-3 transition-all text-sm font-black border hover:-translate-y-1 active:scale-95 ${theme==='cyberpunk'?'rounded-none uppercase tracking-widest shadow-[0_0_20px_rgba(249,115,22,0.4)]':'rounded-xl shadow-xl hover:shadow-[0_10px_20px_rgba(79,70,229,0.3)]'} ${t.btnPrimary}`}>
             <FiPlay /> {isCompiling ? 'ANALYZING...' : 'RUN PIPELINE'}
           </button>
        </div>
      </header>
      
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[700px] h-[calc(100vh-140px)] relative mt-2">
        
        {/* Editor Panel */}
        <section className={`col-span-1 lg:col-span-4 flex flex-col relative border transition-all duration-700 ${t.glassPanel}`}>
          {/* Subtle glow effect behind panel */}
          <div className="absolute -inset-1 bg-gradient-to-b from-indigo-500/10 to-transparent blur-xl pointer-events-none opacity-50"></div>
          
          <div className={`p-4 border-b font-bold flex flex-col xl:flex-row justify-between xl:items-center gap-3 relative z-10 ${t.divider}`}>
            <span className={`flex items-center gap-2 text-[13px] tracking-wider uppercase ${t.textPrimary}`}>
               <FiCode className={theme==='cyberpunk'?'text-orange-500':'text-cyan-400'} size={18} />
               Source Editor
            </span>
            <div className="flex gap-2 items-center w-full xl:w-auto">
                <select 
                   value={Object.keys(DEMO_PROGRAMS).find(k => DEMO_PROGRAMS[k].code === code) || 'custom'}
                   onChange={(e) => {
                      const langKey = e.target.value;
                      if(DEMO_PROGRAMS[langKey]) {
                         setCode(DEMO_PROGRAMS[langKey].code);
                         setEditorLang(DEMO_PROGRAMS[langKey].lang);
                      }
                   }}
                   className={`w-full xl:w-48 text-[11px] px-3 py-2 flex-1 border outline-none cursor-pointer font-bold tracking-wide transition-colors ${theme==='cyberpunk'?'bg-black text-orange-500 border-orange-500/50 uppercase':'bg-black/10 dark:bg-white/5 text-inherit border-transparent hover:border-indigo-500/30 rounded-lg backdrop-blur-md shadow-inner'}`}
                >
                   <option value="custom" disabled>-- Select Demo --</option>
                   {Object.entries(DEMO_PROGRAMS).map(([key, val]) => (
                     <option key={key} value={key}>{val.label}</option>
                   ))}
                </select>
            </div>
          </div>
          <div className={`flex-1 relative z-10 ${theme==='cyberpunk'?'border-2 border-transparent box-border':'border-none'} ${t.editorBg}`}>
            <Editor
              height="100%"
              language={editorLang}
              theme={t.editorTheme}
              value={code}
              onChange={(value) => setCode(value || '')}
              options={{ 
                minimap: { enabled: false }, 
                fontSize: 15, 
                fontFamily: "'JetBrains Mono', 'Fira Code', source-code-pro, monospace", 
                padding: { top: 24, bottom: 24 }, 
                lineNumbersMinChars: 3,
                smoothScrolling: true,
                cursorBlinking: "smooth",
                cursorSmoothCaretAnimation: "on"
              }}
            />
          </div>
        </section>

        {/* Center Tabbed Panel */}
        <section className={`col-span-1 lg:col-span-5 flex flex-col relative border transition-all duration-700 ${t.glassPanel}`}>
          <div className={`flex px-3 pt-3 gap-2 border-b overflow-x-auto custom-scrollbar relative z-10 ${t.divider}`}>
             {(['tokens', 'tree', 'symbols', 'tac', 'ai', 'info'] as TabType[]).map((tab) => (
                <button 
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-6 py-3.5 text-xs font-black uppercase tracking-[0.15em] transition-all border-b-2 relative whitespace-nowrap ${activeTab === tab ? t.tabActive + ' border-b-current scale-[1.02] shadow-[0_-5px_20px_rgba(0,0,0,0.1)]' : t.tabInactive + ` ${theme==='cyberpunk'?'':'rounded-t-xl'}`}`}
                >
                  {tab === 'ai' ? 'DL Explanations' : 
                   tab === 'tac' ? 'Int. Code (TAC)' : 
                   tab === 'tree' ? 'AST Parse Tree' :
                   tab === 'info' ? 'Info / About' : tab}
                </button>
             ))}
          </div>
          <div className={`flex-1 relative z-10 ${t.editorBg}`}>
            {renderTabContent()}
          </div>
        </section>

        {/* Right AI Panel */}
        <section className={`col-span-1 lg:col-span-3 flex flex-col p-6 gap-6 relative overflow-y-auto custom-scrollbar border transition-all duration-700 ${t.glassPanel}`}>
          <h2 className={`text-xs font-black uppercase tracking-[0.2em] flex items-center gap-3 relative z-10 ${t.textPrimary}`}>
            <FiPieChart className={theme==='cyberpunk'?'':'text-indigo-500'} size={20} /> Semantic Confidence
          </h2>
          
          <div className={`p-8 border flex flex-col items-center justify-center gap-4 relative overflow-hidden z-10 ${theme==='cyberpunk'?'bg-[#050505] border-orange-500/30':'bg-gradient-to-b from-black/5 to-transparent border-white/5 rounded-3xl shadow-[inset_0_10px_20px_rgba(0,0,0,0.1)]'}`}>
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_rgba(0,0,0,0)_0%,_rgba(0,0,0,0.2)_100%)]"></div>
            <div className="relative w-44 h-44 flex items-center justify-center">
               <svg className="w-full h-full transform -rotate-90 drop-shadow-xl">
                 <circle cx="88" cy="88" r="76" className={`stroke-current ${theme==='light'?'text-slate-200':'text-gray-800/50'}`} strokeWidth="14" fill="none" />
                 <motion.circle 
                    cx="88" cy="88" r="76" 
                    className={`stroke-current ${mlData?.risk_percentage > 30 ? (theme==='cyberpunk'?'text-red-500':'text-red-500') : (theme==='cyberpunk'?'text-orange-400':'text-teal-400')}`} 
                    strokeWidth="14" fill="none" strokeDasharray="477" 
                    initial={{strokeDashoffset: 477}}
                    animate={{strokeDashoffset: mlData ? 477 - (477 * (100-mlData.risk_percentage)) / 100 : 477}} 
                    transition={{duration: 2, ease: "easeOut"}}
                    strokeLinecap={theme==='cyberpunk'?'square':'round'} 
                 />
               </svg>
               <div className="absolute flex flex-col items-center justify-center mt-2">
                 <span className={`text-5xl font-black tracking-tighter ${t.textPrimary}`}>{mlData ? 100-mlData.risk_percentage : 0}</span>
                 <span className={`text-[10px] uppercase tracking-[0.3em] font-bold mt-1 ${theme==='cyberpunk'?'text-orange-600':'text-indigo-400 opacity-80'}`}>Score</span>
               </div>
            </div>
          </div>

          <div className="flex flex-col gap-4 flex-1 justify-end relative z-10 mt-4">
             <h3 className={`text-[11px] font-black uppercase tracking-[0.2em] mb-1 flex items-center gap-2 ${t.textSecondary}`}>
               <span className={`w-1 h-1 rounded-full ${theme==='cyberpunk'?'bg-orange-600':'bg-slate-500'}`}></span>
               Action Center
             </h3>
             <button onClick={handleAutoFix} className={`flex items-center gap-4 p-4 text-[13px] font-bold tracking-wide text-left transition-all border group overflow-hidden relative ${theme==='cyberpunk'?'bg-black border-orange-500/30 hover:bg-orange-900/40 text-orange-400':'bg-white/5 hover:bg-white/10 hover:-translate-y-1 hover:shadow-xl rounded-2xl border-white/10 text-gray-100 hover:border-indigo-500/50'}`}>
               <div className={`absolute top-0 left-0 w-1 h-full transition-all ${theme==='cyberpunk'?'bg-orange-500 scale-y-0 group-hover:scale-y-100':'bg-indigo-500 scale-y-0 group-hover:scale-y-100'}`}></div>
               <span className={`p-2.5 rounded-xl transition-colors ${theme==='cyberpunk'?'bg-orange-500/20 group-hover:bg-orange-500 text-orange-500 group-hover:text-black':'bg-indigo-500/20 text-indigo-400 group-hover:bg-indigo-500 group-hover:text-white shadow-[0_0_15px_rgba(99,102,241,0.2)]'}`}><FiTool size={20} /></span>
               Neural Auto-Fix Layer
             </button>
             <button onClick={handleOptimize} className={`flex items-center gap-4 p-4 text-[13px] font-bold tracking-wide text-left transition-all border group overflow-hidden relative ${theme==='cyberpunk'?'bg-black border-orange-500/30 hover:bg-orange-900/40 text-orange-400':'bg-white/5 hover:bg-white/10 hover:-translate-y-1 hover:shadow-xl rounded-2xl border-white/10 text-gray-100 hover:border-cyan-500/50'}`}>
               <div className={`absolute top-0 left-0 w-1 h-full transition-all ${theme==='cyberpunk'?'bg-orange-500 scale-y-0 group-hover:scale-y-100':'bg-cyan-500 scale-y-0 group-hover:scale-y-100'}`}></div>
               <span className={`p-2.5 rounded-xl transition-colors ${theme==='cyberpunk'?'bg-orange-500/20 group-hover:bg-orange-500 text-orange-500 group-hover:text-black':'bg-cyan-500/20 text-cyan-400 group-hover:bg-cyan-500 group-hover:text-white shadow-[0_0_15px_rgba(34,211,238,0.2)]'}`}><FiActivity size={20} /></span>
               Optimize Semantic Tree
             </button>
          </div>
        </section>

      </main>

      {/* Floating AI Chat */}
      <div className="fixed bottom-8 right-8 z-50 flex flex-col items-end">
         <AnimatePresence>
          {isChatOpen && (
             <motion.div 
                initial={{ opacity: 0, y: 50, scale: 0.95, filter: "blur(10px)" }} 
                animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }} 
                exit={{ opacity: 0, y: 50, scale: 0.95, filter: "blur(10px)" }}
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
                className={`mb-6 w-[85vw] md:w-[450px] h-[550px] flex flex-col overflow-hidden shadow-2xl border ${t.chatBg} ${theme==='cyberpunk'?'rounded-none border-2':'rounded-3xl shadow-[0_40px_80px_-15px_rgba(0,0,0,0.6)]'}`}
             >
                <div className={`p-5 px-6 border-b flex justify-between items-center bg-black/10 ${t.divider}`}>
                   <div className="flex items-center gap-4">
                     <div className={`p-2.5 rounded-xl shadow-inner border border-white/5 ${theme==='cyberpunk'?'bg-orange-500/20 rounded-none':'bg-gradient-to-br from-indigo-500/30 to-purple-500/30'}`}>
                       <FiCpu size={20} className={theme==='cyberpunk'?'text-orange-400':'text-indigo-300'} />
                     </div>
                     <span className={`font-black text-sm tracking-[0.15em] uppercase ${t.textPrimary}`}>DL Assistant</span>
                   </div>
                   <button onClick={() => setIsChatOpen(false)} className={`p-2 hover:bg-black/20 rounded-xl transition-all ${t.textSecondary} hover:text-red-500 active:scale-90`}>
                     <FiX size={22} />
                   </button>
                </div>
                
                <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-5 custom-scrollbar bg-gradient-to-b from-transparent to-black/5">
                   {chatHistory.map((msg, i) => (
                     <motion.div initial={{opacity:0, scale:0.95, y: 10}} animate={{opacity:1, scale:1, y: 0}} transition={{type: 'spring', delay: 0.1}} key={i} className={`max-w-[85%] p-4 text-[14.5px] leading-relaxed font-medium ${msg.role === 'user' ? t.chatUser + ' self-end rounded-l-2xl rounded-tr-2xl' : t.chatAi + ' self-start rounded-r-2xl rounded-tl-2xl'} ${theme==='cyberpunk'?'!rounded-none border-l-4 shadow-sm':''}`}>
                        {msg.text}
                     </motion.div>
                   ))}
                   <div ref={chatEndRef} />
                </div>
                
                <div className={`p-5 bg-black/10 border-t ${t.divider}`}>
                   <div className={`flex relative shadow-inner ${theme==='cyberpunk'?'':'rounded-full'}`}>
                      <input 
                         value={chatInput} 
                         onChange={e => setChatInput(e.target.value)}
                         onKeyDown={e => e.key === 'Enter' && handleSendChat()}
                         placeholder="Query the DL-Powered model..." 
                         className={`w-full py-4 pl-6 pr-16 text-sm outline-none transition-all border font-medium tracking-wide ${t.chatInput} ${theme==='cyberpunk'?'rounded-none':'rounded-full'}`}
                      />
                      <button onClick={handleSendChat} className={`absolute right-2 top-1/2 -translate-y-1/2 p-3 text-white shadow-xl hover:scale-110 active:scale-95 transition-all ${theme==='cyberpunk'?'bg-orange-500 text-black rounded-none':'bg-gradient-to-r from-indigo-600 to-violet-600 rounded-full hover:shadow-indigo-500/50'}`}>
                        <FiSend size={18} />
                      </button>
                   </div>
                </div>
             </motion.div>
          )}
         </AnimatePresence>
         
         <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsChatOpen(!isChatOpen)}
            className={`w-16 h-16 md:w-20 md:h-20 flex items-center justify-center shadow-2xl z-50 border relative ${theme === 'cyberpunk' ? 'bg-black text-orange-400 border-orange-500 shadow-[0_0_30px_rgba(249,115,22,0.6)] rounded-none' : 'bg-gradient-to-br from-indigo-600 via-purple-600 to-fuchsia-600 text-white shadow-[0_10px_30px_rgba(99,102,241,0.5)] rounded-full border-white/20'}`}
         >
            <div className="absolute inset-0 rounded-inherit border border-white/10"></div>
            {isChatOpen ? <FiX size={32} /> : <FiMessageSquare size={32} />}
         </motion.button>
      </div>

    </div>
  );
}
